---
name: chatcut-desktop
description: "Edit videos with local ChatCut Desktop MCP in DeepSeek Harness (DSH): cut talking-head videos, remove pauses and filler words, add animated captions, create editable motion graphics, recreate viral videos with your own footage (video remake / 复刻爆款), generate AI video, images, voiceovers and music, and export MP4 or NLE XML timelines. Also handles ChatCut Desktop installation and connection check."
---

# ChatCut Desktop for DeepSeek Harness (DSH)

This plugin connects DeepSeek Harness directly to your local **ChatCut Desktop** app via the `chatcut_desktop` stdio MCP server (`mcp__chatcut_desktop__*` tools). Every cut, caption, overlay, and generated asset lives on a real, editable multitrack timeline on your own computer (zero raw-footage uploads).

## 1. Verify the local Desktop connection first

1. **Connected mode (`mcp__chatcut_desktop__get_active_project` is available):**
   - Call `mcp__chatcut_desktop__get_active_project` with `{}`.
   - A result with `surface: "desktop"` confirms Desktop is connected and ready, even when `projectId` is `null` (do not reinstall).
   - If `signedIn: false`, local timeline work still runs; ask the user to sign in inside the ChatCut Desktop window when an account or credit action is needed.
   - Use the live tool schemas exposed by `mcp__chatcut_desktop__*` directly (for example `list_projects`, `create_project`, `read_project`, `push_asset`, `edit_item`, `edit_captions`, `submit_video_remake`, `submit_export`).

2. **Degraded onboarding mode (only `mcp__chatcut_desktop__chatcut_desktop_status` / `chatcut_setup_guide` are exposed):**
   - Call `mcp__chatcut_desktop__chatcut_desktop_status` with `{}` right away:
     - `DESKTOP_RECONNECT_REQUIRED`: ChatCut Desktop is already installed and ready — do **not** reinstall. Ask the user to reload/restart the DSH profile (or reconnect the `chatcut-desktop-mcp` plugin row) so all Desktop editing tools load, and preserve their original video request.
     - `DESKTOP_UPDATING`: Desktop is applying an update. Wait 1–2 minutes until it reopens, then reload/reconnect.
     - `DESKTOP_NOT_INSTALLED` or `DESKTOP_NOT_OPENED`: Explain in one sentence that ChatCut Desktop is needed for local editable video editing, and offer the official zero-dependency installer (no `sudo`, preserves OS signature checks; supported on macOS 13+, Windows 10+ x64, and Linux x64 glibc):
       - macOS / Linux (x64):
         ```sh
         curl -fsSL https://chatcut.io/install.sh | CHATCUT_INSTALL_SOURCE=dsh sh
         ```
       - Windows 10+ (x64, PowerShell):
         ```powershell
         $env:CHATCUT_INSTALL_SOURCE='dsh'; irm https://chatcut.io/install.ps1 | iex
         ```
       Full official guide: `https://chatcut.io/desktop`. Once ChatCut Desktop opens and the user signs in, reload DSH so `mcp__chatcut_desktop__*` switches from degraded mode to the full local Desktop toolset.
     - `UNSUPPORTED_PLATFORM`: Report honestly that ChatCut Desktop requires macOS 13+, Windows 10+ x64, or Linux x64 (glibc). Never fabricate project IDs, asset IDs, or fake edits with local FFmpeg.

Never fall back silently to hosted Cloud Web OAuth when Desktop is missing or disconnected.

## 2. Standard local editing workflow

1. **Project & canvas:** Call `get_active_project` first; use `create_project` for a fresh job or `list_projects` when targeting an existing local project. Confirm canvas aspect ratio (`9:16` for vertical shorts, `16:9` for landscape, or match primary footage) with `manage_timelines` before placing visuals.
2. **Zero-upload local media import:** Pass readable local absolute paths to `push_asset` directly. Do not pre-flatten or re-encode user footage with local FFmpeg.
3. **Structure before polish:** For talking-head footage, wait for transcription (`track_progress`), clean up pauses/fillers/retakes via script tools (`read_script` / `apply_script` / `clean_script`), then add captions, B-roll, motion graphics, transitions, and music.
4. **Viral video remake (复刻爆款 / 做同款):** When recreating a reference video's motion and cuts with the user's people/products, inspect cuts (`detect_scene_cuts`) and people (`detect_people`), quote credits via `estimate_generation`, get explicit user approval, and use `submit_video_remake` rather than raw `submit_video`.
5. **Paid generation confirmation:** Before any credit-consuming `submit_*` generation call (`submit_video`, `submit_video_remake`, `submit_image`, `submit_voice`, `submit_music`, `submit_sound`, `submit_video_translation`), explain scope/quantity/estimated credits (`estimate_generation`) and get explicit user confirmation. Writing editable Motion Graphics from code consumes zero credits.
6. **Verify and deliver:** Re-read project state (`read_project`) and wait for async jobs (`track_progress`) before reporting completion. Deliver an editable ChatCut Desktop timeline by default; only call `submit_export` when the user explicitly asks to export/render a final video, audio, subtitle, or Premiere/DaVinci XML file.
