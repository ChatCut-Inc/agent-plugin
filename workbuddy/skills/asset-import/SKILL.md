---
name: asset-import
description: 在 WorkBuddy 中将本地原片、可读文件路径、已有项目素材或公开媒体链接零上传直入 ChatCut Desktop 项目素材库。
---

# ChatCut 桌面端素材导入规范

## 一、导入路由

1. 先调用 `read_project`（`view: "assets"`）盘点目标项目已有素材；同一文件直接复用，不重复导入。
2. **本机音视频与图片（零上传直入）**：直接调用 `push_asset`，传入可读的本机绝对路径（按当前工具 `inputSchema` 传 `filePath` 或对应字段）。严禁先在本地用 FFmpeg 压扁、转码或合并多段原片，也严禁批量扫盘上传无关目录。
3. **公开音视频/图片 URL**：直接调用当前桌面端暴露的 URL 导入工具，完成后读回 `view: "assets"` 确认。
4. 导入视频后做口播或字幕前，调用 `track_progress`（`target: "transcription"`）等待转写就绪；完成后用 `read_project` 核实素材 ID 与规格。
