---
name: voice
skill_type: mcp_interface
description: "在 ChatCut 云端项目中生成 AI 配音/旁白（TTS）、试听和选择官方/克隆音色、按授权克隆个人音色、局部修复录音口误、按画面对齐旁白，以及检索或生成音效（SFX）。TRIGGER: 配音、旁白、文字转语音、TTS、选音色、克隆声音/音色、说错词改录音、改口误、画面配旁白、加音效、SFX、voiceover, narration, clone voice, fix spoken mistake, sound effects. SKIP: 仅做语音转文字/加字幕（转 transcription）、原片多语言译制对口型（转 video-translation）或生成背景音乐/歌曲（转 music）。"
allowed-tools:
  - manage_voice
  - submit_voice
  - submit_sound
  - browse_library
  - browse_assets
  - inspect_asset
  - read_project
  - preview_timeline
  - inspect_item
  - edit_item
  - split_item
  - detach_audio
  - smooth_audio
  - edit_track
  - estimate_generation
  - track_progress
  - read_billing
---

# Voice & Sound Effects（配音、克隆音色与音效）

Generate voiceovers (TTS), manage official and cloned voices, repair spoken mistakes, sync narration to visuals, and add sound effects (SFX). Always choose a concrete `provider` and `voiceId` from live `manage_voice` results before calling `submit_voice`.

## 一、按场景先读对应参考文档

- **修复原录音说错的词或短语**：先读 [references/fix-spoken-mistakes.md](references/fix-spoken-mistakes.md)。若原录音没错、仅文字稿识别错字，改文字稿即可，不要用合成语音替换。
- **为已有视频/时间线/录屏/演示加旁白，或画面重定时后保持旁白同步**：先读 [references/video-sync.md](references/video-sync.md)，即便用户未明说“对齐画面”，只要存在视觉目标就必须先建视觉-旁白同步表。
- **克隆新音色或管理自定义音色（额度/授权/预览/重试/应用）**：先读 [references/voice-cloning.md](references/voice-cloning.md)。
- **配置语气情绪、语速、内联语音标签或核查工具参数表**：先读 [references/delivery-and-params.md](references/delivery-and-params.md)。

## 二、严格保护底层供应商隐私

`doubao`、`elevenlabs`、`fish-audio`、底层模型名、供应商原始 ID 与接口地址仅用于内部工具入参与代码逻辑，**绝不可出现在任何面向用户的回复、推荐列表、错误提示或状态说明中**：

- 面向用户统一称“官方音色（official voices）”与“克隆音色（cloned voices） / 我的音色（My Voices）”或音色保存名；
- 若报错文本带有供应商名或底层 URL，保留可操作原因并清洗掉内部标识后再回复用户。

## 三、TTS 音色检索与试听选择流程

当用户请求配音但未指定具体音色、且未直接要求克隆新音色时，必须先执行实时目录查询（绝不凭记忆或聊天历史臆造音色）：

1. 区分两种语言：**用户对话语言**（控制所有回复文案与选项标签）和**目标配音语言**（仅用于筛选音色目录）。例如英文对话配中文旁白，回复用英文、音色筛中文。
2. 调用 `manage_voice({ action: "list", voiceType: "all", language, locale, ... })`，将返回的归一化 `voices` 列表作为唯一候选来源（它会自动把就绪的克隆音色排在官方音色前）。
3. 组织推荐选项（纯文本简洁呈现，仅在千问当前对话支持音频预览时附带原样 `sampleUrl`/`previewUrl`；不支持时如实说明可在 ChatCut 中试听，绝不伪造播放器或宣称已试听）：
   - 优先保留所有就绪的克隆音色（不得以推测的风格标签过滤掉用户已有克隆音色）；
   - 紧接推荐 2–4 个最匹配的官方音色，保留每个 `(provider, voiceId, name, summary, sampleUrl, capabilities)` 元组原子绑定，绝不跨供应商混拼；
   - **末尾始终附带一个克隆选项**（稳定语义值 `clone_voice`）：
     - 中文：尚无克隆音色用 `克隆我的音色`，已有则用 `克隆新音色`（其余标签：`使用「<name>」`、`选择我的克隆音色`、`选择官方音色`）；
     - English: `Clone my voice` / `Clone another voice`（`Use "<name>"`, `Choose my cloned voice`, `Choose an official voice`）；
     - Español: `Clonar mi voz` / `Clonar otra voz`.
