# Custom Voice Cloning Reference

Read this reference before starting any voice-cloning flow (`clone_voice` or an explicit user request to clone a voice).

Voice cloning is a separate consented flow. Proactively offering it during voice selection is required and is not the same as starting a clone. Never clone a third party's voice merely because a clip is present in the project.

---

## 1. Creation Preflight & Quota Rules

Before asking for a voice name, reference audio, preview text, or consent, call:

```ts
manage_voice({ voiceType: "custom", action: "check-create-access" });
```

Treat that fresh result as the authoritative creation preflight. Do not rely on `list` alone as an entitlement check. Do not use `providerAvailable:false` from an earlier list to block intake — `clone` is the authoritative availability check.

- **Free account with `freeTrialAvailable: false`**: do not collect another reference. Explain that the Free custom-voice slot is occupied and the user must delete an existing custom voice or upgrade to create another. Share only an actual returned upgrade link or ChatCut account guidance; never invent a purchase URL.
- **Pro account with `activeVoiceCount >= voiceSlotLimit`**: do not collect another reference. State the exact `activeVoiceCount` and `voiceSlotLimit` reached under the current subscription, then offer to upgrade via the supported account link or continue with an existing voice. Do not call `clone` until a slot is freed or the plan is upgraded.
- **Stale preflight**: if `clone` still returns `FEATURE_NOT_INCLUDED` or `CUSTOM_VOICE_QUOTA_EXCEEDED`, follow the same recovery path without retrying automatically. If `clone` returns `CUSTOM_VOICE_PROVIDER_NOT_CONFIGURED`, explain that cloning is temporarily unavailable and retain the voice name and imported audio `assetId` for later retry.

Plan economics (backend is authoritative):
- Free plan can attempt one clone and listen to its preview, but final cloned-voice TTS requires Pro.
- Pro custom-voice slots equal `floor(monthly plan credits / 100)`; each ready or processing voice occupies one slot.
- Final cloned-voice TTS uses standard voice-generation credits, deducted only after generation succeeds.

---

## 2. Reference Audio Requirements (Cloud-Only)

Resolve any reference already explicitly supplied for this cloning request before asking for another upload. An arbitrary voice already in the project is neither consent nor a reference.

- **Required format**: a ChatCut cloud project audio asset (`sourceAssetId`). Supported audio formats: AAC, FLAC, M4A, MP3, OGG, WAV, WebM.
- **Required duration**: 10 seconds to 3 minutes; recommend 30–60 seconds of clean solo speech without background music, reverb, or noise.
- If the user points to an existing 10s–3m project audio asset (or an identified timeline audio item found via `preview_timeline` + `browse_assets`), reuse its `assetId`.
- If the audio is under 10 seconds, over 3 minutes, or only exists inside a video clip without an isolated clean audio asset, explain the 10s–3m solo-audio requirement and guide the user via `asset-import` to upload a clean 30–60 second audio excerpt into the ChatCut cloud project (Qianwen Assistant has no local shell audio extractor).
- Never pass a local file path, external URL, or raw bytes to `manage_voice`.
- ChatCut durably archives every submitted clone-source recording in user-file storage; never ask the user to re-record an already accessible valid reference merely to create the voice.
- ChatCut detects the reference language automatically; do not ask the user to manually specify the language of the recording.

---

## 3. Consent & Intake Contract (Plain Chat)

Collect only the missing fields concisely in one plain-chat message (never emit ChatCut internal widget tags):

1. **`name` (`voice_name`)**: required display name for the cloned voice.
2. **`sourceAssetId` (`voice_reference`)**: only if no valid project audio asset has been resolved yet (guide upload via `asset-import`).
3. **`previewText` (`preview_text`)**: optional editable audition line, 1–100 Unicode characters. Show the localized default below and let the user customize it. If the user supplies text longer than 100 characters, ask them to shorten it rather than silently truncating or replacing it.
4. **Explicit authorization (`confirmedConsent`)**: required and never pre-assumed. Ask the user to explicitly confirm the exact localized consent wording below before calling `clone`.

