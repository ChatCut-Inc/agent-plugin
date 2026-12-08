---
name: app-promo-guide
skill_type: mcp_interface
description: "为软件、App、SaaS 或网站产品制作云端宣传片，支持通过产品网址提取品牌色/字体/素材或使用用户上传的品牌资料，规划分镜脚本并走可编辑 MG 动画或 AI 视频路径结合旁白与配乐装配成片。TRIGGER: 做产品宣传片、App 宣传片、SaaS 介绍视频、官网宣传片、软件发布片、app promo, SaaS promo video, product launch video. SKIP: 实物电商带货口播剪辑（转 talking-head-guide）或仅做单段无品牌要求的新镜头（转 video-gen）。"
allowed-tools:
  - web_browser
  - browse_assets
  - inspect_asset
  - import_media
  - manage_design_style
  - search_fonts
  - create_motion_graphic_from_code
  - submit_video
  - submit_voice
  - manage_voice
  - submit_music
  - estimate_generation
  - track_progress
  - read_project
  - preview_timeline
  - manage_timelines
  - edit_item
  - edit_track
  - get_editor_url
---

# App Promo（软件 / App / 网站产品宣传片）

执行前先遵循 `chatcut-plugin-basics` 确认目标云端项目，并在千问对话中按阶段简洁确认。

## What this skill covers

Create short, fast-paced promo videos for software products: SaaS, apps, and websites. Confirm target duration before scripting.

Two execution paths (both can pair with `voice` TTS and `music` BGM when aligned):

- **Motion Graphics (MG)** — Direct-authored segmented MG clips (`create-motion-graphics`), TTS voiceover, background music, and timeline assembly. Best for high information density, crisp UI/text emphasis, and strict brand consistency.
- **AI Video** — Video generation via `video-gen` (Seedance / supported models). Best for cinematic visual impact, realistic scene texture, and lighter on-screen text.

## Required inputs & alignment dimensions

Before production, collect:
1. **Product information** — product name, core selling points, target audience, target platform.
2. **Visual assets** — real Logo (required; never redraw with AI), product screenshots, feature images, or demo clips.

Before writing the script, align on:
- **Target platform + length + aspect ratio** (YouTube, 抖音, 小红书, 视频号, X/Twitter, TikTok, etc.);
- **Tone** (premium, energetic, minimal, cinematic — clarify vague words with concrete options);
- **Execution path** (MG vs AI Video / Seedance);
- **Audio driver** (TTS voiceover vs music-only beat-sync);
- **Narrative structure** (Introducing, Problem-Solution, Copy + UI Loop, Pure Visual Impact, Feature Deep Dive).

### Preset mode (if present)
If context supplies `<preset_directive>` with `<creative_guidance>`, `<execution_path>`, and `<reference_assets>`, follow the preset direction and execution path without re-asking; do NOT register internal `<reference_assets>` into the user's asset library (pass them directly through supported `submit_video` reference fields). Still align on target platform (if unset), duration, and product-info confirmation.

## 3-Phase Flow (Strict Per-Checkpoint Confirmation)

**Get user confirmation at each checkpoint separately before moving on** (unless the user explicitly requested a full end-to-end run). Never bundle multiple checkpoints into one reply:
1. End of Phase 1: Product info, saved brand Design Style, and registered visual assets.
2. Inside Phase 2: Creative direction (platform, duration, tone, execution path, audio driver, narrative structure).
3. End of Phase 2: Full storyboard & user script (before spending generation credits).
4. End of Phase 3: Composed timeline result & next iteration.

---

### Phase 1 — Gather & Align Product Info, Brand, and Assets

