---
name: voice
description: Create and place ChatCut voiceover, narration, cloned-voice speech, spoken-mistake fixes, and custom sound effects from WorkBuddy using manage_voice and submit_voice while keeping voice selection, cloning consent, timing, and credit confirmation explicit.
user-invocable: true
---

# Voice, Cloning, and Sound Effects for WorkBuddy

In WorkBuddy, all voice selection, cloning consent, and credit confirmation happen through **ordinary chat or WorkBuddy's host-native `AskUserQuestion`** (per `widget-forms`). Never emit ChatCut-only embedded widget tags, visual-picker form tags, or editor-only clone buttons.

Keep internal provider names (`doubao`, `elevenlabs`, `fish-audio`, `seed-audio`) and provider-specific IDs internal—never expose them in user-facing replies. Call curated voices **official voices / 官方音色** and saved user clones **cloned voices / 克隆音色**.

## Voiceover (TTS)

1. Confirm the final narration text, target narration language, intended tone, and timeline placement. Reuse the user's explicit voice choice when one is already confirmed.
2. Otherwise discover live candidates with **`manage_voice({ action: "list", voiceType: "all", language?, locale?, query?, gender?, age?, tags? })`**. It returns the user's ready cloned voices first, followed by matching official voices, each with its exact `voiceRef`, `supportedUses`, metadata, and preview URL. (Use `@references/voices.md` only as a supplemental preset reference; never invent voice IDs or names.)
3. Load `widget-forms` and present a concise numbered shortlist in WorkBuddy chat or `AskUserQuestion` (name, official vs cloned, short description, and preview URL when helpful), plus an option to clone a voice when relevant. Keep the mapping from each displayed option to its exact `voiceRef` / `customVoiceId` / `(provider, voiceId)` internally. Stop and wait for the user's actual reply.
4. Before submitting paid speech generation, state the selected voice, exact text scope, and estimated credits (check via `estimate_generation` when supported) or warn clearly that generation consumes ChatCut credits. Stop and wait for explicit user confirmation.
5. Call **`submit_voice`** per the live tool schema: prefer passing the selected voice's **`voiceRef`** (verifying `supportedUses` includes `"tts"`), or pass `provider` + `voiceId` when required by the live schema (for cloned voices: `voiceRef`, or `provider: "fish-audio"` with `voiceId: <customVoiceId>`).
6. Track completion with `track_progress`, then place or replace the audio with `edit_item` as requested.
7. Read back the audio item range and check sync against the visual timeline.

For long narration, split only at natural semantic boundaries and preserve consistent voice/settings. If visual timing changes later, retime visuals or regenerate only when necessary; do not silently stretch speech unnaturally.

## Saved Cloned Voices & Voice Cloning (`manage_voice`)

Use **`manage_voice`** with `voiceType: "custom"` for cloned-voice inspection, preflight, creation, preview, apply, rename, and deletion (official voices support only `action: "list"`).

### 1. List and verify provenance (never guess speaker match)

- Call `manage_voice({ action: "list", voiceType: "custom", query? })` to inspect saved cloned voices (`customVoiceId`, `name`, `status`, `sourceAssetId`, `sourceProjectId`, `languageCode`, `previewUrl`, `voiceRef`, `supportedUses`).
- **Provenance rule**: A cloned voice's name, preview text, or recency does **not** prove it belongs to the speaker in the current video. `sourceAssetId` and `sourceProjectId` are provenance facts only; missing provenance is unknown, never an automatic match.
- Reuse a saved cloned voice for a speaker only when provenance is verified or the user explicitly picks one candidate in WorkBuddy chat / `AskUserQuestion`.

### 2. Creation preflight (`check-create-access`)

Before asking for clone details or collecting a new recording, run **`manage_voice({ action: "check-create-access", voiceType: "custom" })`**:

- Check plan eligibility and slot quota (`isPro`, `freeTrialAvailable`, `activeVoiceCount`, `voiceSlotLimit`).
- If `check-create-access` or `clone` returns **`CUSTOM_VOICE_QUOTA_EXCEEDED`**, all custom voice slots are occupied: report the current active count and slot limit, and ask the user to reuse an existing cloned voice or free a slot first (buying credits does not add custom voice slots). Do not retry `clone` until a slot is freed.
- If `FEATURE_NOT_INCLUDED` is returned, explain the plan requirement plainly (Free accounts can preview a free-trial clone when eligible, while final TTS with a cloned voice requires Pro) and stop without substituting another voice or bypassing the gate.

