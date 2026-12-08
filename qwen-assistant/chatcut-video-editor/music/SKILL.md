---
name: music
skill_type: mcp_interface
description: "在 ChatCut 云端项目中生成原创背景音乐（纯音乐 BGM / 配乐）或带人声原创歌曲（歌词成曲 / 主题曲）。当需求未说明是否带人声时，必须先向用户确认纯音乐还是人声歌曲再生成。TRIGGER: 生成音乐、背景音乐、BGM、配乐、片头音乐、主题曲、写首歌、歌词变歌曲、generate music, BGM, soundtrack, vocal song. SKIP: 旁白配音或音效（转 voice）、剪辑已有音轨或对原曲混音/去人声。"
allowed-tools:
  - submit_music
  - estimate_generation
  - track_progress
  - read_project
  - preview_timeline
  - browse_assets
  - edit_item
  - edit_track
---

# Music（音乐与歌曲生成）

Use `submit_music` to create a new instrumental background-music or vocal-song audio asset. For an explicit sung song, lyrics-to-song request, or vocal MV song, read [references/song.md](references/song.md) for the lyric workflow, then call `submit_music` with `generationType: "song"`. When a request only says music, soundtrack, theme music, or 配乐 and does not specify vocals, ask the user to choose vocals or instrumental first instead of assuming.

The tool submits one generation job and returns a `jobId`. The generated audio asset is available after `track_progress` reports completion.

## Capability Boundary

ChatCut music generation creates a new original music asset; it does not edit, clean up, remix, separate, or adjust existing copyrighted recordings.

The generator also cannot guarantee exact beat, drop, lyric, or timestamp alignment. Generate the music asset first, then use timeline tools for placement, trimming, looping, fades, and ducking. If the user requires precise beat-level sync, explain that this must be handled as a timeline/audio edit rather than guaranteed by the generation model.

## Workflow

1. **Mandatory vocal gate**: Treat the vocal choice as a required gate before asking about style, mood, duration, instruments, or any other creative detail. Words such as music, soundtrack, theme music, 配乐, "for this video", or "for an MV" do not resolve that choice. If the user has not explicitly chosen vocals or instrumental music, reply only with the equivalent binary question in the user's conversation language:
   - Chinese: `要带人声的歌曲，还是纯音乐/无人声配乐？`
   - English: `Would you like a vocal song or instrumental, no-vocals backing music?`
   Do not spend credits or ask other questions in that turn.
2. **Instrumental BGM**: For explicit instrumental, BGM, music-bed, or no-vocals requests, write a concise prompt describing style, energy, instrumentation, mood, tempo, and edit role; confirm scope/credit cost if needed via `estimate_generation`, then call `submit_music` with `generationType: "instrumental"`.
3. **Vocal song**: For explicit singing, lyrics-to-song, or vocal-MV requests, read [references/song.md](references/song.md), resolve lyrics and creative direction there, then call `submit_music` with `generationType: "song"`.
4. Provide a short descriptive `name` when useful.
5. Use `track_progress` if the next edit needs the completed asset.
6. Place, trim, loop, or duck the audio on an independent audio track with `edit_item` / `edit_track` after the asset exists.

## Tool Input Shape

`submit_music` accepts:

- `generationType` — `instrumental` (default) for no-vocals BGM, or `song` for an original vocal song;
- `prompt` — required for instrumental mode and optional music/vocal direction for song mode; maximum 1,024 characters;
- `lyrics` — required for song mode and invalid for instrumental mode; maximum 5,000 characters;
- `gender` — optional `female` or `male` preference for song mode only;
- `name` — optional descriptive asset name.

## Prompt Shape

For instrumental music, combine:

- genre or instrumentation: `"minimal electronic"`, `"warm acoustic guitar"`, `"cinematic piano"`;
- energy: `"upbeat"`, `"calm"`, `"tense"`, `"confident"`;
- role: `"under a product walkthrough"`, `"intro sting"`, `"background bed under speech"`;
- constraints: `"not distracting"`, `"no vocals"`, `"short loop feel"` when needed.

## Rules

- Never route an ordinary BGM request to vocal song generation, even if the prompt is stylistically ambiguous.
- Do not cover speech with loud music; lower volume or duck under narration.
- Do not call the generation path to remix, clean up, separate, or replace an existing copyrighted recording.
- Submit one generation job by default. Do not create several variants in parallel unless the user explicitly asks for that.
- Do not promise exact lyric timing, beat alignment, or automatic MV assembly.
- Keep underlying music vendor names private in user-facing replies; present this as ChatCut music generation.
