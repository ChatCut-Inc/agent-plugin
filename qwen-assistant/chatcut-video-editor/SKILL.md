---
name: chatcut-video-editor
skill_type: mcp_interface
domain: "工具"
description: "ChatCut 云端视频项目管理、素材导入、基础时间线剪辑、画面验收与成片导出技能。支持列出/新建/切换/复制/恢复项目、引导云端上传视频图片音频素材、基础剪切与轨道编排、预览时间线合成帧、云端渲染导出 MP4/音频/字幕/NLE XML 并返回下载链接，以及 ChatCut 产品功能与积分答疑。TRIGGER: 剪视频、新建视频项目、查看我的 ChatCut 项目、打开 ChatCut 编辑器、导入视频素材、上传素材、拼接剪辑、检查时间线画面、导出视频、渲染下载成片、ChatCut 怎么用/积分套餐、ChatCut video project, import media, timeline edit, verify, export. SKIP: 非音视频任务、本地桌面文件读写、系统命令执行、纯静态文档排版或通用软件开发。"
trigger: "剪视频、新建/查看/切换 ChatCut 项目、打开编辑器链接、导入/上传视频素材、基础时间线剪切与编排、核验画面效果、导出渲染成片、查询导出进度与下载链接、ChatCut 产品与积分答疑"
not_trigger: "非音视频任务、本地桌面文件读写、系统终端命令执行、纯静态文档排版或通用软件开发"
scope: "处理 ChatCut 云端视频项目管理、云端素材导入、通用时间线编辑、视觉核验、成片导出与产品答疑，不含本地桌面文件读写或非视频类任务。"
allowed-tools:
  - browse_assets
  - create_project
  - delete_project
  - duplicate_project
  - edit_asset
  - edit_item
  - edit_project
  - edit_track
  - export_motion_graphic_prores
  - get_editor_url
  - import_media
  - inspect_asset
  - inspect_item
  - list_projects
  - manage_media_pool
  - manage_memory
  - manage_timelines
  - manage_user_files
  - preview_timeline
  - read_billing
  - read_captions
  - read_chat_history
  - read_diagnostic_evidence
  - read_project
  - report_user_friction
  - request_asset_download
  - restore_project
  - search_stock_media
  - split_item
  - submit_export
  - target_project
  - track_export
  - track_progress
metadata:
  author: "ChatCut"
  version: "1.0.0"
  homepage: "https://chatcut.io"
  tags: "video-editor,projects,media-import,timeline,export,mcp"
---

# ChatCut 视频剪辑与项目管理（千问助手）

本技能负责 ChatCut 云端视频项目全生命周期管理、素材导入、通用时间线剪辑、画面验收、云端导出成片以及产品答疑。命中用户意图后，先按需读取基础规则指南 [chatcut-plugin-basics](references/chatcut-plugin-basics/guide.md) 锁定目标云端项目，再按场景读取对应参考指南执行。

## 意图路由表

| 用户意图（中文 / English） | 场景参考指南 | 典型触发场景 |
|---|---|---|
| 项目创建/列表/切换、获取编辑器链接、通用时间线编排、对话确认偏好 | [chatcut-plugin-basics](references/chatcut-plugin-basics/guide.md) | 查看已有项目、新建或切换项目、打开网页编辑器链接、基础剪辑与偏好对齐 |
| 云端导入素材、引导网页上传视频/图片/音频 | [asset-import](references/asset-import/guide.md) | 检查项目素材库、发起云端上传会话并给出网页上传链接 |
| 检查剪辑结构、查看时间线合成画面帧、交付前验收 | [verification](references/verification/guide.md) | 核对时间线结构、预览关键帧像素、排查遮挡与错位 |
| 云端导出成片（MP4/音频/字幕/XML/透明 MG）与进度查询 | [export](references/export/guide.md) | 渲染导出视频、导出字幕或 NLE XML、查询导出进度并返回真实 `downloadUrl` |
| ChatCut 功能答疑、定价/积分/套餐/版本说明 | [product-help](references/product-help/guide.md) | 查询账号积分余额与套餐、解答功能与操作问题 |
| 工具调用失败、轨道冲突、素材未就绪、权限或导出报错恢复 | [known-errors](references/known-errors/guide.md) | 排查并恢复时间线冲突、失效 ID、鉴权失败或云端渲染阻塞 |

## 云端核心守则

1. **纯云端运行，禁止本地假设**：千问助手环境没有本地文件系统、终端命令或桌面应用；只调用当前暴露的 ChatCut 云端 MCP 工具，不编造本地脚本或不存在的参数。
2. **保护鉴权与隐私安全**：绝不向用户展示登录令牌、会话凭据、内部鉴权参数或底层供应商细节；只返回干净的 `editorUrl` 和真实渲染完成后的 `downloadUrl`。
3. **简洁自然对话对齐**：缺少关键创作决策时，在对话中用简洁选项确认，保留选项与真实 ID 的对应关系；不输出任何内部自定义 UI 标签。
4. **先交付可编辑时间线，按需再导出**：普通剪辑默认交付可编辑的云端项目链接（`editorUrl`）；仅当用户明确要求导出或下载成片时，再读取 [export](references/export/guide.md) 发起云端渲染并追踪至拿到真实 `downloadUrl`。
5. **以实时状态和视觉核验为准**：修改前刷新受影响的项目/素材/时间线状态，不沿用过期 ID；宣称视觉或成片完成前，按 [verification](references/verification/guide.md) 核对结构与合成帧，绝不把排队中说成已完成。
