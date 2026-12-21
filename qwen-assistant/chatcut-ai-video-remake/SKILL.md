---
name: chatcut-ai-video-remake
skill_type: mcp_interface
domain: "工具"
description: "ChatCut 云端 AI 视频与图片生成、爆款视频复刻与数字人口播技能。支持文生视频/图生视频/首尾帧视频与 AI 生图、参考爆款视频的动作运镜复刻并替换人物/商品/服装/场景、照片或数字人分身开口说话，以及角色/商品/数字人资产管理与生成前积分预估。TRIGGER: AI 生成视频、文生视频、图生视频、AI 生图、做封面海报、爆款复刻、视频复刻、做同款视频、视频换人、视频换背景、视频换商品、数字人、照片开口说话、数字分身、AI video generation, image generation, viral video remake, video swap, digital human, talking photo. SKIP: 非音视频任务、本地桌面文件读写、系统命令执行或通用软件开发。"
trigger: "AI 生成视频/生图/封面、参考爆款复刻同款视频、视频换人/换装/换背景/换商品、数字人/照片开口说话、角色与商品视觉资产管理"
not_trigger: "非音视频任务、本地桌面文件读写、系统终端命令执行、纯静态文档排版或非视频类软件开发"
scope: "处理 ChatCut 云端 AI 视频/图片生成、爆款参考视频复刻换人换物、数字人口播与角色/商品资产管理，不含本地桌面文件操作。"
allowed-tools:
  - browse_assets
  - create_project
  - detect_people
  - detect_scene_cuts
  - edit_item
  - estimate_generation
  - get_editor_url
  - import_media
  - inspect_asset
  - list_projects
  - manage_avatar
  - manage_character
  - manage_product
  - manage_skill
  - manage_timelines
  - manage_voice
  - preview_timeline
  - read_project
  - recover_video_remake
  - submit_avatar_video
  - submit_image
  - submit_lipsync
  - submit_video
  - submit_video_remake
  - target_project
  - track_progress
metadata:
  author: "ChatCut"
  version: "1.0.0"
  homepage: "https://chatcut.io"
  tags: "ai-video,image-gen,video-remake,digital-human,avatar,mcp"
---

# ChatCut AI 视频生成、爆款复刻与数字人（千问助手）

本技能负责 ChatCut 云端的 AI 视频与图片生成、爆款视频动作复刻（换人/换装/换商品/换背景）以及数字人口播视频。进入任务后，先锁定目标云端项目（`list_projects` 浏览全部/最近项目时省略 `query`，按词无匹配时去掉 `query` 重查；或 `create_project` / `target_project`），再按场景读取对应指南执行。

## 意图路由表

| 用户意图（中文 / English） | 场景参考指南 | 典型触发场景 |
|---|---|---|
| AI 生成视频片段、文生/图生视频、首尾帧控制、AI 生成图片/封面/角色参考 | [video-gen](references/video-gen/guide.md) | 生成单镜头 AI 视频、首尾帧过渡、制作海报封面或跨镜头一致素材 |
| 复刻参考爆款视频的动作运镜，并替换人物/商品/服装/场景 | [video-remake](references/video-remake/guide.md) | 爆款做同款、参考视频换主角/换商品/换背景（含分镜检测与恢复） |
| 照片开口说话、数字人口播/主持人视频 | [digital-human](references/digital-human/guide.md) | 用人像图配合脚本或音频生成数字人播报与口型同步视频 |

## 云端核心守则

1. **付费生成与合规前置确认**：所有 AI 生视频、生图、爆款复刻及数字人生成前，必须先调用 `estimate_generation` 说明生成范围与预计积分消耗，获得用户明确确认后再提交；不静默重试已扣费或被拒任务。
2. **爆款复刻遵循官方预设**：执行视频复刻前按 [video-remake](references/video-remake/guide.md) 流程加载官方预设（`manage_skill`）与镜头人物分析（`detect_scene_cuts` / `detect_people`），避免盲目提交。
3. **如实追踪并视觉验收**：提交生成任务后用 `track_progress` 追踪直至真实完成，绝不把排队中说成已完成；入轨后用 `preview_timeline` 抽帧确认画面效果并交付干净的 `editorUrl`，绝不泄露内部令牌或底层供应商接口细节。
