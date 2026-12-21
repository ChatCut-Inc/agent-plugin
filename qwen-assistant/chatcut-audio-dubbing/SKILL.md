---
name: chatcut-audio-dubbing
skill_type: mcp_interface
domain: "工具"
description: "ChatCut 云端 AI 配音、声音克隆、音乐音效与多语言视频翻译技能。支持为视频配旁白与情绪语速控制、克隆自定义音色、人声分离降噪、生成纯音乐 BGM 与带人声原创歌曲、匹配或生成音效，以及多语言视频译制配音与口型同步。TRIGGER: AI 配音、视频加旁白、克隆声音、克隆音色、人声分离、去背景噪音、生成 BGM、背景音乐、写歌、加音效、视频翻译、视频译制、多语言配音、英语配音、对口型、口型同步、voiceover, TTS, voice cloning, BGM, music, sound effects, video translation, dubbing, lipsync. SKIP: 非音视频任务、本地桌面文件读写、系统命令执行或通用软件开发。"
trigger: "AI 配音/旁白、克隆音色、人声分离/降噪、生成背景音乐/BGM/歌曲、添加或生成音效、多语言视频翻译/译制配音、口型同步/对口型"
not_trigger: "非音视频任务、本地桌面文件读写、系统终端命令执行、纯静态文档排版或非音视频类任务"
scope: "处理 ChatCut 云端配音旁白、音色克隆、人声分离、音乐歌曲、音效生成及多语言视频译制与口型同步，不含本地桌面文件操作。"
allowed-tools:
  - browse_assets
  - browse_library
  - create_project
  - detach_audio
  - edit_item
  - edit_track
  - estimate_generation
  - get_editor_url
  - inspect_asset
  - isolate_voice
  - list_projects
  - manage_voice
  - preview_timeline
  - read_project
  - read_script
  - smooth_audio
  - submit_lipsync
  - submit_music
  - submit_sound
  - submit_voice
  - target_project
  - track_progress
  - trigger_transcript
  - video_translation
metadata:
  author: "ChatCut"
  version: "1.0.0"
  homepage: "https://chatcut.io"
  tags: "voiceover,tts,voice-cloning,music,sfx,video-translation,lipsync,mcp"
---

# ChatCut 配音、音效音乐与视频翻译（千问助手）

本技能负责 ChatCut 云端的 AI 配音与声音克隆、人声分离降噪、背景音乐/原创歌曲、音效生成，以及多语言视频译制配音与口型同步。进入任务后，先锁定目标云端项目（`list_projects` 浏览全部/最近项目时省略 `query`，按词无匹配时去掉 `query` 重查；或 `create_project` / `target_project`），再按场景读取对应指南执行。

## 意图路由表

| 用户意图（中文 / English） | 场景参考指南 | 典型触发场景 |
|---|---|---|
| AI 配音/旁白、克隆音色、修复说错词、人声分离与定制音效 | [voice](references/voice/guide.md) | 选择官方或克隆音色生成旁白、对齐视频画面节奏、分离人声或生成音效 |
| 背景音乐（BGM）、纯音乐配乐、带人声原创歌曲 | [music](references/music/guide.md) | 生成纯音乐 BGM 或填词写歌（未指定人声/纯音乐时先确认） |
| 多语言视频翻译配音、跨语言译制、视频对口型/口型同步 | [video-translation](references/video-translation/guide.md) | 将视频翻译成英语/日语/中文等目标语言并配音（可选口型同步，生成前先确认译稿） |

## 云端核心守则

1. **付费生成与声音授权前置确认**：所有 AI 配音、音乐/音效生成、声音克隆、视频译制及口型同步前，必须先说明范围与预计积分（`estimate_generation`），克隆音色须严格遵循授权确认流程，视频译制须先确认译稿再提交 `generate`。
2. **先查再改，画面与声音同步**：为已有视频配旁白时按 [voice](references/voice/guide.md) 建立画面-旁白时间同步表；使用内置音效库（`browse_library`）优先于自定义生成；音频拼接处可用 `smooth_audio` 消除爆音。
3. **如实追踪并核验交付**：提交异步生成任务后通过 `track_progress` 追踪直至真实完成，入轨后用 `preview_timeline` 检查音画对齐并交付干净的 `editorUrl`；绝不泄露内部令牌、本地路径或底层供应商接口信息。