Localized consent wording (use the user's conversation language verbatim):

- **Chinese**: `我确认拥有该音色或已获得克隆授权，并承诺不将其用于冒充他人、欺诈或其他违法用途。`
- **English**: `I confirm that I own this voice or have permission to clone it, and will not use it for impersonation, fraud, or unlawful purposes.`
- **Spanish**: `Confirmo que esta voz me pertenece o que tengo permiso para clonarla, y que no la utilizaré para suplantar identidades, cometer fraude ni otros fines ilícitos.`

Localized default `previewText` (use when the user leaves it blank, matched to conversation language):

- **Chinese**: `这是你的克隆音色，希望你喜欢这个效果。`
- **English**: `This is your cloned voice. Hope you like it.`
- **Spanish**: `Tu voz clonada. Espero que te guste.`

**Hard authorization gate**: independently verify that the user affirmatively confirmed the full ownership/permission and lawful-use statement above. Until then, STOP — do not call `manage_voice` `action: "clone"` or `action: "preview"`, and do not claim cloning has started. A voice name, file upload, generic "yes", or unrelated earlier confirmation is NOT authorization.

---

## 4. Clone, Preview, Retry, and Apply

Once preflight, `sourceAssetId`, `name`, `previewText`, and explicit consent are all confirmed, call:

```ts
manage_voice({
  voiceType: "custom",
  action: "clone",
  sourceAssetId: "<project audio asset id>",
  name: "<confirmed voice name>",
  confirmedConsent: true,
  previewText: "<confirmed preview text or localized default>",
});
```

After cloning completes:
- Keep the returned `customVoiceId`, `name`, `previewText`, and exact `previewUrl` together verbatim (never rewrite or invent URLs, and never fabricate an audio player if chat cannot play audio directly — tell the user they can preview it in ChatCut or via the exact returned preview if supported).
- Ask concisely whether they want to **Apply** (`应用` / `Aplicar`) or **Retry** (`重试` / `Reintentar`). Wait for their reply; never auto-apply.
  - **Retry**: collect a replacement reference audio for this voice without consuming an extra slot; if in-place replacement is unsupported, explain the limitation instead of creating a second voice.
  - **Apply**: call `manage_voice({ voiceType: "custom", action: "apply", customVoiceId })`. This performs the authoritative Pro/readiness check without generating speech or spending credits. If it returns `FEATURE_NOT_INCLUDED`, explain that the Free preview slot can be auditioned, while final cloned-voice narration requires Pro; do not synthesize.
- Only when the user asks to generate final narration, call `submit_voice({ provider: "fish-audio", voiceId: "<confirmed customVoiceId>", text, name })`.

---

## 5. `manage_voice` Custom Voice Actions

| Action                | Required fields                                            | Result                                                |
| --------------------- | ---------------------------------------------------------- | ----------------------------------------------------- |
| `list`                | none (`voiceType: "all"` or `"custom"`)                    | Entitlement, slot count, existing voices              |
| `check-create-access` | none                                                       | Authoritative create gate before collecting reference |
| `apply`               | `customVoiceId`                                            | Pro/readiness check; selects voice without generation |
| `clone`               | `sourceAssetId`, `name`, `confirmedConsent`, `previewText` | Reusable cloned voice + preview                       |
| `preview`             | `customVoiceId`, `previewText`                             | Refreshed short audition                              |
| `rename`              | `customVoiceId`, `name`                                    | Updated display name                                  |
| `delete`              | `customVoiceId`, `confirmedDelete: true`                   | Permanently deletes voice and frees the slot          |

Delete only after explicit user confirmation; use `rename` for a simple name change. Never expose internal provider names, model IDs, or provider URLs in user-facing replies.
