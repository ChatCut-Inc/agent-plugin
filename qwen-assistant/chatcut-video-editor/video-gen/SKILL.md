---
name: video-gen
skill_type: mcp_interface
description: "在 ChatCut 云端项目中使用 Seedance 2.5/2.0、Kling、MiniMax H3/H3 Max 与 Gemini Omni 进行 AI 视频生成（文生视频、图生视频、首尾帧过渡、多模态参考生成）以及已有视频的局部生成修改与续写。TRIGGER: AI 生成视频、文生视频、图生视频、首尾帧、参考图生视频、视频续写、局部修改视频画面、Seedance, Kling, MiniMax, Omni, text to video, image to video. SKIP: 复刻参考视频动作运镜换人换商品（转 video-remake）、制作可编辑文字图形 MG（转 create-motion-graphics）、照片口播数字人（转 digital-human）或普通时间线剪辑（转 talking-head-guide）。"
allowed-tools:
  - browse_assets
  - inspect_asset
  - estimate_generation
  - submit_video
  - submit_image
  - track_progress
  - read_project
  - manage_timelines
  - preview_timeline
  - edit_item
  - edit_track
---

# Video Gen（AI 视频生成与修改续写）

Submits one video generation job per call and returns a `jobId`. Job status and later check-backs belong to `track_progress`; this skill does **not** place generated videos on the timeline automatically.

## When to Use

Use whenever the user wants to generate a new video clip (text-to-video, image-to-video, first/last-frame transition, multimodal reference-guided generation) or generatively edit/extend an existing clip (not ordinary timeline trimming).

For remaking/cloning a reference video's motion, camera, and timing while swapping people, products, clothing, place, or look（视频复刻/爆款复刻/做同款/换人/换背景/换商品）, load `video-remake` and use `submit_video_remake` instead of `submit_video`.

## Models

**IMPORTANT:** Before submitting, READ the chosen model's reference for capabilities, input channels, modes, prompt structure, and behavior.

| Model            | Reference                                                    | Strengths                                                                                                                                      |
| ---------------- | ------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `seedance-2-5`   | [references/seedance25.md](references/seedance25.md)         | Default. 4–30s, up to 50 multimodal refs, audio-only ref, timestamp control, mp4/mov. Strongest Seedance choice for generate, edit, and extend. |
| `seedance2`      | [references/seedance2.md](references/seedance2.md)           | Seedance 2.0 full model. 4–15s, rich multimodal references, up to 1080p.                                                                       |
| `seedance2fast`  | [references/seedance2.md](references/seedance2.md)           | Seedance 2.0 Fast — same inputs & 4–15s as `seedance2`, returns in minutes, ~20% cheaper, capped at 720p. Great for fast iteration.            |
| `seedance2mini`  | [references/seedance2.md](references/seedance2.md)           | Seedance 2.0 mini — same inputs & 4–15s as `seedance2`, ~50% cheaper, capped at 720p. Great for cheap drafts & batches.                        |
| `kling`          | [references/kling.md](references/kling.md)                   | Camera-control language via prompt; strong on fine emotional/performance control for character shots. 1080p via `mode: "pro"`.                 |
| `minimax-h3`     | [references/minimax-h3.md](references/minimax-h3.md)         | MiniMax H3. 4–15s, 768p/2k, first/last frames, up to 9 image + 3 video + 3 audio refs (12 total). Strong multimodal ref following.             |
| `minimax-h3-max` | [references/minimax-h3-max.md](references/minimax-h3-max.md) | MiniMax H3 Max. 5–15s, 480p/768p, text or first/last-frame generation. No reference mode or 2K output.                                         |
| `omni`           | [references/omni.md](references/omni.md)                     | Gemini Omni 1.1 Flash. Targeted edits/extensions via `continueFrom`, first/last frames, cheap 360p drafts. 3–10s; 720p default, 1080p/4k.      |

## Model Selection

For a new generation, **`seedance-2-5` is the default**. Switch only when:
- User explicitly named a model (`kling`, `omni`, `minimax-h3`, `minimax-h3-max`, `seedance2fast`, `seedance2mini`, `seedance2`).
- User needs combined image/video/audio refs with optional 2K output → `minimax-h3`; highest-fidelity text/frame without refs → `minimax-h3-max`.
- Seedance struggles on a known case → propose switching to `kling` and confirm.
- User wants a fast/cheap revisable draft (≤ 10s, 360p) → propose `omni` and confirm; wants 2.0-style cheap batch (720p) → propose `seedance2mini`; wants faster 2.0 turnaround (720p) → propose `seedance2fast`.

All eight models require ChatCut paid video-generation entitlement. Never present another video model as a free workaround; offer free editable Motion Graphics (`create-motion-graphics`) only if the user asks for a free path.

## Tool Params & Cloud Input Resolution

