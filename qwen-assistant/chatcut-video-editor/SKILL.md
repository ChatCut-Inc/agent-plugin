---
name: chatcut-video-editor
skill_type: mcp_interface
domain: "工具"
description: "ChatCut 云端 AI 视频剪辑与音视频创作技能。支持口播精剪（去口癖/停顿/重拍）、MG 动画制作、软件/App 产品宣传片、AI 视频生成与爆款复刻、多语言视频译制与口型同步、数字人口播、AI 配音/克隆音色/音效、背景音乐/歌曲生成、视频特效/转场/调色、语音转录与字幕、云端素材导入、效果核验及成片导出。TRIGGER: 剪视频、剪口播、做动画/MG、产品宣传片、AI 生成视频、视频复刻/换人换装、视频翻译/口型同步、数字人、配音/克隆声音、生成音乐/BGM、加特效/转场/调色、加字幕/转录、导出视频、ChatCut video editing, motion graphics, promo, dubbing, voiceover, subtitles, export. SKIP: 非音视频任务、本地桌面文件读写、系统命令执行、纯静态文档排版或通用软件开发。"
trigger: "剪视频、剪口播、去口癖/停顿/重拍、做 MG 动画/字卡、产品宣传片、AI 生成视频、视频复刻/换人换装、多语言视频翻译/口型同步、数字人口播、AI 配音/克隆音色/音效、生成背景音乐/歌曲、加特效/转场/调色、语音转录/字幕、云端导入素材、导出视频"
not_trigger: "非音视频任务、本地桌面文件读写、系统终端命令执行、纯静态文档排版或通用软件开发"
scope: "仅处理 ChatCut 云端视频剪辑、MG 动画、产品宣传片、配音、音乐、字幕、视频译制、数字人、视频特效与 AI 视频生成及云端导出任务，不含本地桌面文件读写、系统终端执行、纯图文文档排版或非视频类软件开发。"
allowed-tools:
  - apply_script
  - browse_assets
  - browse_library
  - clean_script
  - create_motion_graphic_from_code
  - create_project
  - create_shader_from_code
  - delete_project
  - detach_audio
  - detect_people
  - detect_scene_cuts
  - duplicate_project
  - edit_asset
  - edit_captions
  - edit_item
  - edit_project
  - edit_track
  - estimate_generation
  - export_motion_graphic_prores
  - find_transcript
  - get_editor_url
  - import_media
  - inspect_asset
  - inspect_item
  - isolate_voice
  - list_projects
  - manage_avatar
  - manage_character
  - manage_custom_voice
  - manage_design_style
  - manage_markers
  - manage_media_pool
  - manage_memory
  - manage_product
  - manage_skill
  - manage_template
  - manage_timelines
  - manage_transcript
  - manage_user_files
  - manage_voice
  - multicam_sync
  - preview_timeline
  - read_billing
  - read_captions
  - read_chat_history
  - read_diagnostic_evidence
  - read_project
  - read_script
  - recover_video_remake
  - report_user_friction
  - request_asset_download
  - restore_project
  - search_fonts
  - search_stock_media
  - smooth_audio
  - split_item
  - submit_avatar_video
  - submit_export
  - submit_image
  - submit_lipsync
  - submit_music
  - submit_shader
  - submit_sound
  - submit_video
  - submit_video_remake
  - submit_voice
  - target_project
  - track_export
  - track_progress
  - trigger_transcript
  - video_translation
  - web_browser
metadata:
  author: "ChatCut"
  version: "1.0.0"
  homepage: "https://chatcut.io"
  tags: "video-editor,ai-video,motion-graphics,voiceover,subtitles,mcp"
---

# ChatCut 云端视频剪辑总控路由（千问助手）

本技能是 ChatCut 在千问助手中的云端视频剪辑统一技能入口。命中用户意图后，先按需读取基础规则指南 [chatcut-plugin-basics](references/chatcut-plugin-basics/guide.md) 明确目标云端项目与协作边界，再按需读取对应场景或能力参考指南执行。

## 意图路由表

按用户核心需求选择最匹配的子技能（可按工作流顺序组合）：

