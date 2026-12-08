---
name: digital-human
skill_type: mcp_interface
description: "使用用户保存的 ChatCut 角色（My Assets / 我的资产）或清晰人像照片制作脚本或音频驱动的数字人口播视频，并管理角色库与音色绑定。TRIGGER: 数字人、数字分身、照片开口说话、虚拟主播、人物口播、管理我的角色、digital human, talking photo, avatar video, manage character. SKIP: 仅做配音不生成人物视频（转 voice）、将已有视频翻译成多语言对口型（转 video-translation）、纯 AI 动作场景视频（转 video-gen）或剪辑已有实拍口播（转 talking-head-guide）。"
allowed-tools:
  - manage_character
  - manage_voice
  - browse_assets
  - inspect_asset
  - estimate_generation
  - submit_avatar_video
  - submit_video
  - submit_lipsync
  - track_progress
  - preview_timeline
  - edit_item
  - read_billing
---

# Digital Human（数字人口播与角色管理）

A character is a person saved in the user's My Assets（我的资产）with images, a description, and an optional voice. Custom talking-head generation requires a paid plan; if the tool returns a paywall, explain it accurately without trying to bypass it.

## 一、按镜头需求选择生成方式

- **对着镜头口播、不限长度**：使用 `submit_avatar_video` 传入 `characterId`（首次使用可能需先准备数字人形象）。
- **需要演动作、换场景、多镜头或仅一两句短镜头**：遵循 `video-gen` 使用 `submit_video`，将角色照片放入 `refImages`（主图在前）并在 prompt 中写明人物特征（每段约 5–15 秒）。

同一视频可混用两种方式。意图不明确时在千问对话中简洁询问：

> 你想让角色贴着镜头念稿，还是演动作、换场景？口播长度不限，第一次需要准备形象；视频生成能演动作和场景，但每段很短，约 5–15 秒。

邻近路由：已有视频译制走 `video-translation`；已有实拍加新台词走 `voice` + `submit_lipsync`；实拍口播精剪走 `talking-head-guide`。

## 二、定位或创建角色（`manage_character`）

1. 优先复用用户点名或已关联的角色；否则调用 `manage_character({ action: "list" })` 查看可用角色，并用 `manage_character({ action: "get", characterId })` 读取最新图片、描述、绑定音色与形象准备状态（`presenter`）。
2. 有多个候选角色时，在千问对话中列出清晰的名称与编号供用户选择（保留每条记录的 `characterId`、名称与主图一一对应）；若尚无角色，邀请用户通过 `asset-import` 上传清晰正面单人照创建角色。
3. `manage_character` 支持 `list`、`get`、`create`、`update`、`delete`：
   - `create`：`name`、可选 `description`、`addImages: [{ source, label? }]`（首张为主图，须为清晰正面单人 JPG/PNG；`source` 用项目 `assetId` 或 HTTPS URL）、可选 `voice: { id, name, provider }`（`provider` 内部用 `custom`/`doubao`/`elevenlabs`，绝不向用户暴露供应商名）。
   - `update`：修改名称/描述、`addImages`、`removeImageIds`、`mainImageId` 或 `voice`（传 `null` 解绑）。
   - `delete`：仅在用户明确要求删除时执行。
4. 若用户提供了一段含人物的视频想“用视频里这个人做数字人”，视频不是已保存角色，需先取得清晰、正面、无字幕/水印/遮挡的单人静止图（非联系表）再作为 `addImages`；是否克隆该视频人声须按 `voice` 单独征得声音克隆授权，肖像授权不能代替声音克隆授权。

## 三、提交前仅补齐必要条件

