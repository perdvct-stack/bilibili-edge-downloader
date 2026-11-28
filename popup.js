const statusEl = document.querySelector('#status');
const controls = document.querySelector('#controls');
const quality = document.querySelector('#quality');
const buttons = [...document.querySelectorAll('button')];
let media = null;
let pageTabId = null;

const labels = { 127: '8K', 126: '杜比視界', 125: 'HDR 真彩', 120: '4K', 116: '1080P60', 112: '1080P+', 80: '1080P', 74: '720P60', 64: '720P', 32: '480P', 16: '360P' };

function safeName(text) {
  return (text || 'bilibili-video').replace(/[\\/:*?"<>|\x00-\x1f]/g, '_').slice(0, 100);
}

async function download(urls, filename) {
  const candidates = [...new Set((Array.isArray(urls) ? urls : [urls]).filter(Boolean))];
  if (!candidates.length) throw new Error('Bilibili 沒有提供可用的下載網址。');
  const ruleId = 10701;
  await chrome.declarativeNetRequest.updateSessionRules({
    removeRuleIds: [ruleId],
    addRules: [{
      id: ruleId,
      priority: 1,
      action: {
        type: 'modifyHeaders',
        requestHeaders: [
          { header: 'referer', operation: 'set', value: 'https://www.bilibili.com/' },
          { header: 'range', operation: 'set', value: 'bytes=0-' }
        ]
      },
      condition: {
        initiatorDomains: [chrome.runtime.id],
        requestDomains: ['bilivideo.com', 'bilivideo.cn', 'akamaized.net'],
        resourceTypes: ['xmlhttprequest']
      }
    }]
  });
  let response = null;
  let lastError = '';
  try {
    for (const candidate of candidates) {
      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          const candidateResponse = await fetch(candidate, { credentials: 'include' });
          if (candidateResponse.ok) {
            const type = (candidateResponse.headers.get('content-type') || '').toLowerCase();
            if (!type.includes('text/html') && !type.includes('application/json')) {
              response = candidateResponse;
              break;
            }
            lastError = 'CDN 回傳錯誤頁面，不是影片檔。';
          } else {
            lastError = `CDN HTTP ${candidateResponse.status}`;
          }
        } catch (error) {
          lastError = error.message || '網路連線失敗';
        }
        if (attempt === 0) await new Promise(resolve => setTimeout(resolve, 600));
      }
      if (response) break;
    }
  } finally {
    await chrome.declarativeNetRequest.updateSessionRules({ removeRuleIds: [ruleId] });
  }
  if (!response) throw new Error(`所有影片 CDN 網址都無法連線（${lastError}）。請重新整理並播放影片後再試。`);
  const blob = await response.blob();
  if (!blob.size) throw new Error('收到空白串流，請重新整理影片後再試。');
  const signature = (await blob.slice(0, 512).text()).trimStart().slice(0, 64).toLowerCase();
  if (signature.startsWith('<!doctype html') || signature.startsWith('<html') || signature.startsWith('{"code"')) throw new Error('CDN 回傳錯誤頁面而非媒體。請確認影片可播放，然後重新開啟擴充功能。');
  const objectUrl = URL.createObjectURL(blob);
  try {
    await new Promise((resolve, reject) => chrome.downloads.download({ url: objectUrl, filename, conflictAction: 'uniquify', saveAs: false }, id => {
      if (chrome.runtime.lastError) reject(new Error(chrome.runtime.lastError.message));
      else resolve(id);
    }));
  } finally {
    setTimeout(() => URL.revokeObjectURL(objectUrl), 60000);
  }
}

