---
name: video-translation
skill_type: mcp_interface
description: "在 ChatCut 云端项目中对已有视频进行多语言语音译制、保留原说话人音色配音及口型同步本地化。TRIGGER: 视频翻译、视频译制、多语言配音、把视频中文变英文、让视频里的人说日语/西语/英语、保留原音色翻译声音、口型同步、video translation, video dubbing, lip-synced localization, translate speech in video. SKIP: 只翻译或生成字幕文件 SRT/VTT（转 transcription）、为新脚本生成数字人（转 digital-human）、用新音色重配旁白（转 voice）或生成全新视频镜头（转 video-gen）。"
allowed-tools:
  - browse_assets
  - inspect_asset
  - read_project
  - trigger_transcript
  - manage_transcript
  - read_script
  - video_translation
  - estimate_generation
  - track_progress
  - edit_item
  - read_captions
  - edit_captions
---

# Video Translation（视频译制与口型同步）

Create a new localized video asset from an existing project video using the hosted ChatCut MCP **`video_translation`** tool. Treat speech translation, dubbing, voice preservation, lip synchronization, source-transcript review, explicit cost confirmation, generation, and verification as one workflow.

In 千问助手, all treatment choices, source-transcript reviews, and paid confirmations happen through concise ordinary chat. Never emit ChatCut internal form tags, and never reject a user's plain-chat reply.

## 一、触发范围与歧义处理

### 适用场景
- 让原视频里的说话人改说另一种语言，保留原说话人音色特征；
- 制作口型同步的本地化视频，或保持原画面不变、仅翻译声音（`audioOnly: true`）。

### 邻近需求路由
- 仅翻译/添加/修改字幕：转 `transcription`，不要调用 `video_translation`；
- 翻译脚本文案后新建数字人口播：先翻译文本，再转 `digital-human`；
- 换一个全新官方/克隆音色重录旁白：转 `voice`；
- 口播剪辑（去口癖/删停顿/加 B-roll）：转 `talking-head-guide`。

### 歧义需求必须先问清处理方式
遇到类似“把这个视频翻译成英文”“帮我做一个海外版”“中文改成英语”等未指明处理方式的请求时，用一条简洁对话列出全部适用路径让用户选择（按**用户当前对话语言**统一用词，不混用括号英文注释）：

| 对话语言 | 口型同步路径 (`audioOnly: false`) | 仅译声音路径 (`audioOnly: true`) | 仅译字幕路径 (`transcription`) |
| --- | --- | --- | --- |
| 中文 | 口型同步翻译 | 只翻译声音 | 只翻译字幕 |
| English | Lip-synced translation | Audio-only translation | Subtitle-only translation |
| Español | Traducción con sincronización labial | Traducción solo de audio | Traducción solo de subtítulos |

- 画面有可见说话人时不得省略“口型同步翻译”选项；
- 不要把“只翻译声音”误称为“AI 换音色配音”；
- 若用户已明确指定一种路径，跳过此问直接执行。在用户明确确认修改语音前，绝不发起付费视频译制。

## 二、云端 `video_translation` 工具契约

始终调用连接器实际提供的 **`video_translation`** 工具，并严格遵守实时 schema：

- 每次调用都必须传入 `action`。
- **默认云端工作流（`engine: "heygen"` 或省略）**：支持口型同步（`audioOnly: false`）与仅译声音（`audioOnly: true`）的可编辑草稿流程：
  - `action: "list_languages"` — 只读查询实时支持语言列表（不扣费，不要求先选项目）。
  - `action: "prepare"` — 创建译制草稿任务（`sourceAssetId`、`targetLanguage`，可选 `sourceTranscriptSrt`、`keepDuration`、`name`），或原子更新已有草稿（`taskId`、`expectedRevision`、`targetTranscriptSrt`，可选 `sourceTranscriptSrt`、`name`）。
  - `action: "get"` — 只读查看任务状态（`taskId`），返回 `status`（`preparing`/`ready`/`failed`/`submitting`/`submitted`）、`revision`、`sourceTranscriptSrt`、`targetTranscriptSrt`、`originalSourceTranscriptSrt`、能力标记与实时积分预估 `generationCreditEstimates`（`{ audioOnly, lipsync, durationSeconds }`）。
  - `action: "generate"` — 渲染已核对草稿（`taskId`、`revision`、必填布尔值 `audioOnly`、可选 `name`）。
- **显式单步纯音频译制（`engine: "seed-audio-1.5"`）**：仅限纯音频译制（`audioOnly` 不可为 `false`，原画面不变，4–360 秒，支持 30 种语言），支持 `action: "list_languages"` 与单步 `action: "generate"`（支持术语表 `glossaries` 或自定义时间轴字幕 `customSubtitleSrt`/`customSubtitleUrl`，二者互斥）。仅当用户明确要求该模式或需要术语表/SRT 定点纯音频译制时选用，并先用 `estimate_generation` 查实时报价。
- **Schema 兼容守则**：严禁向严格 schema 传入未声明的废弃字段（如旧 `mode`、`enableCaption`）。仅当实时 schema 显式声明旧版 `action: "submit"` 与 `reviewedSourceTranscript` 时，才对口型同步原样传入 `reviewedSourceTranscript`，并在 `audioOnly: true` 时省略它。

## 三、完整执行流程