1. **Ask source path** concisely in plain chat (in the user's conversation language):
   - **A. Provide product website URL** — extract branding, copy, and candidate media URLs via `web_browser` (see [references/info-gathering.md](references/info-gathering.md)).
   - **B. Provide product info & upload materials directly** — ask once in a compact structured prompt for product name, selling points, target audience, platform, tone, and guide uploading Logo + screenshots/demo files via `asset-import`.
2. **Register visual assets in the cloud project**: check `browse_assets` first; for missing Logo/screenshots/demo clips, follow `asset-import` (`import_media({ action: "create_session" })` → present `userUploadFallback.url` / clean `editorUrl`) and verify via `browse_assets` after upload. Unregistered assets cannot be visually confirmed or referenced.
3. **Save brand as the project's Design Style**: map brand colors (`colors[]`), typography (`fonts[]`), real Logo (`logos[]`), and one-line abstract tone (`styleGuide`) via `manage_design_style({ action: "create", ... })`. Read it back before authoring MG code or video prompts. Only fall back to catalog style presets when no brand can be obtained at all.
4. **Confirm Phase 1**: present the product summary, saved Design Style details (colors/fonts/logo), and registered project assets for user approval.

---

### Phase 2 — Plan & Confirm Storyboard Script

1. **Align creative direction** across platform, duration, tone, execution path, audio driver, and narrative structure, and wait for confirmation before drafting copy.
2. **Pick narrative structure** based on assets:

| Asset situation                     | Recommended structure  | Notes                                                                                        |
| ----------------------------------- | ---------------------- | -------------------------------------------------------------------------------------------- |
| Multiple clear feature images       | **Copy + UI Loop**     | One-sentence intro → Slogan → Feature loop alternating copy & visuals → Logo + CTA           |
| Clear pain point to solve           | **Problem-Solution**   | Hook pain point → Product appears → Outcome after use → CTA                                  |
| Product launch / homepage           | **Introducing**        | Logo + product name → One-sentence positioning → Core capability showcase → CTA              |
| UI design is the core selling point | **Pure Visual Impact** | Logo entrance → Rapid multi-screen switching synced to music → Slogan + CTA                  |
| One killer feature                  | **Feature Deep Dive**  | Hook + slogan → Deep demo of main feature → Briefly cover other features → CTA               |

3. **Write punchy copy** (see [references/script-templates.md](references/script-templates.md)):
   - First 3 seconds decide everything (PAS: Problem → Agitate → Solve).
   - 15s ≈ 30–40 Chinese characters or 25–35 English words; keep each line ≤ 10 Chinese chars or ≤ 8 English words.
   - Say outcomes, not feature checklists; one idea per line; natural ending CTA without new info in the final 3 seconds.
4. **Present the storyboard table** (`| # | Time | Visual | Copy | Reference Asset |` using `@Logo`, `@img1`, or `-` for pure MG) and **stop for explicit approval** before generating.

---

### Phase 3 — Produce & Assemble

Execute according to the confirmed path:
- **MG path**: read [references/execution-mg.md](references/execution-mg.md) completely, follow `create-motion-graphics` (direct inline JSX via `create_motion_graphic_from_code`), pair with `voice` / `music`, and assemble on the timeline.
- **AI Video / Seedance path**: read [references/execution-seedance.md](references/execution-seedance.md) completely, follow `video-gen` (with `estimate_generation` cost disclosure), and assemble on the timeline.

Verify composed frames via `verification`, return the clean `editorUrl` for review, and ask whether to iterate or proceed to export.

## Core Principles & Error Handling

- **Brand consistency**: the video is an extension of the product; always read and apply the saved Design Style explicitly in JSX code and video prompts.
- **Asset fidelity**: prefer real original product graphics & real Logo (never AI-redraw the Logo); reserve full-page screenshots for overall UI showcases.
- **Fast pacing**: one visual change every 2–3 seconds (6–8 beats in 15s; 12–15 beats in 30s; single MG ≤ 3s); keep less-but-better visual restraint.
- **Errors**: if `web_browser` extraction fails, retry once with supported wait/timeout options or ask the user for screenshots and brand colors; if Logo is missing, ask the user to upload it via `asset-import`; if MG styling drifts, inspect code vs saved Design Style and revise.
