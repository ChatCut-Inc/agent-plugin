---
name: shader-gen
skill_type: mcp_interface
description: "在 ChatCut 云端项目中为视频/图片/GIF 添加内置特效、推近缩放、转场、内置或用户上传的 `.cube` 调色 LUT，以及按需生成或修改自定义 WebGL 特效、转场与蒙版。TRIGGER: 加特效、滤镜、转场、推镜头/缩放、蒙版遮罩、调色、电影感、应用 LUT、video effect, transition, zoom, mask, color grade, LUT. SKIP: 添加可编辑文字/信息图形动画（转 create-motion-graphics）或重新生成画面内容（转 video-gen）。"
allowed-tools:
  - browse_library
  - browse_assets
  - inspect_asset
  - submit_shader
  - create_shader_from_code
  - edit_asset
  - preview_timeline
  - inspect_item
  - edit_item
  - track_progress
  - estimate_generation
---

# Shader Generator（视频特效、转场、蒙版与调色）

Submit-only for new custom shaders: `submit_shader` creates a backend generation job and returns `jobId`. Use `track_progress` for job lifecycle after submission.

**Always use `submit_shader` for new custom shaders.** Manual code editing (`inspect_asset` + `edit_asset`) is only for modifying existing shader assets — never write a brand-new shader from scratch as a fallback when generation fails.

## Catalog-first rule — try existing assets before generation

Before generating a shader, call `browse_library` unless the user names an exact asset id already visible in `browse_assets`.

`browse_library` is the source of truth for built-in effects, built-in transitions, built-in LUTs, and project effect/transition assets. Built-ins have stable global IDs and may not appear in `browse_assets`. Apply catalog entries directly with `edit_item`; do **not** call `submit_shader`.

```text
browse_library(query: "zoom")
browse_library(category: "transitions", query: "dissolve")
browse_library(category: "luts")
browse_library(category: "audio-fx")
```

Generate only when no catalog entry matches the user's intent closely enough.

### `builtin:zoom` placement & properties

Effects always have timeline geometry. For a whole-clip effect, pass `targetItemId`; ChatCut resolves it to a clip-anchored range covering that clip. For a sub-range or adjustment range, pass `mode: "track-bound"`, `trackId`, `trackBoundFrom`, and `trackBoundDurationInFrames`.

```text
# Zoom on the entire video clip
edit_item(json: '{"adds":[{"type":"effect","assetId":"builtin:zoom","targetItemId":"<clip-id>","propertyOverrides":{"magnification":1.5,"shape":"hold"}}]}')

# Punch zoom on frames 90-150
edit_item(json: '{"adds":[{"type":"effect","assetId":"builtin:zoom","mode":"track-bound","trackId":"<trackId>","trackBoundFrom":90,"trackBoundDurationInFrames":60,"propertyOverrides":{"magnification":2,"shape":"punch"}}]}')
```

Use `preview_timeline({ views: ["timeline"], tracks: ["V1"] })` to obtain clip IDs and frame ranges, and `inspect_item({ itemId })` when exact detail is needed.

| Key             | Type   | Range / values                             | Default | Notes                                          |
| --------------- | ------ | ------------------------------------------ | ------- | ---------------------------------------------- |
| `magnification` | number | 1–4                                        | `1.5`   | Zoom factor; 1 = no zoom, 2 = 2× in            |
| `focalPointX`   | number | 0–1                                        | `0.5`   | Horizontal focal point (0 = left, 1 = right)   |
| `focalPointY`   | number | 0–1                                        | `0.5`   | Vertical focal point (0 = top, 1 = bottom)     |
| `shape`         | select | `punch` / `hold` / `slow-push` / `instant` | `hold`  | Animation curve                                |
| `focalMode`     | select | `auto` / `manual`                          | `auto`  | `auto` picks subject; `manual` uses focalPoint |
| `easeInFrames`  | number | 0–60                                       | `8`     | Frames to ramp in                              |
| `easeOutFrames` | number | 0–60                                       | `8`     | Frames to ramp out                             |

Omit `propertyOverrides` entirely for default zoom, or send only changed keys (patch semantics).

### Clip-anchored vs adjustment-track

- **Clip-anchored**: pass `targetItemId` for the whole clip, or include an explicit range intersecting the clip; the effect moves with the clip.
- **Adjustment-track**: pass `trackId` + `trackBoundFrom` + `trackBoundDurationInFrames` over empty track space for an absolute timeline range.