4. 等待用户选择（已在上下文记住标签 ↔ 真实 ID 映射，用户回名字或序号即可直接映射）：
   - 选中官方音色 → 按其元组原样传入 `provider` 与 `voiceId` 调用 `submit_voice`；
   - 选中已有克隆音色 → 先调用 `manage_voice({ voiceType: "custom", action: "apply", customVoiceId })` 完成权限与就绪校验，确认要生成最终旁白时再调用 `submit_voice({ provider: "fish-audio", voiceId: "<customVoiceId>", text, name })`；
   - 选中 `clone_voice` → 下一轮进入 [references/voice-cloning.md](references/voice-cloning.md) 授权克隆流程，绝不在选音色同轮直接启动克隆。

### 快捷规则
- **用户已点名具体音色**：直接复用，仅当重名对应多个 ID 时请用户消歧。
- **用户明确要求克隆音色**：直接跳过“官方 vs 克隆”二选一，先做 `manage_voice({ voiceType: "custom", action: "check-create-access" })` 资格预检，再按 [references/voice-cloning.md](references/voice-cloning.md) 收集缺失信息与明确授权。
- **长旁白分段**：当需要按分镜、字幕节奏或单独重录控制时，按自然停顿/句群拆成多次 `submit_voice` 生成后再放入时间线；`submit_voice` 只生成素材，不会自动上轨。

## 四、克隆音色核心守则（详见 `references/voice-cloning.md`）

1. 先调用 `manage_voice({ voiceType: "custom", action: "check-create-access" })` 核实免费试用槽位或 Pro 槽位配额；额度不足时如实说明，不要先向用户要素材。
2. 克隆源必须是当前云端项目内 10 秒–3 分钟（建议 30–60 秒）清晰单人干声 `sourceAssetId`；缺素材时通过 `asset-import` 引导上传。绝不把项目里碰巧存在的第三方音频当作克隆素材或授权。
3. **强制授权闸门**：未收到用户对完整所有权/授权及合法用途声明的明确确认前，严禁调用 `action: "clone"` 或 `action: "preview"`。
4. 克隆完成后呈现名称、`previewText` 与原样 `previewUrl`（按对话能力如实说明），询问用户 **应用（Apply）** 还是 **重试（Retry）**，绝不自动应用。免费账号可试听首个克隆预览，最终用于配音需要 Pro 套餐。

## 五、音效（SFX）：先查内置库，再按需生成

常规剪辑音效（转场嗖声、快门、提示音、消音哔声等）**先搜内置音效库**，不要一上来花积分生成：

1. 调用 `browse_library({ category: "sound-effects", query: "..." })`；
2. 选中返回的 `library:sound:<id>`，用 `edit_item` 放到目标音频轨与锚点帧 `fromFrame`：

```ts
edit_item({
  adds: [
    {
      type: "audio",
      assetId: "library:sound:whoosh-short",
      fromFrame: 120,
      trackId: "A1",
    },
  ],
});
```

3. 仅当用户明确要求原创/定制音效，或内置库无合适匹配时，再调用 `submit_sound({ prompt, durationSeconds?, promptInfluence?, name? })`（0.5–22 秒，详见 [references/delivery-and-params.md](references/delivery-and-params.md)）。

## 六、硬性禁令

1. 绝不跨供应商混用 `provider` 与 `voiceId`，绝不凭空猜测未从 `manage_voice action="list"` 返回的音色 ID。
2. 未先查询 `manage_voice({ action: "list", voiceType: "all" })` 绝不推荐音色；绝不用风格偏好过滤掉用户就绪的克隆音色，也绝不遗漏末尾的克隆音色选项。
3. 用户仅给宽泛描述未确认具体音色时，绝不直接调用 `submit_voice`；未经用户要求绝不用 TTS 覆盖原片真实人声。
4. 未获用户明确授权声明前，绝不启动音色克隆；收到权限/配额拦截（`FEATURE_NOT_INCLUDED` / `CUSTOM_VOICE_QUOTA_EXCEEDED`）时绝不绕过或静默换音色。
5. 绝不向用户暴露任何底层语音供应商名称、模型名、供应商原始 ID 或接口 URL。