async function run() {
  buttons.forEach(button => button.disabled = true);
  statusEl.textContent = '正在連線至影片 CDN（會自動嘗試備用節點）…';
  const stem = safeName(media.title);
  try {
    let singleFile = media.durl?.[0] ? [media.durl[0].url, ...(Array.isArray(media.durl[0].backupUrl) ? media.durl[0].backupUrl : [])] : null;
    let actualQuality = media.quality;
    if (!singleFile?.length) {
      const [injected] = await chrome.scripting.executeScript({
        target: { tabId: pageTabId },
        world: 'MAIN',
        args: [quality.value],
        func: async requestedQuality => {
          const state = window.__INITIAL_STATE__ || {};
          const video = state.videoData || {};
          const page = Number(new URL(location.href).searchParams.get('p') || 1);
          const bvid = video.bvid || state.bvid;
          const cid = (video.pages || []).find(item => Number(item.page) === page)?.cid || video.cid || state.cid;
          if (!bvid || !cid) return { error: '讀不到目前影片的 BVID/CID，無法向 Bilibili 取得單檔 MP4。' };
          const api = new URL('https://api.bilibili.com/x/player/playurl');
          const params = { bvid, cid, qn: requestedQuality || 80, fnval: 1, fnver: 0, fourk: 1, otype: 'json', platform: 'html5', high_quality: 1 };
          Object.entries(params).forEach(([key, value]) => api.searchParams.set(key, value));
          try {
            const response = await fetch(api.href, { credentials: 'include' });
            if (!response.ok) return { error: `Bilibili 播放 API 回應 HTTP ${response.status}。` };
            const payload = await response.json();
            const stream = payload?.data?.durl?.[0];
            if (payload.code !== 0 || !stream?.url) return { error: payload.message || 'Bilibili 沒有提供這個畫質的單檔 MP4。' };
            const backups = stream.backup_url || stream.backupUrl || [];
            return { urls: [stream.url, ...(Array.isArray(backups) ? backups : [backups])], quality: payload.data.quality };
          } catch (error) {
            return { error: `無法取得單檔 MP4：${error.message}` };
          }
        }
      });
      if (injected?.result?.error) throw new Error(injected.result.error);
      singleFile = injected?.result?.urls || null;
      actualQuality = injected?.result?.quality;
    }
    if (!singleFile?.length) throw new Error('Bilibili 沒有提供可用的單檔 MP4，未下載分軌檔案。');
    await download(singleFile, `${stem}.mp4`);
    const selectedLabel = labels[actualQuality] || '';
    statusEl.textContent = `單一有聲 MP4 已開始下載${selectedLabel ? `（${selectedLabel}）` : ''}。`;
  } catch (error) {
    statusEl.textContent = error.message || '無法開始下載。請確認影片可在此頁播放。';
  } finally { buttons.forEach(button => button.disabled = false); }
}

document.querySelector('#video').addEventListener('click', run);

async function init() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.id || !/^https?:\/\/(www\.)?bilibili\.com\//.test(tab.url || '')) {
    statusEl.textContent = '請先開啟一個正在播放的 Bilibili 影片頁面。'; return;
  }
  pageTabId = tab.id;
  try {
    const [injected] = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      world: 'MAIN',
      func: async () => {
        const read = () => {
          const raw = window.__playinfo__;
          const data = raw?.data || raw;
          if (!data?.dash && !data?.durl?.length) return null;
          const title = window.__INITIAL_STATE__?.videoData?.title || document.querySelector('h1')?.textContent?.trim() || document.title;
          return {
            title,
            quality: data.quality,
            dash: data.dash ? {
              video: (data.dash.video || []).map(item => ({ id: item.id, codecs: item.codecs, baseUrl: item.baseUrl || item.base_url })),
              audio: (data.dash.audio || []).map(item => ({ baseUrl: item.baseUrl || item.base_url }))
            } : null,
            durl: (data.durl || []).map(item => ({ url: item.url, backupUrl: item.backupUrl || item.backup_url || [] }))
          };
        };
        for (let attempt = 0; attempt < 15; attempt++) {
          const result = read();
          if (result) return result;
          await new Promise(resolve => setTimeout(resolve, 300));
        }
        return null;
      }
    });
    const response = injected?.result;
    if (!response) throw new Error('找不到播放器資料。請先在影片頁按播放，等影片開始播放後再重新開啟擴充功能。');
    media = response;
    const options = [...new Map((media.dash?.video || []).map(item => [String(item.id), item])).values()];
    if (!options.length && !media.durl?.length) throw new Error('目前頁面沒有可用的影片串流。');
    options.forEach((item, index) => {
      const option = document.createElement('option');
      option.value = item.id;
      option.textContent = labels[item.id] || `畫質 ${item.id}`;
      quality.append(option);
      if (index === 0) quality.value = item.id;
    });
    if (!options.length) { quality.hidden = true; document.querySelector('#quality-label').hidden = true; }
    if (media.durl?.length) document.querySelector('.note').textContent = '目前播放頁已提供單一影音檔。';
    statusEl.textContent = media.title || '已讀取播放串流';
    controls.hidden = false;
  } catch (error) { statusEl.textContent = error.message; }
}
init();