### Built-in & User `.cube` LUTs

```text
edit_item(json: '{"adds":[{"type":"effect","targetItemId":"<clip-id>","assetId":"builtin:slog3-s709","propertyOverrides":{"intensity":1}}]}')
```

- `intensity`: number `0–1` (default `1`). To swap, delete the effect item and re-add with the new `assetId`.
- **Default target is the timeline clip** (`edit_item`). Only use `edit_asset` with `{"sourceLut":{"assetId":"<lut-effect-asset-id>"}}` (or `null` to remove) when the user asks to grade the source asset everywhere it appears (e.g., log-to-Rec.709 normalization).
- User-uploaded `.cube` files become effect assets (`category: "lut"`). Find them with `browse_assets({ type: "effect" })` (having a `lut`-typed editable property) and pass the real `assetId` — never pass literal `"lut"` and never call `submit_shader`.
- If the `.cube` file is not in the project yet, ask the user to open the clean project `editorUrl` and drag the `.cube` file into the ChatCut editor's media pool; once registered, read it back via `browse_assets`.
- After applying, confirm with `preview_timeline` that the effect is listed on the target track.

## Supported Targets & Type Routing

Effects and transitions apply to `video`, `image`, and `gif` items.

| User wants                                                           | `type`       |
| -------------------------------------------------------------------- | ------------ |
| Video appearance (color, blur, glow, grain, distortion)              | `effect`     |
| Color grade / look (teal-orange, cinematic, vintage, LUT-style)      | `effect`     |
| Visibility control (mask, reveal, wipe, shape cutout, gradient fade) | `effect`     |
| Blend between clips (crossfade, dissolve, slide, 3D cube/page flip)  | `transition` |

No separate LUT or mask generator exists — those are all `effect`.

## Generating a Custom Shader (`submit_shader`)

Before calling `submit_shader`, check cost via `estimate_generation` if needed, restate the user's intent in one concrete sentence, and submit once confirmed. After `track_progress` completes, state what was produced in one line.

```ts
submit_shader({
  type: "effect",
  prompt: "Chromatic aberration with RGB split",
  name: "Chromatic Aberration",
});

submit_shader({
  type: "transition",
  prompt: "Smooth crossfade with soft edge",
  name: "Crossfade",
});

submit_shader({
  type: "effect",
  prompt: "Stronger version",
  referenceAssetIds: ["effect_asset_id"],
});
```

Parameters:
- `type` (required): `"effect"` or `"transition"`
- `prompt` (required): description of the visual effect or transition
- `name` (optional): descriptive library name
- `referenceAssetIds` (optional): image ID for visual inspiration, or same-kind effect/transition ID (<= 1) as style/code anchor

Strategy:
- Submit and track via `track_progress`. Generation always creates a library asset even if the timeline is empty.
- **Applying is separate and optional**: only place on the timeline when requested ("加到视频", "用到第一段"). When ambiguous, default to library-only.

## Applying to Timeline

Refresh the affected track first with `preview_timeline({ views: ["timeline"], tracks: [...] })`.

- **Effect**:
  ```text
  edit_item(json: '{"adds":[{"type":"effect","targetItemId":"<id>","assetId":"<id>","enabled":true,"propertyOverrides":{}}]}')
  ```
- **Transition** (requires two adjacent same-track clips; `edit_item` validates live seam handles and rejects overlapping transitions):
  ```text
  edit_item(json: '{"adds":[{"type":"transition","assetId":"<id>","outgoingItemId":"<id1>","incomingItemId":"<id2>","durationInFrames":30}]}')
  ```

## Editing Existing Shaders & Properties

- Before editing shader `asset.properties`, applied `item.propertyOverrides`, or promoting a hardcoded value, read [references/property-changes.md](references/property-changes.md) (allowed shader property types: `number`, `boolean`, `color`, `select`, `vec2`).
- When modifying existing shader code, read [references/design-principles.md](references/design-principles.md) first (reference 3D transition examples: [examples/cube-rotate.md](examples/cube-rotate.md), [examples/door-open.md](examples/door-open.md), [examples/page-curl.md](examples/page-curl.md)).
- Workflow: `inspect_asset({ assetId, includeCode: true })` → edit code inline → `edit_asset` (`action: "update"`, full replacement source in `json.code`). Backend validation runs automatically.
