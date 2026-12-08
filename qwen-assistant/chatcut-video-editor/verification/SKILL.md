---
name: verification
skill_type: mcp_interface
description: "在汇报剪辑或生成完成前，对 ChatCut 云端项目进行结构回读与合成时间线画面核验，确保改动真实生效且视觉排版无遮挡错位。TRIGGER: 检查效果、核验画面、确认字幕/MG/裁剪是否对齐、查看合成帧、verify edit, inspect timeline frames, check visual result. SKIP: 无需修改或尚未执行任何项目变更的纯问答。"
allowed-tools:
  - read_project
  - preview_timeline
  - inspect_item
  - browse_assets
  - inspect_asset
  - read_captions
  - track_progress
---

# 云端效果核验（千问助手）

任何可见剪辑、排版、裁剪、叠加、字幕、特效或生成结果在向用户汇报“完成”前，必须基于真实回读数据与合成画面证据进行核验，绝不把一次工具返回成功当作视觉确认。

## 一、结构回读

1. 按改动范围刷新最小必要状态：
   - 项目与时间线概览：`read_project`
   - 轨道布局、片段顺序、空隙与标记：`preview_timeline({ views: ["timeline"], ... })`（按需传 `tracks`、`fromFrame`、`toFrame` 或 `itemIds` 缩小范围）
   - 单个片段精确属性：`inspect_item`
   - 素材库状态与元数据：`browse_assets`、`inspect_asset`
   - 字幕内容与样式：`read_captions`
2. 核对目标片段是否确实更新，确认没有意外留白、同轨重叠、层级遮挡或失效引用；大幅语音结构改动后，复查字幕、MG、B-roll 与音乐是否依然同步。

## 二、视觉合成核验

1. **查看时间线合成帧**：调用 `preview_timeline({ views: ["viewer"], viewerFrames: [...] })` 采样关键时间点（如入场后定格帧、中段、切换点或文字最密集帧），直接审视返回的合成画面像素。
   - 批量检查多个 MG 或叠加层时，在一次调用中传入多个代表帧对比；仅在过渡动画中段出现的“残缺/位移”属于正常动效，应以定格帧（settled frame）为准判断设计是否合格。
2. **区分源素材与合成画面**：`inspect_asset` 仅用于理解原始素材内容与选段，不能替代时间线合成验证；裁剪、缩放、圆角画中画、字幕安全区、MG 排版与特效叠加必须以 `preview_timeline` 合成帧为准。
3. **如实报告核验边界**：
   - 仅收到图片 URL 或工具返回 `ok` 但未能实际看到像素时，不得声称“画面效果已确认无误”。
   - 若因素材仍在上传/转码或云端预览暂不可用导致无法看图，如实说明已完成的结构核验与未覆盖的视觉项，并提供干净的 `editorUrl` 请用户在 ChatCut 网页编辑器中点击播放确认。