| Param             | Values                                                                                                         | Default                           |
| ----------------- | -------------------------------------------------------------------------------------------------------------- | --------------------------------- |
| `prompt`          | video description (required)                                                                                   | —                                 |
| `model`           | `seedance-2-5`, `seedance2`, `seedance2fast`, `seedance2mini`, `kling`, `minimax-h3`, `minimax-h3-max`, `omni` | `seedance-2-5`                    |
| `durationSeconds` | seconds                                                                                                        | `5`                               |
| `ratio`           | model-specific                                                                                                 | `16:9`                            |
| `resolution`      | H3: `768p`/`2k`; H3 Max: `480p`/`768p`; Seedance: `480p`/`720p`/`1080p`; Omni: `360p`/`720p`/`1080p`/`4k`      | `720p` (`768p` for H3)            |
| `outputFormat`    | `mp4`, `mov` (`seedance-2-5` only)                                                                             | `mp4` (generate); `mov` (edit/extend) |
| `taskMode`        | `generate`, `edit`, `extend` (`seedance-2-5` or `omni`)                                                        | `generate`                        |
| `name`            | descriptive asset name (required)                                                                              | —                                 |
| `firstFrame` / `lastFrame` | project asset ref                                                                                     | —                                 |
| `continueFrom`    | video asset ref — **`omni` only**, source to edit/extend                                                       | —                                 |

`firstFrame` / `lastFrame` / `refImages` / `refVideos` / `refAudios` all require a **current-project asset reference** (UUID or short prefix from `browse_assets`, `asset://<id>`, or same-project asset URL; frames/`refImages` → image, `refVideos` → video, `refAudios` → audio). External URLs and base64 are not accepted — upload/import media into the ChatCut cloud project via `asset-import` first.

## Four-Step Workflow

### Step 1 — Align scope before writing prompts
Align concisely on:
1. **Duration & segments**: total length and whether shots live in **one multi-shot clip** (stronger physical subject/lighting/style consistency within duration cap) vs **multiple clips** (independent control & re-roll, needs consistency anchors). Never silently split a single-video ask; honor explicit overrides ("一条/one clip", "N 个镜头", "用这张图").
2. **Content**: subject, action/expression, setting, lighting/mood, camera, and style — ask only for ambiguous/missing items that matter, and summarize back.
3. **Consistency anchors**: when multiple shots reuse a person, product, or place, identify the anchor image/video upfront.

Do not "announce then immediately submit" when key scope is unaligned.

### Step 2 — Write prompt & quote cost
Follow the chosen model's reference doc for prompt structure and mode combinations. Ensure `name` is descriptive (never `"Untitled"` or `"clip 1"`). Generated video audio is handled automatically by the backend (no audio toggle param). Check estimated cost via `estimate_generation` and clearly inform the user of model, duration, resolution, and credit cost before submitting paid generation; get explicit confirmation.

### Step 3 — Submit one, track, confirm
- **Submit one clip at a time** unless the user explicitly asked for parallel clips.
- `submit_video.ratio` controls only the generated clip, not the timeline canvas; update the timeline ratio with `manage_timelines` (`action: "update"`) before placing if the user requested a specific output aspect ratio (and pass `fit: "cover"` if full-bleed / no black bars is requested).
- Track with `track_progress` (`action: "status"`, non-blocking; follow its check-back guidance, do not busy-loop). Surface the finished result for user review (for Omni edits, verify first/middle/end frames) before generating dependent shots.

### Step 4 — Iterate & Visual Consistency

| What the existing clip is…                                                        | Path                                                         |
| --------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| **Being locally modified** (targeted edit; preservation is not pixel-exact)       | `omni` + `continueFrom` (≤ 10s source)                       |
| **Source to re-generate from** (new motion/camera, whole-clip style, extend/bridge) | `seedance-2-5` + `refVideos` (`taskMode: "edit"|"extend"`) |
| **Not reusable** (intent changed)                                                 | Regenerate fresh from Step 1                                 |

- Localized edits default to `omni` + `continueFrom` (stateless, ≤ 10s source; warn if chain-depth advisory appears; never promise lossless pixel preservation).
- **Anchors for multi-shot consistency**: check existing project assets first (`browse_assets`); propose generating a new anchor (`submit_image`) only with user consent. Pass the anchor in every shared shot, describe its visible appearance (not just a proper name), reference `@Image1`/`@Video1` explicitly, and add negations when multiple characters coexist (plus clear left/right + outfit anchors and fixed camera when two characters share a frame).
- **Two-strike escalation**: if visual drift persists after two text-prompt tweaks, stop tweaking text — add/switch an anchor or switch to edit mode.

## Call Example

```ts
submit_video({
  model: "seedance-2-5",
  prompt: "...",
  name: "Product reveal shot",
  refImages: ["def67890"],
  durationSeconds: 8,
  ratio: "9:16",
});
```

Always provide a descriptive `name`, never retry invalid parameters blindly, and end the turn cleanly after submitting unless a follow-up step is already queued.
