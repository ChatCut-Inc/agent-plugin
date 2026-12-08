---
name: video-translation
description: Translate, dub, and localize speech in an existing video in WorkBuddy while optionally preserving speaker voices or synchronizing the speaker's lip movements. Use when the user asks for 视频译制、多语言配音、把视频里的中文变成英文、让视频里的人说另一种语言、保留原音色、翻译声音、口型同步、translated video, video dubbing, voice translation, or lip-synced localization, as well as traducción de video, doblaje de video, traducir un video, or sincronización labial. This Skill MUST be loaded before composing treatment choices for an ambiguous video-translation request in any language, including a turn that only asks the user to choose a treatment. Do not use when the user only wants subtitles translated, wants an SRT/VTT file, wants text or a script translated before generating a new avatar video, or wants ordinary TTS with a newly selected voice.
user-invocable: true
---

# Video Translation for WorkBuddy

Create a new localized video asset from an existing project video using the hosted ChatCut MCP **`video_translation`** tool. Treat speech translation, dubbing, voice preservation, lip synchronization, transcript review, explicit cost confirmation, generation, and verification as one workflow.

In WorkBuddy, all structured choices, transcript reviews, and paid confirmations happen through **ordinary chat or WorkBuddy's host-native `AskUserQuestion`** (per `widget-forms`). Never emit ChatCut-only embedded widget form tags (such as raw textarea or visual-picker widgets), and never reject a user's ordinary chat reply.

## When to Use

Use this skill when the user wants an existing project video to:

- Make its speakers speak another language.
- Produce a dubbed or localized version.
- Preserve the original speakers' vocal identity across languages.
- Synchronize visible mouth movements with translated speech.
- Translate only the spoken audio while keeping the original picture untouched.
- Create a language-specific version for another market.

Typical triggering requests include:

- "让视频里这个人说英语。"
- "把中文口播做成英文版，口型也对上。"
- "把这段采访译制成日语，保留每个人的声音。"
- "做一个西班牙语配音版。"
- "只把声音翻译成英语，画面不要变。"
- "把这个中文数字人成片改成英文。"

Route adjacent requests elsewhere:

- Only translate, add, edit, or export subtitles/captions: use `transcription` and do not call `video_translation`.
- Generate speech with a newly chosen or cloned replacement voice: use `voice`.
- Transcribe spoken content without changing it: use `transcription`.
- Edit pauses, mistakes, framing, or B-roll in talking-head footage: use `talking-head-guide`.
- Generate new footage rather than localize an existing video: use `video-gen`.

### Ambiguous requests

Treat these requests as ambiguous:

- "把这个视频翻译成英文。"
- "帮我做一个英文版。"
- "中文改成英语。"
- "做一个海外版。"
- "把这个视频国际化一下。"

For an ambiguous request, load `widget-forms` and ask one concise treatment question in WorkBuddy chat or `AskUserQuestion` with all applicable paths:

- Lip-sync translation (`audioOnly: false`): includes complete source-transcript review in chat/native question before paid rendering.
- Audio-only translation (`audioOnly: true`): translates spoken audio while keeping the original picture untouched (skips mandatory lip-sync transcript review unless the user wants to proofread the script).
- Subtitle-only translation: uses `transcription` and does not submit a paid `video_translation` job.

