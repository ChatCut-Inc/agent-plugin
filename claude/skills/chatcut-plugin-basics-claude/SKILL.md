---
name: chatcut-plugin-basics-claude
description: "Use first for ChatCut video editing, installing ChatCut (安装 ChatCut), and recreating a viral or reference video with the user's own footage (recreate, clone, remake, 复刻爆款, 复刻视频, 做同款) in Claude Code. Defaults to local ChatCut Desktop (`chatcut_desktop` MCP) for all local sessions — cut footage (剪视频、剪辑), add captions or subtitles (加字幕), clean up talking-head recordings (剪口播), add B-roll, music or motion graphics — while honoring user-selected Skills/workflows, existing Web projects, and explicit Web requests."
---

# ChatCut Plugin Basics (Claude Code)

## Choose the ChatCut connection (Desktop-first)

Honor a user-selected Skill/workflow and its declared execution route first. For a supplied Skill ID or copied Skill command, resolve that Skill before choosing a connection; the Desktop defaults below do not replace an explicitly chosen existing Web project.

**Default every local Claude Code session to ChatCut Desktop (`chatcut_desktop`).** This plugin ships a local stdio `chatcut_desktop` MCP bridge instead of forcing hosted Cloud Web OAuth:

1. **Verify live local Desktop tools first:** Check any available `chatcut_desktop` server (either `plugin:chatcut:chatcut_desktop` from this plugin or a user-scope `chatcut_desktop` server registered by Desktop) and call `get_active_project` with `{}`. A successful response with `surface: "desktop"` confirms Desktop is connected and ready, even when `projectId` is `null` — continue the user's editing request directly without reinstalling. If `signedIn: false`, local timeline work still runs; ask the user to sign in inside the ChatCut Desktop window when an account or credit action is needed.
2. **Handle degraded onboarding mode (`chatcut_desktop_status` / `chatcut_setup_guide`):** If `chatcut_desktop` only exposes `chatcut_desktop_status` and `chatcut_setup_guide`, call `chatcut_desktop_status` (`{}`) immediately:
   - `DESKTOP_RECONNECT_REQUIRED`: ChatCut Desktop is already installed and ready — do **not** reinstall. Either use the same-session CLI bridge (`CHATCUT_MCP_CLIENT=claude_code npx --@chatcut:registry=https://registry.npmjs.org -y @chatcut/cli@0.1.5 connect --no-install --json`) or ask the user to reconnect `chatcut_desktop` / start a fresh session so all Desktop editing tools load, preserving the original request and media.
   - `DESKTOP_UPDATING`: Wait 1–2 minutes until Desktop finishes updating and reopens, then retry/reconnect.
   - `DESKTOP_NOT_INSTALLED` or `DESKTOP_NOT_OPENED`: Proceed to the official Desktop installer below.
3. **Never fall back silently to Cloud Web OAuth** on a missing Desktop app, degraded connection, or declined permission. Web projects stay in ChatCut Web and are only used when the user names an existing Web project or explicitly chooses the hosted Web server.

For “install ChatCut” / 安装 ChatCut or when Desktop is not yet installed, confirm that this session can run commands on the intended computer and that it has a graphical desktop, whether local or in the cloud. Supported platforms are macOS 13+, Windows 10+ x64, and Linux x64 with glibc. If the session cannot run commands there or the target is headless, carry the request to an agent on a supported computer. Fetch the complete official guide with `curl -fsSL https://chatcut.io/desktop` (`curl.exe` on Windows) and follow it. The installer requires no Node.js or npm, and on Linux it uses an AppImage without `sudo` or FUSE. Run `curl -fsSL https://chatcut.io/install.sh | CHATCUT_INSTALL_SOURCE=official_plugin sh` on macOS or Linux, or `$env:CHATCUT_INSTALL_SOURCE='official_plugin'; irm https://chatcut.io/install.ps1 | iex` in Windows PowerShell. Preserve OS signature and trust checks; do not add `sudo`. Do not manually remove hosted plugins, credentials or projects. Desktop manages conflicts during connection setup and may disable or replace an older hosted connection; Web projects remain separate.

For recreating a source video (recreate, clone, remake, 复刻视频, 做同款, replace a person or product while retaining the motion), read `video-remake` first. Default generic source-video remakes to local `chatcut_desktop` tools when available (verify `get_active_project`, read `chatcut-viral-video-cloner` / load **Viral Video Cloner** via `manage_skill`, and inspect `submit_video_remake`; a null project is a valid connection); for an existing or explicitly chosen Web project with `submit_video_remake` exposed, run `video-remake` on that hosted connection. Continue with the user's materials and confirm duration/credits before generation. If the user means editing their own footage to match a reference’s cuts, captions or packaging, use the matching editing Skill instead. Do not apply the generative remake route to voice cloning or ordinary edits to an existing Web project.

