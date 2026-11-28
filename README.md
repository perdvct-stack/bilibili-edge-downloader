# Bilibili Downloader for Edge

A lightweight Microsoft Edge extension for downloading a single MP4 with video and audio from the currently playing Bilibili video.

[**Download the extension (ZIP)**](https://github.com/perdvct-stack/bilibili-edge-downloader/archive/refs/heads/main.zip)

Works on desktop Microsoft Edge for Windows, macOS, and Linux. It uses Manifest V3 and does not include operating-system-specific code.

## Install

1. Download this repository using **Code → Download ZIP**, then extract it.
2. Open `edge://extensions` in Microsoft Edge.
3. Turn on **Developer mode**.
4. Select **Load unpacked** and choose the extracted project folder containing `manifest.json`.
5. Open a Bilibili video, start playback, then select the extension from the Edge toolbar.

The extension is currently distributed as an unpacked project. Each user loads it locally, and updates must be downloaded and reloaded manually.

## Use

1. Open the Bilibili video and start playing the part you want.
2. Open the extension, choose a quality, and select **Download video with audio (single MP4)**.
3. Find the file in Edge's Downloads.

The extension prefers a single MP4 stream. If the player only exposes DASH, it requests a single-file MP4 from Bilibili. If Bilibili does not provide one, the extension reports the reason instead of saving a silent video or separate tracks. Available quality depends on Bilibili, the video, and the signed-in account.

## Compatibility and limitations

- Desktop Microsoft Edge with Manifest V3 support on Windows, macOS, and Linux.
- Requires a playable Bilibili video and a supported single-file MP4 stream.
- Bilibili's media URLs are temporary. If a download fails after leaving a video page open for a while, refresh the page, play the video again, and retry.
- Large videos are buffered in memory before being handed to Edge, so they may use substantial memory.
- This project does not bypass DRM, account restrictions, or unavailable streams.

## Permissions and privacy

The extension reads player data from the active Bilibili tab and requests the media stream from Bilibili/CDN hosts. It uses Edge's downloads API to save the resulting file. It does not send video data to a third-party service or include analytics or tracking.

The manifest requests `activeTab`, `scripting`, `downloads`, and `declarativeNetRequest`, plus host access to Bilibili and its media CDN hosts. Edge may ask you to allow site access after installation or after an update.

## Icon

The icon combines a Bilibili-blue TV outline with a white download arrow and a white “B”. The editable vector source is `icons/icon.svg`.

## Disclaimer

This is an independent community project and is not affiliated with or endorsed by Bilibili. Only download content you are authorized to save, and follow applicable laws and Bilibili's terms.

## License

Released under the MIT License. See [LICENSE](LICENSE).

---

# 哔哩哔哩下载器（Edge）

一个适用于 Microsoft Edge 的轻量扩展，可将当前播放的 Bilibili 视频下载为包含影像与声音的单一 MP4。

[**下载扩展（ZIP）**](https://github.com/perdvct-stack/bilibili-edge-downloader/archive/refs/heads/main.zip)

支持 Windows、macOS 和 Linux 桌面版 Edge，使用 Manifest V3，不含特定操作系统代码。

## 安装

1. 点击仓库中的 **Code → Download ZIP** 下载并解压。
2. 在 Edge 地址栏打开 `edge://extensions`。
3. 开启「开发人员模式」。
4. 点击「加载解压缩的扩展」，选择解压后包含 `manifest.json` 的项目文件夹。
5. 打开 Bilibili 视频并开始播放，再从 Edge 工具栏打开扩展。

目前以未封装项目分发；每位使用者需在本机载入，更新需自行下载并重新载入。

## 使用

1. 打开 Bilibili 视频并播放要下载的分 P。
2. 打开扩展，选择画质，再点击「下载有声影片（单一 MP4）」。
3. 在 Edge 下载项目中查看档案。

扩展会优先使用单一 MP4 串流。如果播放器只提供 DASH 分轨，会向 Bilibili 请求单档 MP4；若 Bilibili 没有提供，扩展会显示原因，不会保存无声影片或分开的音轨。可用画质取决于 Bilibili、影片和登入帐号。

## 相容性与限制

- 支持 Windows、macOS、Linux 上支持 Manifest V3 的桌面版 Microsoft Edge。
- 需要可播放的 Bilibili 视频，以及 Bilibili 提供的单档 MP4 串流。
- Bilibili 媒体网址有时效。若视频页面开启较久后下载失败，请刷新页面、重新播放，再试一次。
- 大型影片会先暂存在记忆体中，可能占用较多记忆体。
- 本项目不会绕过 DRM、帐号限制或平台未提供的串流。

## 权限与隐私

扩展会读取当前 Bilibili 分页中的播放器资料，并向 Bilibili/CDN 请求媒体串流，再使用 Edge 下载 API 储存档案。不会把影片资料传送给第三方服务，也不包含分析或追踪代码。

Manifest 请求 `activeTab`、`scripting`、`downloads`、`declarativeNetRequest` 权限，以及 Bilibili 和媒体 CDN 主机权限。安装或更新后，Edge 可能会询问是否允许网站存取。

## 图标

图标以 Bilibili 蓝色电视外框搭配白色下载箭头和「B」字。可编辑的向量原稿为 `icons/icon.svg`。

## 免责声明

本项目为独立社区项目，与 Bilibili 无关且未获其认可。请仅下载你有权保存的内容，并遵守适用法律及 Bilibili 使用条款。

## 授权

本项目以 MIT License 发布，详见 [LICENSE](LICENSE)。
