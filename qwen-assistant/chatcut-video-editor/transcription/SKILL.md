---
name: transcription
skill_type: mcp_interface
description: "对 ChatCut 云端项目中的视频或音频进行语音识别（ASR）、查看转录进度、检索与修复文字稿，以及添加、修改、排版或翻译字幕。TRIGGER: 语音转文字、转录、加字幕、改字幕错别字、翻译字幕、字幕样式、transcribe, captions, subtitles, translate subtitles. SKIP: 需要改变原片语音或对口型的多语言配音（转 video-translation）、大段口播精剪重组（转 talking-head-guide）或图片文字识别 OCR。"
allowed-tools:
  - browse_assets
  - inspect_asset
  - trigger_transcript
  - manage_transcript
  - find_transcript
  - read_script
  - read_captions
  - edit_captions
  - track_progress
---

# 语音转录与字幕（千问助手）

## 一、检查状态与启动转录

1. 先调用 `browse_assets` 定位目标视频/音频素材并查看其当前转录状态；若素材尚未在项目中，先走 `asset-import`。
2. 调用 `track_progress`（`target: "transcription"`）查看进度，严格遵循返回的回查指引，不要高频死循环轮询。
3. 用户明确要求启动或重启转录，或素材处于 `idle` / `error` 状态时，调用 `trigger_transcript`（幂等操作：仅对 `idle` 与 `error` 生效，不会打断已完成、无语音或进行中的任务），随后再用 `track_progress` 核查就绪状态。

## 二、判定终态与异常恢复

- **不要凭单次 pending 判死**：明确返回 `error` 时立即处理；否则按至少 `max(5 分钟, min(60 分钟, 2 × 素材时长))`（时长未知时至少跨多次检查满 10 分钟）给予处理时间。
- **`no_audio` / 无语音属于正常终态**：说明素材可用但未检测到可转录人声，不要当作转录失败反复重试，除非用户确认其中确实有人声。
- **真正卡死的进行中任务**：仅在超过上述卡死阈值后，调用 `manage_transcript` 的 `retry_transcription` 重试（因 `trigger_transcript` 不会重置进行中任务）。

## 三、文字稿检索、校对与字幕编辑

1. 转录就绪后，使用 `find_transcript` 按关键词或时间范围查找带时间戳的发言内容；需要完整源文字稿时调用 `read_script`。
2. **源识别错误优先修文字稿**：若原录音本身没错、仅语音识别写错了词，优先用 `manage_transcript` 的文字稿修复动作修正源词，再同步字幕，而不是只在字幕层打补丁。
3. **字幕启用、查看、翻译与样式调整**：转录就绪后，使用 `read_captions` 查看当前字幕，用 `edit_captions` 启用、修改文案、翻译字幕或调整样式，完成后按 `verification` 抽检合成帧确认字号、换行与位置安全。
4. **语义级口播剪辑**：需要删重拍、去口癖、提炼高光或调整口播顺序时，加载 `talking-head-guide` 走 Script 工作流，不要用破坏性的硬切替代文字稿剪辑。