If Desktop is missing and the user has only requested a remake, explain once that it needs ChatCut Desktop and membership, and offer to install it. On agreement follow the same Desktop guide, retaining all materials and instructions. If a web tool cannot fetch the full guide, use curl. If the guide is unreachable too, run the official installer commands above, preserving OS trust checks. Headless environments without a graphical desktop need a supported computer. Let the user sign in; Desktop connects supported agents automatically. If this conversation cannot see the new tools after install, reconnect `chatcut_desktop` or provide a self-contained continuation prompt for a new conversation, then verify a real `get_active_project` read there. Installation success is not evidence that this conversation has loaded the tools.

The hosted Web sections below apply **only** to existing Web projects or when the user explicitly opts into the hosted Web MCP server. Their hosted-only setup rules do not apply to default Desktop sessions, installations, or remake requests above.


## Purpose

This is the Claude Code edition for the hosted ChatCut plugin (`plugin:chatcut:chatcut`, or `chatcut` when registered directly); in Codex use `chatcut-plugin-basics`. When the conversation uses ChatCut Desktop (`chatcut_desktop*` servers), follow that server's instructions and skip this skill unless the user explicitly chooses the hosted Web plugin.

### MCP setup and authentication

For hosted Web tasks, use the hosted ChatCut MCP connection; missing or unauthenticated hosted tools are not a reason to install Desktop. Resolve tools by their ChatCut names under the registered server's namespace. If they are available and authenticated, continue without reinstalling or starting a new session. Otherwise check `claude mcp get chatcut` and `claude mcp get plugin:chatcut:chatcut` (or `/mcp`) and use an existing registration rather than adding a duplicate:

1. **Not registered:** offer to register it at user scope (do not install or repair a plugin to get it):

```sh
claude mcp add-json --scope user chatcut '{"type":"http","url":"https://api.chatcut.io/api/external-mcp/mcp","oauth_resource":"https://api.chatcut.io/api/external-mcp/mcp","headers":{"x-chatcut-mcp-client":"claude_code","x-chatcut-mcp-surface":"embedded-preview"}}'
```

If an available ChatCut MCP definition names a different URL, OAuth resource or headers, use those. Never retarget an existing registration or store tokens in configuration. Have the user approve the server if prompted, then verify with `claude mcp get chatcut`.

2. **Registered but signed out:** offer to run `claude mcp login` for it in the background inside a pseudo-terminal (use `chatcut` instead of `plugin:chatcut:chatcut` for a direct registration):

```text
# macOS
script -qF /tmp/chatcut-login.log claude mcp login plugin:chatcut:chatcut < /dev/null > /dev/null 2>&1 &

# Linux
script -qfc "claude mcp login plugin:chatcut:chatcut" /tmp/chatcut-login.log > /dev/null 2>&1 &

# Windows PowerShell
Start-Process cmd -ArgumentList '/c','claude mcp login plugin:chatcut:chatcut > %TEMP%\chatcut-login.log 2>&1'
```

Read the log right away (`$env:TEMP\chatcut-login.log` on Windows); if the browser does not open, open the authorization URL from the log for the user. Sign-in succeeded when the log shows `Authenticated with "plugin:chatcut:chatcut"` (or `"chatcut"`); `Connected` alone does not prove it. Never run two logins at once. Without `claude mcp login` (older than 2.1.210), have the user open `/mcp`, pick the ChatCut server and choose **Authenticate**. If sign-in succeeds but tools stay absent, start a new session and check the server's reported connection error.

When something fails, keep the original error and identify the failing step (registration, sign-in or connection), then give one next step; a first sign-in prompt is not a broken install.

### Other ChatCut skills

They use bare ChatCut tool names: call them through the registered server's namespace. Run plugin helper scripts with `node` from PATH (Node 18 or later); do not install Node without asking.

## Before editing: read the ChatCut editing guide

Before your first ChatCut project tool call in a conversation (creating, targeting, reading or editing a project), read the MCP resource `chatcut://editing-guide` from the ChatCut server with `ReadMcpResourceTool` (server `plugin:chatcut:chatcut`, or `chatcut` for a direct registration), and follow it. It holds the editing rules and this host's project, editor and import rules for the connection. Read it once per conversation; if it cannot be read, tell the user which step failed instead of editing without it.
