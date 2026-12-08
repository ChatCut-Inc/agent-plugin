---
name: export
skill_type: mcp_interface
description: "按用户要求将 ChatCut 云端项目渲染导出为成片视频、音频、字幕、NLE XML 或透明通道 MG，并追踪进度返回真实下载链接。TRIGGER: 导出视频、渲染成片、下载 MP4、导出音频、导出字幕 SRT/VTT、导出 XML、查看导出进度、export video, render, download mp4, export subtitles. SKIP: 仍在剪辑检查点阶段且用户未明确要求导出/下载，或仅需在网页编辑器预览。"
allowed-tools:
  - read_project
  - preview_timeline
  - browse_assets
  - submit_export
  - track_export
  - export_motion_graphic_prores
  - get_editor_url
---

# 云端导出与交付（千问助手）

仅在用户明确要求渲染、导出、下载最终成品，或所有约定剪辑阶段已确认进入最终交付时调用本技能。普通剪辑检查点默认保留为可编辑的 ChatCut 项目（给出干净 `editorUrl`），不要擅自把每次修改都变成导出任务。

## 一、确认导出参数

1. 先通过 `read_project` / `preview_timeline` 确认目标时间线、画布分辨率、时长范围与关键素材状态；若项目包含多条时间线且用户未指明，不要盲猜非活跃时间线。
2. 按用户意图与当前 `submit_export` 工具 schema 确认格式、分辨率、编码或导出范围（视频、纯音频、字幕文件或 NLE XML）。
3. 千问助手属于云端对话表面，默认采用 ChatCut 云端渲染交付；无需引导用户在本机渲染或压扁视频。

## 二、发起导出与进度追踪

1. **常规成片 / 音频 / 字幕 / XML 导出**：调用 `submit_export`，记录工具返回的真实 `renderId`。
   - 导出字幕或 NLE XML 时，如实转达工具返回的任何不支持或被省略元素警告。
2. **透明通道 MG 动画单独交付**：当用户需要带透明通道的 ProRes MG 文件时，使用 `export_motion_graphic_prores` 并记录返回的渲染任务 ID。
3. **查询渲染状态**：始终使用 `track_export` 查询导出进度（不要用生成/转录专用的 `track_progress` 查导出）。查询最新导出时优先使用工具提供的最新任务选项，不要猜测 `renderId`。

## 三、交付真实下载链接与阻塞处理

- **仅在状态完成时交付**：渲染完成后，将工具返回的真实 `downloadUrl` 清晰呈现给用户下载；同时可附带干净的 `editorUrl` 便于后续返工修改。
- **绝不夸大进度**：排队中（queued）或渲染中（rendering/running）的任务必须如实汇报当前状态，绝不能说成“已导出完成”。
- **云端素材未就绪**：若云端渲染提示某些素材尚无云端可读媒体字节，引导用户按 `asset-import` 补传或等待网页端同步完成后重试；若无法解决则明确报告阻塞原因，不要伪造下载链接。
