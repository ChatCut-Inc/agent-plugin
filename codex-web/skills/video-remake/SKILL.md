---
name: video-remake
description: "Remake or clone a reference video's motion, poses, camera and shot timing while swapping people, products, clothing, place or look in ChatCut (视频复刻、爆款复刻、做同款、换人、换脸、换装、换商品、换背景). Use whenever the user wants to recreate a source video with their own reference images or a new look via submit_video_remake. Do not use for voice cloning (voice), talking-photo speech (digital-human), video dubbing (video-translation), or ordinary timeline editing/cuts (talking-head-guide)."
user-invocable: true
---

# Video Remake

Remake a source video with new people, products, clothing, place, or look while preserving its motion, poses, camera movement, shot timing, and source audio.

## Choose the surface

- If `chatcut_desktop` tools are connected, use Desktop's local `manage_skill`, `detect_scene_cuts`, `detect_people`, `estimate_generation`, and `submit_video_remake` tools (or read Desktop's synced `chatcut-viral-video-cloner` Skill). Never mix Web and Desktop project surfaces.
- On the hosted `chatcut` MCP plugin (such as WorkBuddy, Grok, Cursor, Kimi, Qwen, or an explicit/existing Web project), use the connected MCP's `manage_skill`, `detect_scene_cuts`, `detect_people`, `estimate_generation`, and `submit_video_remake` tools when exposed; import the source video and reference images into the target project first.
- If `submit_video_remake` is unavailable on the active connection, or the host's basics Skill routes generic new remakes to ChatCut Desktop when no Web project is active, follow that connection guidance instead of falling back to raw `submit_video`.

## Load the live workflow first

With `manage_skill` available, load the canonical **Viral Video Cloner** account preset before planning or submitting:

1. Reuse an explicitly attached or already loaded version. Otherwise call `manage_skill` with `action: "list"`, `source: "preset"`, and `query: "Viral Video Cloner"`.
2. Call `manage_skill` with `action: "get"` for the exact catalog display name **Viral Video Cloner** (do not select a similarly named or Beta variant unless the user chose it, and do not select by internal frontmatter name).
3. Read the returned `SKILL.md` and the references needed for this task, then execute the remake without forking, copying, or installing another native Skill.

## Non-negotiable remake rules

Follow the live tool descriptions and schemas for `submit_video_remake`, `detect_people`, `detect_scene_cuts`, and `estimate_generation`:

1. **Use `submit_video_remake`, not `submit_video`.** ChatCut builds the remake prompt from your structured `plan`, runs preparation, and preserves source audio. Never pass or reveal internal model or provider names to the user during a remake (say "Video remake" and the mode instead).
2. **Inspect every input first.** Inspect the source video (`detect_scene_cuts` / `inspect_asset` or local frame reads) and every reference image before planning. Choose `mode` by what must stay unchanged (`object-swap` keeps the background, other people, products, or on-screen text; `motion-transfer` keeps motion, camera, and timing while redrawing the scene).
3. **Run `detect_people` before face/person swaps.** Before `object-swap` on visible real faces, run `detect_people` on the exact target range, inspect the returned numbered sheet, and bind `plan.targets[].people` (and `peopleAnalysisId` on Web). Never guess person numbers or drop face controls to bypass a preparation error.
4. **Map reference images strictly by role.** Put every recast person, product, prop, or outfit with reference images into `plan.subjects` (`motion-transfer`) or `plan.targets` (`object-swap`). Reserve `plan.place` strictly for pure location/environment reference images in `motion-transfer` — never place props or products in `plan.place`.
5. **Quote and get approval before charging.** External MCP calls start paid jobs immediately without a confirmation card. Before submitting, run `estimate_generation` (`tool: "submit_video_remake"` with the exact planned input), disclose range/duration, resolution, estimated credits, and automatic alternate-renderer recovery trade-offs, and wait for explicit user approval. Never resubmit an uncertain or already accepted job without checking status.
6. **Draft finalization.** For a user-chosen `480p` draft, wait for completion and review; once approved, finalize to `1080p` within 7 days using `submit_video` with `fromDraft` set to the completed remake draft's `assetId` (do not rerun `submit_video_remake` at `1080p` to finalize a draft).
7. **Track, verify pixels, and never write local face scripts.** Track `jobId` with `track_progress` (`target: "generation"`, `action: "wait"`). Compare source and result frames at key cuts and turns before claiming completion. If `detect_people` or `submit_video_remake` fails, times out, or produces imperfect results, stop and report the concrete blocker or affected segments — never fall back to writing ad-hoc local C++, Python, or ffmpeg face-tracking, face-swap, or compositing scripts.