Keep user-facing terminology in one language (driven by the user's conversation language, never the target translation language, and never append a second-language gloss such as `(lip-sync)`):

| Conversation language | Lip-sync path                        | Audio-only path          | Subtitle-only path            |
| --------------------- | ------------------------------------ | ------------------------ | ----------------------------- |
| Chinese               | 口型同步翻译                         | 只翻译声音               | 只翻译字幕                    |
| English               | Lip-synced translation               | Audio-only translation   | Subtitle-only translation     |
| Spanish               | Traducción con sincronización labial | Traducción solo de audio | Traducción solo de subtítulos |

Do not omit lip-sync when the source has a visible speaker. Do not relabel audio-only translation as generic "AI voice replacement". If the user already specified one treatment, skip this question and follow that route directly.

## Live Hosted Tool Contract (`video_translation`)

Use the connected hosted MCP tool **`video_translation`** (do not call a `submit_*` alias) and follow the exact live tool schema exposed in the current WorkBuddy session:

- `action` is required on every call.
- **Default hosted workflow (`engine: "heygen"` or omitted)**: supports both lip-sync (`audioOnly: false`) and audio-only (`audioOnly: true`) via an editable draft task:
  - `action: "list_languages"` — read-only live language catalog (no credits, no project required).
  - `action: "prepare"` — creates a draft task (`sourceAssetId`, `targetLanguage`, optional `sourceTranscriptSrt`, `keepDuration`, `name`), or updates an existing draft atomically (`taskId`, `expectedRevision`, `targetTranscriptSrt`, optional `sourceTranscriptSrt`, `name`).
  - `action: "get"` — read-only task inspection (`taskId`); returns `status` (`preparing`, `ready`, `failed`, `submitting`, `submitted`), `revision`, `sourceTranscriptSrt`, `targetTranscriptSrt`, `originalSourceTranscriptSrt`, capability flags (`sourceCorrectionSupported`, `providerSourceRetranslationSupported`), and live `generationCreditEstimates` (`{ audioOnly, lipsync, durationSeconds }`).
  - `action: "generate"` — renders the reviewed draft (`taskId`, `revision`, required `audioOnly` boolean, optional `name`).
- **Explicit single-step audio-only workflow (`engine: "seed-audio-1.5"`)**: audio-only dubbing (`audioOnly` must not be `false`, original picture untouched, 4–360s, 30 target languages) using `action: "list_languages"` (`engine: "seed-audio-1.5"`) or single-step `action: "generate"` (`sourceAssetId`, `targetLanguage`, optional `dialogueEnhancement`, `includeSubtitles`, `outputFormat`, and mutually exclusive `glossaries` vs `customSubtitleSrt`/`customSubtitleUrl`). Check live price via `estimate_generation` first; use this engine only when the user explicitly requests it or needs glossary / cue-timed SRT audio-only dubbing.
- **Mixed-schema safeguard**: Do not pass undeclared flags (such as deprecated `mode` or `enableCaption`) to a strict schema. Only if the live `video_translation` schema exposed in the session declares an older `action: "submit"` with `reviewedSourceTranscript`, pass the user's exact confirmed transcript verbatim as `reviewedSourceTranscript` for lip-sync and omit `reviewedSourceTranscript` for `audioOnly: true`.

## Workflow

1. **Resolve the source video.** It must be an imported project video asset; use the exact asset ID from `read_project` `view:"assets"` or `browse_assets`. Local attachments or paths must be imported first via `asset-import`. The whole video asset is processed and billed by its full duration—to translate only a section, trim/export that section into its own shorter video asset first.
2. **Resolve the target language from the live catalog.** Call `video_translation({ action: "list_languages" })` (add `engine: "seed-audio-1.5"` only when using that engine). Copy the exact returned `targetLanguage` verbatim, including any regional or script qualifier. Never invent a language name or send an unverified ISO code. Confirm the target language if the user only implied a market ("海外版").
3. **Choose the treatment:**
   - **Lip-sync (`audioOnly: false`)**: translated dubbing preserving original speaker voice(s) plus synchronized mouth movements. Requires complete source-transcript review in steps 4–6 before paid generation.
   - **Audio-only (`audioOnly: true`)**: translated dubbing preserving original speaker voice(s) while keeping the picture untouched. Prefer this for screen recordings, voice-over footage, or transparent WebM where alpha preservation matters. **Audio-only exception**: skip the mandatory lip-sync source-transcript review in steps 4–5 unless the user explicitly asks to proofread or edit the script (and never require or pass `reviewedSourceTranscript` if on a legacy schema); proceed to draft/quote preparation and explicit cost confirmation in step 7.
4. **Read the complete source transcript via hosted `read_script` (for lip-sync, or when the user asks to review/edit the script).**
   - If word-level transcription is not ready yet, call `trigger_transcript` (or check `read_project` `view: "assets"` / `manage_transcript` per `transcription`) and wait with `track_progress(action: "wait", target: "transcription", assetIds: ...)`.
   - Call **`read_script`**. On hosted external MCP, `read_script` returns both `timelineMd` and every complete read-only source transcript (`library/<slug>.md`) **inline** in the tool result (`### library/<slug>.md (read-only)` and `structuredContent.libraryDocs`) without writing files to local disk.
   - Read the matching source video's complete inline `library/<slug>.md` document directly from `read_script`. Do not use editable `timeline.md`, do not look for local `library/*.md` files on disk, and **never substitute partial `inspect_asset` transcript ranges for `read_script`**.
5. **Present the complete source text for review in WorkBuddy chat or `AskUserQuestion` (lip-sync required).**
   - Load `widget-forms`. Strip internal `[sN]` addresses, segment IDs, speaker-rendering syntax, word indices, and timestamps, keeping **one recognized transcript segment per line in source order**.
   - Verify the transcript is non-empty and both the first and last non-empty source segments are present before sending; never display placeholders or partial excerpts.
   - Present the complete recognized source text clearly in WorkBuddy chat (or host-native `AskUserQuestion`) and ask the user to confirm it as-is or reply with their exact corrections (and let them know they can also choose whether to review the translated draft before final rendering).
   - **Stop here and wait for the user's actual reply. Never call paid generation in the same turn that presents the transcript.**
6. **Preserve the user's reviewed transcript verbatim and prepare/update the draft.**
   - Treat the user's reply in chat or `AskUserQuestion` as the authoritative reviewed source wording; preserve their exact wording, punctuation, and order verbatim without paraphrasing or silently normalizing edits.
   - On the live hosted `prepare` / `get` / `generate` schema (default `engine: "heygen"`):
     - Confirm the target video, target language, and treatment scope before calling `video_translation({ action: "prepare", sourceAssetId, targetLanguage, keepDuration?, name? })` (note: external MCP `prepare` may incur provider preprocessing charges; never silently create multiple variants).
     - Inspect the task with `video_translation({ action: "get", taskId })` until `status` is `"ready"` (keep the same `taskId` across retries or interruptions; never start a second task blindly).
     - Compare the user's reviewed source text against `sourceTranscriptSrt`. If the user made any source corrections, apply their exact wording to `sourceTranscriptSrt` (preserving cue structure/timing) AND update `targetTranscriptSrt` accordingly, then save both atomically via `video_translation({ action: "prepare", taskId, expectedRevision, sourceTranscriptSrt, targetTranscriptSrt })` so `revision` advances cleanly. If the user asked to review/edit the translation, share the readable target wording from `get` in chat/native question and save any target edits with `expectedRevision` and `targetTranscriptSrt`. Never render an unchanged translation after a source correction, and never reuse a stale `revision`.
   - If a connected deployment instead exposes a legacy `action: "submit"` schema with `reviewedSourceTranscript`, pass the user's exact confirmed transcript verbatim as `reviewedSourceTranscript` (preserving line breaks) for lip-sync, and omit `reviewedSourceTranscript` for `audioOnly: true`.
7. **Obtain explicit cost and scope confirmation before paid submission.**
   - Hosted WorkBuddy MCP does not display an in-editor confirmation card; you must collect explicit user confirmation in WorkBuddy chat or `AskUserQuestion` **before** calling `video_translation({ action: "generate", ... })` (or `action: "submit"` on a legacy schema).
   - State clearly in one concise message:
     - Source video asset and whole-asset duration being translated,
     - Target language (`targetLanguage`),
     - Treatment (`audioOnly: false` lip-sync vs `audioOnly: true` audio-only) and duration policy (`keepDuration: true` only when the user needs the exact original length, noting pacing may sound faster; otherwise default `false`),
     - The confirmed draft `revision` / reviewed wording summary (for reviewed drafts),
     - The **live credit estimate** from `video_translation({ action: "get", taskId })` (`generationCreditEstimates.lipsync` or `generationCreditEstimates.audioOnly`, or from `estimate_generation` when using `engine: "seed-audio-1.5"`). If live pricing is unavailable, do not submit paid generation.
   - **Stop and wait for explicit confirmation.** Do not submit in the same turn, and never resubmit after a denial.
8. **Submit generation.**
   - On the live hosted default schema: call `video_translation({ action: "generate", taskId, revision, audioOnly, name? })` with the exact authorized `revision` and explicit `audioOnly` boolean (`false` for lip-sync, `true` for audio-only).
   - On `engine: "seed-audio-1.5"`: call `video_translation({ action: "generate", engine: "seed-audio-1.5", sourceAssetId, targetLanguage, audioOnly: true, ... })` with only the confirmed options.
   - On timeout or unknown outcome, recover the same `taskId` with `action: "get"` before retrying; never start a duplicate paid task blindly.
9. **Track and verify.**
   - Track completion with `video_translation({ action: "get", taskId })` and `track_progress(action: "wait", ...)` on the returned generation job until the translated video asset lands in the project library.
   - Verify the resulting asset (actual duration, audio, and picture) before reporting completion—a job ID alone is not delivery. Place the translated video on the timeline only when requested.

## Constraints and Safeguards

- **Whole-asset billing**: the full source video duration is translated and billed. Trim/export a sub-range into a separate asset before translating if the user only wants part of a video.
- **Picture & format preservation**: lip-sync re-renders the picture, so never promise exact preservation of container, alpha channel, HDR, codec, bitrate, or frame rate (a transparent WebM may become opaque; 4K or >30 fps may be re-encoded). Audio-only (`audioOnly: true`) avoids facial re-rendering and is safest for transparent sources, though byte-identical container preservation is still not guaranteed.
- **Captions**: do not rely on a deprecated burned-in caption flag; if the user also wants subtitles, add or style them via `transcription` / caption editing tools (or inspect returned bilingual SRT when using `engine: "seed-audio-1.5"` with `includeSubtitles: true`).
- **Rights & privacy**: confirm the user has rights to the footage and its speakers when the material clearly belongs to someone else. Never reveal or discuss internal underlying providers (such as HeyGen or vendor identifiers) in user-facing replies—always present this as ChatCut's AI video translation.
