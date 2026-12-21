---
name: chatcut-talking-head-captions
skill_type: mcp_interface
domain: "工具"
description: "ChatCut 云端口播剪辑、访谈切片、多机位同步与动态字幕技能。支持视频语音转文字、口播精剪（去口癖/停顿/重拍）、访谈高光切片、按文稿重组节奏、多机位音频对齐，以及字幕生成、错字校对、多语言字幕翻译与动态花字样式调整。TRIGGER: 剪口播、去口癖、剪气口、删停顿、删重拍、访谈剪辑、播客切片、提炼高光、多机位同步、语音转文字、视频转录、加字幕、动态字幕、花字字幕、校对字幕、翻译字幕、talking head edit, remove fillers, multicam sync, transcription, animated captions, subtitles. SKIP: 非音视频任务、AI 生视频、纯配音/音乐生成、本地桌面文件操作或通用软件开发。"
trigger: "剪口播、去口癖/气口/停顿/重拍、访谈/播客高光切片、按文稿剪辑、多机位同步、视频语音转录、加字幕/动态字幕/花字、校对或翻译字幕"
not_trigger: "非音视频任务、本地桌面文件读写、系统命令执行、纯静态文档排版或与口播/转录/字幕无关的任务"
scope: "处理 ChatCut 云端有声口播、访谈、播客、课程视频的精剪、多机位同步、语音转录与字幕编辑任务，不含本地桌面文件操作。"
allowed-tools:
  - apply_script
  - browse_assets
  - clean_script
  - create_project
  - edit_asset
  - edit_captions
  - edit_item
  - edit_track
  - find_transcript
  - get_editor_url
  - inspect_asset
  - inspect_item
  - list_projects
  - manage_markers
  - manage_timelines
  - manage_transcript
  - multicam_sync
  - preview_timeline
  - read_captions
  - read_project
  - read_script
  - search_stock_media
  - smooth_audio
  - split_item
  - target_project
  - track_progress
  - trigger_transcript
metadata:
  author: "ChatCut"
  version: "1.0.0"
  homepage: "https://chatcut.io"
  tags: "talking-head,captions,subtitles,transcription,multicam,mcp"
---

# ChatCut 口播精剪与动态字幕（千问助手）

本技能负责 ChatCut 云端的有声口播/访谈/播客剪辑、多机位同步、语音转录以及字幕校对/翻译/动态样式。进入任务后，先用 `list_projects`（浏览全部/最近项目时省略 `query`，按词无匹配时去掉 `query` 重查） / `target_project` / `read_project` 锁定目标项目与时间线状态，再读取对应指南执行。

## 意图路由表

| 用户意图（中文 / English） | 场景参考指南 | 典型触发场景 |
|---|---|---|
| 口播精剪、访谈/播客高光切片、去口癖/停顿/重拍、多机位同步、音频平滑 | [talking-head-guide](references/talking-head-guide/guide.md) | 剪口播、去气口与重复句、提取高光短片、重组讲述顺序、多机位对齐 |
| 语音转文字、转录进度查询、开启/校对/翻译字幕、动态字幕与花字样式 | [transcription](references/transcription/guide.md) | 给视频生成字幕、修正文字稿错别字、双语/外语字幕翻译、调整字幕样式与位置 |

## 云端核心守则

1. **纯云端执行，先锁定目标项目**：先确认项目与素材已就绪（用 `list_projects`、`target_project`、`browse_assets`）；若素材尚未转录，先用 `trigger_transcript` 并通过 `track_progress` / `find_transcript` 等待真实完成，再基于实时文字稿剪辑或加字幕。
2. **先做 A-roll 精剪再包字幕与节奏**：口播类任务先用 `read_script` / `clean_script` / `apply_script` 完成去口癖、停顿与重拍清理，再处理字幕样式（`read_captions` / `edit_captions`）与剪辑点平滑（`smooth_audio`）。
3. **修改前刷新并核验画面**：编辑时间线或字幕后用 `preview_timeline` 检查关键帧排版与防遮挡，并交付干净的 `editorUrl` 供用户在网页端微调；绝不输出内部令牌或本地脚本路径。
4. **严格区分改文字稿 vs 改原声**：原录音没错、仅识别错字时直接用 `manage_transcript` / `edit_captions` 修正，不伪造语音修改。
