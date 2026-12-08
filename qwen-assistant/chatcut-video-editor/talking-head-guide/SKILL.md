---
name: talking-head-guide
skill_type: mcp_interface
description: "对已有口播、访谈、播客、课程与教程类语音主导视频进行精剪：文字稿去口癖/停顿/重拍、提炼高光、重组叙事、多机位同步、叠层 MG 动画、B-roll 画面覆盖、背景音乐与人声自动闪避、AI 人声隔离及字幕。TRIGGER: 剪口播、口播精剪、访谈剪辑、播客切片、去口癖、删停顿、删重复重拍、口播加 MG/B-roll/音乐/字幕、talking head edit, interview cut, remove fillers, speech cleanup. SKIP: 无原片素材需从零生成数字人（转 digital-human）或纯 AI 文生/图生视频（转 video-gen）。"
allowed-tools:
  - read_project
  - preview_timeline
  - inspect_item
  - browse_assets
  - inspect_asset
  - read_script
  - apply_script
  - clean_script
  - find_transcript
  - trigger_transcript
  - manage_transcript
  - read_captions
  - edit_captions
  - edit_item
  - split_item
  - edit_track
  - detach_audio
  - smooth_audio
  - multicam_sync
  - isolate_voice
  - search_stock_media
  - manage_design_style
  - browse_library
  - track_progress
---

# Speech-Led Video Editing（口播 / 访谈 / 播客精剪）

执行前先遵循 `chatcut-plugin-basics` 确认目标云端项目，并使用千问简洁对话对齐必要偏好。

## What this skill covers

**Required input**: an existing speech-led source registered or imported into the ChatCut cloud project — single-speaker talking-head (口播), multi-speaker interview (访谈), video podcast, lecture, tutorial, or course. If source footage is missing, check `browse_assets` first and use `asset-import` to upload it into the cloud project; start A-roll editing once transcription is ready. If the user wants to create a fresh presenter from scratch without footage, use `digital-human` or `video-gen` instead.

Independent treatments (pick only what the user wants):

- **A-roll editing**（中文固定称 **语音剪辑** / 含 **去口癖、停顿、重复**）— transcript-based speech cleanup, highlight extraction, restructure, opening hook, or target-script alignment.
- **Motion Graphics overlay**（英文写全称 **Motion Graphics**，中文固定称 **MG 动画**）— reinforce key points, structure, and topic shifts.
- **B-roll**（中英文均保留 **B-roll**，不翻译）— cover jump cuts or visualize referenced objects/scenes.
- **Background music**（中文 **背景音乐**）— set mood and smooth micro-gaps.
- **Captions**（中文 **字幕**）— on-screen text for readability.
- **AI Voice Isolation**（中文 **AI 人声隔离**）— clean spoken voice with `isolate_voice` while leaving picture untouched (only if exposed in the current connection).

> 中文对话中请严格使用括号内产品术语，确保与 ChatCut 界面保持一致。

## What shapes the edit & Order of execution

When the request is vague, clarify only load-bearing choices in one concise chat message:
- **Target**: platform (YouTube / 抖音 / 小红书 / Shorts / ...), desired length, aspect ratio;
- **Treatments**: which optional layers to apply (do not assume all);
- **Pacing / tone**: tight, energetic, formal, casual, or brand tone.

**Dependency order (after alignment)**: speech timing anchors everything downstream. Finalize **A-roll editing** first before committing MG, B-roll, music duration, or captions.

Once the cut structure is final, run `smooth_audio` once as the last audio step to micro-crossfade hard audio cuts and fade exposed edges (re-run if timeline edits happen again after `apply_script`/`clean_script`).

**Confirm after each major stage** unless the user explicitly asked for an end-to-end run: e.g. after A-roll structure is finalized, before MG authoring, after MG placement, and similarly for B-roll, music, and captions. Never bundle multiple checkpoints into one reply.

---

## A-roll editing

Start from the transcript: decide what spoken content the viewer should hear and what should be removed, compressed, or reordered.

Common A-roll tasks: **Cleanup** (fillers, mistakes, retakes, long pauses), **Highlight extraction**, **Restructure**, **Hook / short version**, and **Target-script alignment**. For non-cleanup branches, read [references/other-a-roll-editing-scenarios.md](references/other-a-roll-editing-scenarios.md) completely before planning or editing.

### Shared A-roll principles

- **Decide the task before choosing the tool.**
- **Edit by complete semantic units.** Move/delete/keep complete sentences, ideas, answers, or steps — never cut half a sentence merely for keyword matching.
- **When the task names what to keep, trim to that boundary.** For restoring a specific sentence, matching a target script, or pulling a named highlight, keep only the requested span and drop off-script heads/tails (this applies only when the task explicitly specifies what to keep, never open-ended cleanup).
- **Do not stitch unfinished fragments across retakes.** Preserve any useful unrepeated lead-in/setup that naturally connects to the complete retake, without splicing half-sentences together.
- **Preserve connective tissue** (list markers, contrast words, subjects, verbs) whenever removal would make speech abrupt or ungrammatical.
- **Keep listening flow natural** with breathing room; be conservative when a boundary is uncertain.
- **Confirm complex restructuring or aggressive shortening first.**
- **Explain content, never internal indices.** Never mention `[sN]`, `[cN]`, `[gap]`, word indices, clip IDs, or segment IDs to the user — quote or describe actual spoken content.
- **Never name a screen position for a panel.** Say "the Transcript panel" / 「文字稿面板」, never "left/right/左侧/右侧".