### 3. Prepare the reference audio asset (`sourceAssetId`)

- On hosted Web MCP, `manage_voice({ action: "clone", voiceType: "custom", ... })` requires **`sourceAssetId` to be a project audio asset** in the current Web project (`10–180 seconds`, `<= 25 MiB`, supported audio formats such as WAV, MP3, M4A, AAC, OGG, FLAC, or WebM; recommend 30–60 seconds of clean solo speech without music or background noise).
- Never pass a local file path, URL, or raw bytes as `sourceAssetId`.
- If the user attaches a local audio sample, import it first via `asset-import` to get an audio `assetId`.
- If the clean speaker sample is inside a project video or detached timeline audio, extract/export that clean audio segment (for example via `submit_export` audio for the target range, or local extraction + `asset-import` when local bytes are available) and import it as a project **audio asset** first, then pass that audio asset's ID as `sourceAssetId`.
- Ask the user to record or attach a new audio sample only when the current project does not contain a usable clean passage.

### 4. Collect missing fields and explicit consent in WorkBuddy chat / `AskUserQuestion`

Load `widget-forms` and collect only missing required fields in one concise WorkBuddy chat or `AskUserQuestion` message:

- **`name`** (required, at most 60 characters): saved name for the cloned voice.
- **`previewText`** (required, 1–100 Unicode characters): one real line from the user's own script or conversation so the preview reads their content—never substitute a generic sample sentence, and never silently truncate if longer than 100 characters (ask the user to shorten it).
- **`languageCode`** (optional): spoken language code of the reference audio (such as `zh`, `en`, `es`) when known; otherwise omit so the backend uses the asset's transcript language.
- **Explicit ownership/permission consent (`confirmedConsent`)** — hard gate: ask the user to explicitly confirm in their reply that they own this voice or have the speaker's permission to clone it and will not use it for impersonation, fraud, or unlawful purposes:
  - Chinese: `我确认拥有该音色或已获得克隆授权，并承诺不将其用于冒充他人、欺诈或其他违法用途。`
  - English: `I confirm that I own this voice or have permission to clone it, and will not use it for impersonation, fraud, or unlawful purposes.`
  - Spanish: `Confirmo que esta voz me pertenece o que tengo permiso para clonarla, y que no la utilizaré para suplantar identidades, cometer fraude ni otros fines ilícitos.`

**Stop and wait for the user's reply.** Supplying an audio file, naming a voice, or replying with an ambiguous "ok" without confirming ownership/permission is **not** consent. Never call `action: "clone"` until explicit consent is received.

### 5. Clone, preview, apply, and manage

1. Call:
   ```json
   {
     "action": "clone",
     "voiceType": "custom",
     "sourceAssetId": "<project audio assetId>",
     "name": "<voice name <= 60 chars>",
     "previewText": "<user line 1-100 chars>",
     "languageCode": "<optional e.g. zh/en/es>",
     "confirmedConsent": true
   }
   ```
2. Inspect the returned `customVoiceId`, `status`, `previewUrl`, `voiceRef`, and `supportedUses`. Share the saved voice name and `previewUrl` (when returned) in WorkBuddy chat and ask the user whether to proceed with this cloned voice or retry with a cleaner sample.
3. You may call `manage_voice({ action: "apply", voiceType: "custom", customVoiceId })` to verify Pro/readiness before generating without spending TTS credits.
4. Once the user confirms final speech generation and credits, pass the returned `voiceRef` (or `provider: "fish-audio"` + `voiceId: customVoiceId` per live schema) to `submit_voice`.
5. For managing existing cloned voices, `manage_voice` with `voiceType: "custom"` also supports `action: "preview"` (`customVoiceId`, `previewText`), `action: "rename"` (`customVoiceId`, `name`), and `action: "delete"` (`customVoiceId`, `confirmedDelete: true` **only** after explicit permanent-delete confirmation in chat).

## Sound Effects

Search the built-in Sound Effects library with `browse_library` (`category: "sound-effects"`) before generating. Use `submit_sound` only when the user needs a custom sound that the library cannot supply, and apply the same credit confirmation rule before submission.

## Spoken-Mistake Fixes and Video Sync

- To fix misspoken words or short phrases in recorded speech while preserving the speaker's voice, picture, and downstream timeline timing, read `@references/fix-spoken-mistakes.md` before editing or submitting.
- To align generated speech or voiceovers tightly with video timing, read `@references/video-sync.md`.