不跑死板问卷，仅补齐缺失的关键阻塞项：
1. **角色**：已确认的 `characterId` 与合格正面主图。
2. **驱动语音**：
   - **文本驱动**：`speech: { type: "voice", text }`。角色已绑定音色时省略 `voiceRef` 自动复用，无需重复确认；无绑定音色或用户换音色时按 `voice` 调用 `manage_voice({ action: "list", voiceType: "all" })` 给出最多 5 个可试听候选（附克隆选项），保留精确 `voiceRef` 与返回试听链接，绝不从显示名猜测 `voiceRef`。
   - **现有音频驱动**：`speech: { type: "audio-asset", assetId }`（直接作为最终台词音频，超过 600 秒由后端自动有序拆分，传一次原始 `assetId` 即可，不要手动切分）。
3. **文稿确认（文本驱动）**：原样保留用户提供的文案与标点；AI 起草的稿件必须全文展示给用户修改或明确批准后再提交。普通文稿省略显式 `segments` 让后端连续生成（单段 1–5000 字符；超长自动有序拆分，绝不擅自删减、改写或摘要压缩已批准文案）。
4. **画幅与清晰度**：默认省略 `aspectRatio`（即 `auto` 保持角色原图构图，不要套用项目画布比例）；显式指定仅支持 `auto`/`1:1`/`4:5`/`5:4`/`9:16`/`16:9`。清晰度默认 `1080p`（仅在要求或工具限制时用 `720p` 并说明）。背景默认保留原图（仅用户要求去背时传 `removeBackground`），动作引导按需使用 `motionPrompt`。

## 四、形象准备、肖像授权、提交与付费拦截

1. 提交前汇总关键参数与预估消耗（可先用 `estimate_generation`），获得用户明确确认后调用 `submit_avatar_video`。
2. **首次形象准备与肖像授权**：若工具返回该角色需先准备口播形象及准备积分费用，向用户明确告知该费用，并请用户在对话中明确确认以下对应语言的肖像授权声明（绝不可凭上传照片或选角色推定同意）：
   - **中文**：`我确认拥有该肖像，或已获得创建和使用该数字人形象的授权，并承诺不将其用于冒充他人、欺诈或其他违法用途。`
   - **English**: `I confirm that I own this likeness or have permission to create and use this digital avatar, and I will not use it for impersonation, fraud, or unlawful activity.`
   - **Español**: `Confirmo que soy titular de los derechos sobre esta imagen o que tengo permiso para crear y usar este avatar digital, y no lo utilizaré para suplantar identidades, cometer fraude ni realizar actividades ilícitas.`
3. 收到用户明确同意后，用相同参数加传 `confirmedConsent: true` 启动准备；准备需数分钟，按返回指引通过 `track_progress` 跟踪，完成后再用相同参数（不带 `confirmedConsent`）提交正式生成。准备中绝不算视频已完成。
4. 提交返回 `jobIds` 后，使用 `track_progress({ target: "generation", ... })` 追踪状态；不要把粗粒度进度数字当作剩余时间承诺。长脚本重做局部段落时，只重跑该段并保留旧结果直至用户认可替换。
5. **套餐/权限拦截（`FEATURE_NOT_INCLUDED`）**：根据返回的付费方信息说明（若项目所有者需升级 Pro，成员自己的 Pro 无法解锁该项目，不要发个人升级链接给协作者）；其他情况给出真实升级引导，原样保留任务参数并停止，不自动用素材库替代。用户升级后说“继续”时，重新用 `estimate_generation` 或原工具预检资格后再提交一次。
6. **成片不满意**：若用户要求修正唇形、脸颊等五官细节，先如实说明当前工具支持与不支持的范围，不把原参数原图重跑包装成精准修脸，并告知重试会消耗积分；尊重用户停止或反馈诉求。

## 五、安全合规与交付核验

- 严禁未经授权的冒充、欺诈、骚扰或违法内容；对外回复绝不泄露底层供应商名称、内部 ID、原始报错或接口地址。
- 汇报完成前，确认全部预期分段均已生成且顺序完整、文案与标点无误；按 `verification` 预览生成画面帧，若未能看图则明确说明仅完成了结构核验并附上干净 `editorUrl`。
