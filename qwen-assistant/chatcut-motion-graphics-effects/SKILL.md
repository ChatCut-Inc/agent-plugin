---
name: chatcut-motion-graphics-effects
skill_type: mcp_interface
domain: "工具"
description: "ChatCut 云端 MG 动效、软件产品宣传片与视频特效调色技能。支持直接编写可编辑 JSX 动效字卡/信息图表/片头片尾、制作软件/App/SaaS 产品宣传片、应用内置与自定义 WebGL 视频特效/转场/缩放/蒙版/LUT 调色、管理视觉风格与模板，以及透明通道 MG ProRes 导出。TRIGGER: 做 MG 动画、做动效、动态字卡、数据图表动画、片头片尾、软件宣传片、App 宣传片、产品演示视频、加特效、视频转场、画面调色、套 LUT、抠像蒙版、透明通道动效、motion graphics, app promo, SaaS promo, video effects, transitions, color grading, LUT, shaders. SKIP: 非音视频任务、本地桌面文件读写、系统命令执行或通用软件开发。"
trigger: "做 MG 动画/字卡/数据可视化动效、做软件/App/网站/SaaS 产品宣传片、加视频特效/转场/推近缩放/蒙版/调色/LUT、匹配字体与设计风格、导出透明 MG"
not_trigger: "非音视频任务、本地桌面文件读写、系统终端命令执行、纯静态文档排版或非视频类软件开发"
scope: "处理 ChatCut 云端可编辑 MG 动画制作、软件/App 产品宣传片编排、WebGL 像素特效/转场/LUT 调色及视觉风格管理，不含本地桌面文件操作。"
allowed-tools:
  - browse_assets
  - browse_library
  - create_motion_graphic_from_code
  - create_project
  - create_shader_from_code
  - edit_asset
  - edit_item
  - edit_track
  - estimate_generation
  - export_motion_graphic_prores
  - get_editor_url
  - import_media
  - inspect_asset
  - inspect_item
  - list_projects
  - manage_design_style
  - manage_template
  - preview_timeline
  - read_project
  - search_fonts
  - submit_shader
  - submit_video
  - target_project
  - track_progress
  - web_browser
metadata:
  author: "ChatCut"
  version: "1.0.0"
  homepage: "https://chatcut.io"
  tags: "motion-graphics,app-promo,effects,transitions,color-grading,shaders,mcp"
---

# ChatCut MG 动效、产品宣传片与特效调色（千问助手）

本技能负责 ChatCut 云端的可编辑 MG 动画、软件/App/SaaS 产品宣传片，以及视频特效、转场、蒙版与 LUT 调色。进入任务后，先锁定目标云端项目（`list_projects` 浏览全部/最近项目时省略 `query`，按词无匹配时去掉 `query` 重查；或 `create_project` / `target_project`），再按场景读取对应指南执行。

## 意图路由表

| 用户意图（中文 / English） | 场景参考指南 | 典型触发场景 |
|---|---|---|
| 制作或修改可编辑 MG 动画、动态字卡、数据图表、片头/章节卡、风格统一 | [create-motion-graphics](references/create-motion-graphics/guide.md) | 做 MG 动效、信息图表、口播动效字卡、统一品牌视觉风格与字体 |
| 软件 / App / SaaS / 网站产品宣传片与功能演示 | [app-promo-guide](references/app-promo-guide/guide.md) | 基于官网链接或产品资料策划并制作软件宣传片（MG 路线或 AI 视频路线） |
| 视频特效、转场、推近缩放、蒙版遮罩、调色与 LUT | [shader-gen](references/shader-gen/guide.md) | 浏览并应用内置转场/特效/LUT、生成或定制 WebGL 像素处理器 |

## 云端核心守则

1. **纯云端可编辑生成**：MG 动画通过 `create_motion_graphic_from_code` 与 `edit_asset` 直接创建与迭代可编辑 JSX，所有字体必须经 `search_fonts` 核验后使用规范 `fontFamily`，禁用本地系统字体。
2. **先内置再定制、先预估再付费**：特效与调色优先通过 `browse_library` 选用现成内置效果；仅在确需付费生成 AI 视频或自定义着色器时，先调用 `estimate_generation` 说明消耗并获用户同意再提交。
3. **视觉帧核验闭环**：创建或调整 MG、宣传片镜头、转场与调色后，必须通过 `preview_timeline` 检查关键时间点合成帧（确认无裁切、重叠、乱码或风格断层），交付干净的 `editorUrl`；绝不输出内部令牌或本地脚本路径。