| 用户意图（中文 / English） | 场景参考指南 | 典型触发场景 |
|---|---|---|
| 项目创建/切换、查看项目、通用时间线编排、对话确认偏好 | [chatcut-plugin-basics](references/chatcut-plugin-basics/guide.md) | 创建/切换 ChatCut 项目、打开网页编辑器链接、基础剪辑与偏好对齐 |
| 口播精剪、访谈/播客剪辑、去口癖/停顿/重复、口播加字幕/B-roll/MG | [talking-head-guide](references/talking-head-guide/guide.md) | 剪口播、去气口/口癖、提炼高光、重组结构、多机位同步、口播配乐与字幕 |
| 制作可编辑 MG 动画、信息图表、字卡、片头/章节卡、视觉风格统一 | [create-motion-graphics](references/create-motion-graphics/guide.md) | 做 MG 动画、动态字卡、数据可视化动效、编辑已有 MG 文本与配色 |
| 软件 / App / SaaS / 网站产品宣传片 | [app-promo-guide](references/app-promo-guide/guide.md) | 根据产品网址或品牌素材制作宣传片（MG 路径或 AI 视频路径） |
| AI 生成视频镜头、文生视频、图生视频、首尾帧、参考图/视频续写与局部修改 | [video-gen](references/video-gen/guide.md) | 生成新视频片段、多镜头一致性锚点、Seedance / Kling / MiniMax / Omni 生成 |
| 爆款视频复刻、保持动作运镜换人/换装/换商品/换背景 | [video-remake](references/video-remake/guide.md) | 视频复刻、做同款、视频换人/换商品/换场景、动作迁移 |
| 多语言视频翻译、原音色配音译制、口型同步本地化 | [video-translation](references/video-translation/guide.md) | 中文视频转英文/日语/西语、保留原声配音、口型同步、只翻译声音 |
| 数字人口播、角色库管理、人像照片开口说话 | [digital-human](references/digital-human/guide.md) | 用已保存角色或肖像照生成口播数字人、管理我的角色 |
| AI 旁白/配音（TTS）、音色试听、克隆音色、改口误、配音对画面、音效 | [voice](references/voice/guide.md) | 生成旁白、选官方/克隆音色、克隆声音、局部改说错词、音效库与自定义音效 |
| 原创背景音乐（BGM）、配乐、带人声原创歌曲 | [music](references/music/guide.md) | 生成纯音乐配乐、歌词写歌、主题曲（先确认人声或纯音乐） |
| 视频特效、转场、推近缩放、蒙版遮罩、调色与 LUT | [shader-gen](references/shader-gen/guide.md) | 添加内置缩放/转场/LUT、应用 `.cube` 调色文件、生成自定义 WebGL 特效 |
| 语音转文字、转录进度、字幕生成/校对/翻译/样式调整 | [transcription](references/transcription/guide.md) | 转录素材语音、查找文字稿、开启/修改/翻译字幕 |
| 云端导入素材、引导网页上传视频/图片/音频 | [asset-import](references/asset-import/guide.md) | 检查项目素材库、发起云端上传会话并给出网页上传链接 |
| 检查剪辑结构、查看时间线合成画面帧、交付前验收 | [verification](references/verification/guide.md) | 核对时间线结构、预览关键帧像素、排查遮挡与错位 |
| 云端导出成片（MP4/音频/字幕/XML/透明 MG）与进度查询 | [export](references/export/guide.md) | 渲染导出视频、导出字幕或 NLE XML、查询导出进度并返回下载链接 |
| ChatCut 功能答疑、定价/积分/套餐/版本说明 | [product-help](references/product-help/guide.md) | 查官方文档解答功能、界面操作、版本与计费问题 |
| 工具调用失败、轨道冲突、素材未就绪、权限或导出报错恢复 | [known-errors](references/known-errors/guide.md) | 排查并恢复时间线冲突、失效 ID、鉴权失败或云端渲染阻塞 |

## 云端核心守则（全场景共同遵守）

1. **纯云端运行，禁止本地假设**：千问助手环境没有本地文件系统、终端命令、桌面端应用或本地音视频转码工具。只调用当前连接器实际暴露的 ChatCut 云端 MCP 工具；不编造本地脚本、桌面专用工具或不存在的参数。
2. **保护鉴权与隐私安全**：绝不向用户展示任何登录令牌、会话凭据、内部鉴权查询参数或底层供应商名称/模型接口细节；只返回干净的 `editorUrl`（网页编辑器项目链接）和真实渲染完成后的 `downloadUrl`。
3. **简洁自然对话对齐**：缺少关键创作决策时，在千问普通对话中用清晰简洁的问题确认，并保留选项与真实 ID 的对应关系；绝不输出 ChatCut 内部自定义 UI 标签或其他宿主专用表单命令。
4. **先交付可编辑时间线，按需再导出**：普通剪辑请求默认交付可编辑的 ChatCut 云端项目（返回干净 `editorUrl` 方便用户在网页预览微调）；仅当用户明确要求导出、渲染或下载成片时，再读取 [export](references/export/guide.md) 发起云端渲染并追踪直至拿到真实 `downloadUrl`。
5. **付费生成与合规授权前置确认**：所有云端付费生成、视频复刻、视频译制及声音/肖像克隆均须先说明范围与积分预估（或遵循对应授权声明），获得用户明确同意后再提交；不静默重试已拒单或扣费任务。
6. **以实时状态和视觉核验为准**：修改前刷新受影响的项目/素材/时间线状态，不沿用过期 ID；宣称视觉或成片完成前，按 [verification](references/verification/guide.md) 核对结构与合成帧，绝不把排队中或仅调用成功说成已完成。