1. **确认源视频素材**：必须是当前项目中的视频素材（通过 `browse_assets` 或 `read_project` 查真实 `assetId`；未上传时先走 `asset-import`）。译制按整条源视频时长计费，如仅需翻译其中一段，先裁剪导出为独立短素材再译制。
2. **从实时目录解析目标语言**：调用 `video_translation({ action: "list_languages" })`（若选 `seed-audio-1.5` 则带上该 `engine`），**原样复制**返回的 `targetLanguage`（含地区或文字限定），绝不自造语言名或猜测 ISO 代码。用户只说“海外版”时先确认具体语种。
3. **区分两条路径**：
   - **口型同步（`audioOnly: false`）**：保留原说话人音色并同步嘴型，**必须执行第 4–6 步完整原文核对**后再扣费生成。
   - **只翻译声音（`audioOnly: true`）**：保留原音色与原画面不动，最适合录屏、旁白片及需保留透明通道的 WebM。**纯音频例外**：除非用户主动要求校对文案，否则跳过第 4–5 步强制原文审核，直接准备草稿/报价并进入第 7 步费用确认。
4. **读取完整源文字稿（仅口型同步或用户要求校稿时）**：
   - 若词级转录尚未完成，先调用 `trigger_transcript` 并通过 `track_progress`（`target: "transcription"`）等待就绪。
   - 调用 **`read_script`**，直接从工具内联返回的只读完整源文字稿文档（`structuredContent.libraryDocs` / `library/<slug>.md`）读取原文。切勿使用剪辑后的 `timelineMd`，也**绝不用 `inspect_asset` 的局部文字稿片段替代 `read_script`**。
5. **在千问对话中展示完整源文字稿供核对（口型同步必经步骤）**：
   - 去掉内部 `[sN]` 编号、片段 ID、说话人渲染语法、词序号与时间戳，保持**原始顺序、每条识别片段占一行**。
   - 发送前核对首尾非空片段完整无缺，绝不展示占位符、摘要或节选。
   - 请用户核对原文是否准确，直接回复“确认无误”或发回修改后的准确原文（同时说明也可选择在渲染前再预览译文草稿）。
   - **在此停下等待用户真实回复，绝不可在同一轮发起付费生成。**
6. **原样保留用户核定文本并准备/更新草稿**：
   - 原样保留用户确认的措辞、标点与顺序，不擅自改写或润色。
   - 确认目标视频、目标语言与模式后，调用 `video_translation({ action: "prepare", sourceAssetId, targetLanguage, keepDuration?, name? })`（注意外部 MCP 的 `prepare` 可能产生预处理成本，切勿静默并发建多个变体）。
   - 用 `video_translation({ action: "get", taskId })` 查询直至 `status: "ready"`（重试或中断恢复时始终复用同一 `taskId`）。
   - 将用户核定的源文本与 `sourceTranscriptSrt` 逐句比对：凡用户修改了源词，必须按原话更新 `sourceTranscriptSrt`（保留时间轴结构）**并同步更新 `targetTranscriptSrt`**，然后传入 `expectedRevision` 调用 `action: "prepare"` 原子保存推进 `revision`。若用户要求审校译文，展示可读译文后同样用 `expectedRevision` 保存。绝不在修正原文后直接拿未更新的译文去渲染，也不复用过期 `revision`。
7. **扣费前获取明确费用与范围确认**：
   - 千问助手无编辑器内付费确认卡，调用 `action: "generate"` 前必须用一条简洁消息向用户写明：
     - 源视频素材与计费总时长；
     - 目标语言（`targetLanguage`）；
     - 处理方式（口型同步 vs 只翻译声音）与时长策略（仅当用户需要严格保持原长以替换既有时间线槽位时才传 `keepDuration: true`，并提醒语速可能变快）；
     - 已核对的草稿修订号 / 文案摘要；
     - 实时积分预估（取自 `action: "get"` 的 `generationCreditEstimates.lipsync` / `audioOnly`，或 `seed-audio-1.5` 的 `estimate_generation`；拿不到实时报价则不得提交）。
   - **停下等待用户明确同意**，绝不同轮提交，用户拒绝后绝不重提。
8. **提交生成与追踪核验**：
   - 调用 `video_translation({ action: "generate", taskId, revision, audioOnly, name? })`（或 `seed-audio-1.5` 单步 `generate`）。遇到超时或状态未知时，先用 `action: "get"` 查询同一 `taskId`，切勿盲目新建重复付费任务。
   - 通过 `video_translation({ action: "get", taskId })` 与 `track_progress` 追踪直至译制成品落入项目素材库；交付前核实实际时长、音频与画面状态（仅拿到任务 ID 不算交付），仅在用户要求时放入时间线。

## 四、约束与隐私

- **整片计费**：按源视频完整时长译制计费；只需译制片段时先裁剪导出独立素材。
- **画质与格式说明**：口型同步会重绘画面，不承诺精确保留原容器、透明通道、HDR、码率或高于 30fps/4K 的原始编码；`audioOnly: true` 不重绘人脸，更适合透明背景素材，同样不承诺逐字节一致。
- **字幕处理**：如需添加译制字幕，通过 `transcription` / `edit_captions` 处理（或使用 `seed-audio-1.5` 的 `includeSubtitles: true`）。
- **版权与隐私**：若素材明显属于第三方人物，提醒并确认用户拥有合法授权。对外回复绝不提及任何底层供应商名称或接口标识，统一表述为 ChatCut AI 视频翻译。
