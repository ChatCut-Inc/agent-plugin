# Voice Delivery Controls & Tool Parameters

Read this reference when configuring expressive TTS delivery controls, inline audio tags, or checking `submit_voice` / `submit_sound` parameter tables.

> **Privacy reminder**: Internal provider identifiers (`doubao`, `elevenlabs`, `fish-audio`) and model IDs are for tool arguments ONLY. Never show them to the user; always say "官方音色" / "official voice" or "克隆音色" / "cloned voice".

---

## 1. Official Voice Controls (`manage_voice action="list"`)

Always inspect `capabilities.supportedControls` on the exact voice tuple returned by `manage_voice({ action: "list", voiceType: "all" })`. Never infer control support from a voice name or memory.

### Chinese-optimized official voices (`provider: "doubao"`)
- Supported knobs (when advertised in `capabilities.supportedControls`): `speedRatio`, `loudnessRatio`, `pitch`, `emotion`, `emotionScale`, `performancePrompt`, `explicitDialect`.

### English / multilingual official voices (`provider: "elevenlabs"`)
- Supported knobs: `modelId`, `speed`, `stability`.
- For entries that advertise `audioTags` (e.g., `eleven_v3`), write concise inline tags directly in `text` close to the affected phrase (local guidance, not paragraph-wide):
  - **Emotion / tone**: `[happy]`, `[sad]`, `[angry]`, `[excited]`, `[curious]`, `[sarcastic]`, `[crying]`, `[annoyed]`, `[appalled]`, `[thoughtful]`, `[surprised]`, `[mischievously]`
  - **Vocal / nonverbal cues**: `[whispers]`, `[laughs]`, `[sighs]`, `[exhales]`, `[inhales deeply]`, `[clears throat]`, `[snorts]`, `[swallows]`, `[wheezing]`, `[coughs]`
  - **Pacing / pauses**: `[slowly]`, `[pause]`, `[short pause]`, `[long pause]`, `[rushed]`, `[drawn out]`
  - **Accent / special delivery**: `[strong French accent]`, `[sings]`, `[singing]`, `[woo]`, `[pirate voice]`
- Similar auditory tags may be used when the user explicitly requests that vocal delivery (describe how it sounds, never a visual stage direction).

### Cloned voices (`provider: "fish-audio"`)
- Pass the confirmed ChatCut `customVoiceId` as `voiceId`. Never pass an internal provider model ID.
- Inline square-bracket cues in `text` provide local emotion and delivery guidance: `[happy]`, `[calm]`, `[angry]`, `[excited]`, `[whisper]`, `[laugh]`, `[sigh]`, `[gasp]`, `[pause]`, `[emphasis]`, `[inhale]`, `[exhale]`, or descriptive cues like `[whispers sweetly]` / `[laughing nervously]`.
- Place cues immediately before the target phrase and use sparingly. Split into separate `submit_voice` calls when exact clip-level timing or independent retries matter.
- Do not use legacy `(parenthesis)` emotion syntax and do not pass a separate `emotion` argument. Keep default cloning preview text untagged unless the user explicitly includes tags within the 100-character limit.

---

## 2. Call Examples

```ts
// English / multilingual official voice
submit_voice({
  provider: "elevenlabs",
  text: "Hello world",
  voiceId: "peter",
});

// Chinese official voice with expressive controls
submit_voice({
  provider: "doubao",
  text: "这次事故提醒我们，安全永远不能侥幸。",
  voiceId: "liuchang",
  emotion: "sad",
  emotionScale: 3,
  performancePrompt: "痛心但克制，语速稍慢，像新闻专题旁白",
  pitch: -1,
  speedRatio: 0.92,
});

// English official voice with pacing & stability
submit_voice({
  provider: "elevenlabs",
  text: "The launch changed how teams plan their daily work.",
  voiceId: "peter",
  speed: 0.95,
  stability: 0.4,
});

// Ready cloned voice with inline delivery cues
submit_voice({
  provider: "fish-audio",
  voiceId: "<confirmed customVoiceId>",
  text: "[calm] 先别着急。[excited] 好消息是，我们已经找到解决办法了！",
  name: "Expressive custom voiceover",
});
```

---

## 3. Parameter Tables

### `submit_voice` (TTS)

| Field               | Description                                | Notes           |
| ------------------- | ------------------------------------------ | --------------- |
| `provider`          | `doubao`, `elevenlabs`, or `fish-audio`    | Required        |
| `text`              | Text to synthesize                         | Required        |
| `voiceId`           | Official voice ID, or ChatCut `customVoiceId` | Required     |
| `speedRatio`        | Speech speed                               | Doubao only     |
| `loudnessRatio`     | Loudness adjustment                        | Doubao only     |
| `pitch`             | Pitch adjustment                           | Doubao only     |
| `emotion`           | Emotion preset (if supported)              | Doubao only     |
| `emotionScale`      | Emotion intensity (if supported)           | Doubao only     |
| `performancePrompt` | Natural-language acting guidance           | Doubao only     |
| `explicitDialect`   | Supported dialect option                   | Doubao only     |
| `modelId`           | Official model ID                          | ElevenLabs only |
| `speed`             | Speech speed                               | ElevenLabs only |
| `stability`         | Delivery stability                         | ElevenLabs only |
| `name`              | Descriptive asset name                     | Optional        |

### `submit_sound` (Custom Sound Effects)

| Field             | Description       | Notes          |
| ----------------- | ----------------- | -------------- |
| `prompt`          | Sound description | Required       |
| `durationSeconds` | Duration          | 0.5–22 seconds |
| `promptInfluence` | Prompt adherence  | 0–1            |
| `name`            | Asset name        | Optional       |

Tips for better custom SFX prompts:
- Be specific: `"A dog barking loudly"` instead of `"dog"`.
- Include acoustic context: `"Footsteps on wooden floor in an empty room"`.
- Specify style: `"Cinematic whoosh"` or `"8-bit game sound"`.