### Cleanup goals & judgment rules

Good cleanup keeps logic coherent, expression clearer, audio natural, and removes obvious mistakes, retakes, meaningless stalls, and fillers without over-cleaning into hard-spliced speech.

#### Meaningless filler words
- **Clearly meaningless hesitation sounds** (safe to remove via `clean_script` for its literal tokens `um`, `uh`, `er`, `ah`, `呃`, `额`; Japanese fillers `えー`/`えーと`/`えっと`/`あー`/`んー` require a Script edit via `read_script` → `apply_script`):
  `um`, `uh`, `er`, `ah`, `呃`, `额`, `えー`, `えーと`, `えっと`, `あー`, `んー`.
- **Context-dependent words** (never strip blindly by word list — keep when carrying sequence, contrast, cause, comparison, emphasis, or natural tone; remove only when pure hesitation):
  `so`, `like`, `然后`, `就是`, `嗯`, `啊`, `那个`, `那`, `对`, `所以`, `但是`, `あの`, `その`, `まあ`, `なんか`, `ちょっと`, `で`, `うーん`, `やっぱり`.
  - Keep: `"It works like a checklist"`, `"The upload failed, so we retried it"`, `"然后我们再看第二点"`, `"あの人が言っていた通りです"`.
  - Remove: `"um, I think..."` (`um`), `"えーと、次のポイントです"` (`えーと`), `"あの、ちょっと待ってください"` (leading `あの`).

#### Retakes & repeated attempts
1. Treat as a retake only when multiple attempts aim at the same intended idea (not intentional emphasis or added info).
2. Define the complete version to keep (including needed lead-in, connector, section marker, subject, or conclusion).
3. Cut only the failed/redundant part; preserve useful earlier setup if the later take omits it.
4. Usually prefer the later complete attempt, unless an earlier one is more complete; remove duplicate structural restarts (`"And secondly, ... and secondly, ..."` → keep one `"And secondly, ..."`), never strip all markers.

#### False starts & unfinished fragments
Remove only dangling, abandoned starts that add no information (e.g., `"this is actually..."` followed by a complete restart). Keep imperfect sentences that still carry necessary meaning, setup, or tone.

#### Pauses & breaths
Default to **compression, not zeroing out**:
- Obvious long pauses > 0.8–1s → compress to ~0.3s;
- Between sentences → keep ~0.3–0.5s;
- Topic shifts / emphasis → keep slightly longer breathing room;
- Normal short breaths inside a sentence → keep;
- Long pauses adjacent to deleted retakes → remove with the retake;
- Explicit user thresholds (e.g., "only compress pauses > 0.8s, keep at least 0.3s") always override defaults.

### Script-based A-roll workflow

- **Preview-before-apply requests**: do NOT call `clean_script` first (it writes immediately). Call `read_script({ showSilence: true })`, stage fixed-filler strikes, semantic edits, and pause edits as `[silence=Xs→Ys]` (Unicode `→`) in the full returned `timelineMd`, then call `apply_script({ timelineMd: editedText, preview: true })`. Remember: striking a filler merges left and right retained silence into one combined gap, so allocate both sides to hit any target cap. Once preview validates and the request already authorizes applying, immediately call `apply_script` without `preview`.
- **Direct-apply requests**:
  1. Call `read_script` and read the inline `timelineMd` and source-library docs returned directly in the tool output.
  2. Call `clean_script` for supported fixed fillers and pauses, then refresh with `read_script`.
  3. Edit the complete `timelineMd` string, preserving `# Timeline`, `script-stamp`, `script-timeline`, `script-track`, and `<!-- script:body -->` markers. Keep unstruck wording intact (strikethrough deletes spoken words, not ASR typos).
  4. Submit the complete edited string via `apply_script({ timelineMd: editedText })`. On stale scope/revision, re-call `read_script` and reapply edits onto the fresh content.
  5. Re-read via `read_script` to verify logic, word boundaries, retained pauses, and pacing, then inspect composed frames as needed.

Note: `[sN]` rows are ASR segments, not semantic units — reconstruct complete sentences across adjacent rows before cutting.

---

## Optional Downstream Layers (Load Only When Requested)

- **MG Overlay**: First load `create-motion-graphics`, then read [references/motion-graphics.md](references/motion-graphics.md) completely before planning, authoring, placing, or reviewing MG on talking-head footage. Complete A-roll editing first.
- **B-roll**: Read [references/b-roll.md](references/b-roll.md) completely before sourcing, choosing cutaway vs PiP, placing, or verifying B-roll.
- **Multicam**: Read [references/multicam.md](references/multicam.md) completely before syncing or switching multiple camera angles of the same take.
- **Track roles & Background Music**: Read [references/audio-and-music.md](references/audio-and-music.md) completely before assigning track roles, enabling auto-ducking, or fitting music.
- **Captions**: Read [references/captions.md](references/captions.md) completely before styling or editing captions.
