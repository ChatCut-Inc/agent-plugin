# Fix Spoken Mistakes with a Cloned Voice (WorkBuddy)

Use this workflow when the recording itself contains a wrong word, name,
number, or short phrase and the user wants to replace only that local speech
with the same speaker's authorized cloned voice.

## 1. Confirm the correction

Identify the speaker, the exact wording that was spoken, the corrected wording,
and the local region to repair. Verify the source audio rather than assuming a
transcript error is audible:

- If the recording is correct and only the transcript is wrong, correct the
  transcript and stop.
- If the user wants a full rewrite or new narration, use the ordinary
  voiceover workflow in `voice` instead.
- If the source is ambiguous, ask for the target clip or phrase via WorkBuddy
  chat or `AskUserQuestion` rather than guessing.

The target video may be split to isolate the repair region, but keep its
visible playback and all later timeline timing unchanged. Ask before making a
visual change or moving later content.

## 2. Resolve the speaker's cloned voice in WorkBuddy

Call `manage_voice({ action: "list", voiceType: "custom" })` to inspect the
user's saved cloned voices (`customVoiceId`, `name`, `status`, `sourceAssetId`,
`sourceProjectId`, `previewUrl`, `voiceRef`, `supportedUses`).

Catalog names, preview text, and recency do **not** prove that a voice belongs
to the speaker in the video (`sourceAssetId` / `sourceProjectId` are provenance
facts only; missing provenance is unknown), so never decide the speaker match
yourself.

- Unless the user already selected a confirmed cloned voice for this speaker in
  the current request, load `widget-forms` and present the ready saved cloned
  voices as a concise numbered list in **WorkBuddy ordinary chat or host-native
  `AskUserQuestion`** (show each voice's saved name, brief note/preview text,
  and preview URL if helpful; keep `customVoiceId` and `voiceRef` mapped
  internally, and never expose provider names or emit ChatCut-only embedded
  widget tags, visual-picker form tags, or editor-only clone buttons).
- Before presenting candidates, check whether the current project contains a
  usable clean passage (10–180 seconds) from this speaker. When it does,
  include one short localized sentence immediately after the numbered list:
  - Chinese: `如果这些都不是，直接告诉我；我可以用当前项目里这位说话人的清晰音频重新克隆，不需要重新录制或上传。`
  - English: `If none of these match, tell me; I can clone a new voice from this speaker's clear audio in the current project without another recording or upload.`
  - Spanish: `Si ninguna coincide, dímelo; puedo clonar una voz nueva usando el audio claro de esta persona en el proyecto, sin volver a grabar ni subir archivos.`
- **Stop and wait for the user's reply.** Use a ready saved cloned voice only
  after explicit user confirmation.
- If no saved cloned voice exists, or the user says none match / asks to clone
  from the current project, follow the **Saved Cloned Voices & Voice Cloning
  (`manage_voice`)** flow in the `voice` skill (`../SKILL.md`):
  1. Run `manage_voice({ action: "check-create-access", voiceType: "custom" })`
     first; handle `CUSTOM_VOICE_QUOTA_EXCEEDED` or `FEATURE_NOT_INCLUDED`
     without retrying or substituting another voice.
  2. Resolve a clean 10–180s (`<= 25 MiB`) **project audio asset**
     (`sourceAssetId`) from this speaker's clear passage in the current project
     (on hosted Web MCP, `manage_voice action:"clone"` requires an audio asset
     ID—extract/export the clean audio segment and import it as a project audio
     asset first when the source is a video or detached timeline audio). Ask the
     user to record or attach a new audio sample only when the current project
     does not contain a usable clean passage.
  3. Collect only the missing required inputs (`name` <= 60 chars,
     `previewText` 1–100 chars from the user's own script/conversation,
     optional `languageCode`) and **explicit ownership/permission consent** via
     WorkBuddy chat or `AskUserQuestion`, then stop and wait.
  4. Call `manage_voice({ action: "clone", voiceType: "custom", sourceAssetId,
     name, previewText, languageCode?, confirmedConsent: true })` **only after**
     receiving explicit consent. Share the resulting voice name and preview URL
     and confirm readiness before generating replacement speech.

Do not clone or use a third party's voice without permission, and do not
silently substitute a different official or cloned voice.

## 3. Confirm credits, generate, and prepare the edit

Before calling `submit_voice`, state the confirmed cloned voice, exact
replacement wording, target repair region, and credit consumption (check live
estimate via `estimate_generation` when supported), and wait for explicit user
confirmation in WorkBuddy chat or `AskUserQuestion`.

Once confirmed, call `submit_voice` with the confirmed cloned voice's
`voiceRef` (verifying `supportedUses` includes `"tts"`, or `provider:
"fish-audio"` with `voiceId: <customVoiceId>` per the live schema) and start
generating the corrected speech.

While generation is running, prepare only the local timeline region:

1. Isolate a short video segment around the mistake, retaining enough nearby
   sound for a clean transition.
2. Identify which timeline item is currently producing the mistaken speech. If
   it comes from embedded audio on the isolated video segment, detach that
   audio. If it already comes from a separate audio item, edit that item
   directly and do not detach the video again.
3. Identify the exact span occupied by the mistaken speech and preserve that
   duration as the replacement slot.
4. Keep the original result recoverable until the replacement speech is ready.

Do not move later clips or close the replacement slot while preparing the edit.

## 4. Replace and fit the corrected speech

After generation succeeds, remove or silence only the mistaken speech and
place the corrected speech at the same local position.

The replacement must end within the original slot:

1. Prefer concise wording and a naturally tighter delivery when regeneration
   can produce a better fit.
2. If it is still slightly too long, adjust only the replacement audio's speed
   by the smallest amount needed.
3. Never cut off the end of a spoken sound, and never speed or move surrounding
   original speech merely to make room.
4. If a natural correction cannot fit, ask whether the user prefers shorter
   wording or a wider timing change.

A shorter replacement may leave a natural pause; it does not need to fill every
available frame.

## 5. Blend and review

Match the surrounding language, delivery, loudness, and room feel. Smooth only
the local entry and exit of the replacement so unrelated audio remains
untouched.

Verify that:

- the incorrect speech is no longer audible;
- the corrected wording is exact and intelligible;
- the replacement does not overlap later speech;
- the picture and later timeline timing have not changed;
- there are no clicks, doubled words, abrupt ambience changes, or hard cuts;
- the user is shown the exact region to review.

Audio replacement does not repair visible mouth movement. When the speaker is
shown in close-up and the new sounds differ visibly, disclose the likely lip
mismatch and offer a visual cover only if the user wants one.
