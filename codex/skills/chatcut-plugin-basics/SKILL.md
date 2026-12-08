---
name: chatcut-plugin-basics
description: "Use for installing ChatCut (安装 ChatCut), recreating a viral or reference video with the user's own footage (recreate, clone, remake, 复刻爆款, 复刻视频, 做同款), and MANDATORY before hosted ChatCut video editing in Codex. Also use whenever video editing should stay editable in ChatCut, even if the user does not mention ChatCut: edit or cut a video (剪视频、剪辑), add captions or subtitles (加字幕), clean up a talking-head recording (剪口播), or add B-roll, music or motion graphics. Default new installations and generic source-video remakes to Desktop; honor user-selected Skills/workflows, existing Web projects and explicit Web requests. Covers hosted connection diagnostics and editing tools."
---

# ChatCut Plugin Basics

## Choose the ChatCut connection

Honor a user-selected Skill/workflow and its declared execution route first. For a supplied Skill ID or copied Skill command, resolve that Skill before choosing a connection; the Desktop defaults below do not replace the selected workflow or an explicitly chosen Web project.

For “install ChatCut” / 安装 ChatCut, default to Desktop. Confirm that this session can run commands on the intended computer and that it has a graphical desktop, whether local or in the cloud. Supported platforms are macOS 13+, Windows 10+ x64, and Linux x64 with glibc. If the session cannot run commands there or the target is headless, carry the request to an agent on a supported computer.

Fetch the complete official guide with `curl -fsSL https://chatcut.io/desktop` (`curl.exe` on Windows) and follow it. The installer requires no Node.js or npm, and on Linux it uses an AppImage without `sudo` or FUSE. Run `curl -fsSL https://chatcut.io/install.sh | CHATCUT_INSTALL_SOURCE=official_plugin sh` on macOS or Linux, or `$env:CHATCUT_INSTALL_SOURCE='official_plugin'; irm https://chatcut.io/install.ps1 | iex` in Windows PowerShell. Do not manually remove hosted plugins, credentials or projects. Desktop manages conflicts during connection setup and may disable or replace this agent’s hosted connection. Web projects remain separate.

For recreating a source video (recreate, clone, remake, 复刻视频, 做同款, replace a person or product while retaining the motion), read `video-remake` first. Default generic source-video remakes to local `chatcut_desktop` tools when available (verify `get_active_project`, read `chatcut-viral-video-cloner` / load **Viral Video Cloner** via `manage_skill`, and inspect `submit_video_remake`; a null project is a valid connection); for an existing or explicitly chosen Web project with `submit_video_remake` exposed, run `video-remake` on that hosted connection. Continue with the user's materials and confirm duration/credits before generation. If the user means editing their own footage to match a reference’s cuts, captions or packaging, use the matching editing Skill instead. Do not apply the generative remake route to voice cloning or ordinary edits to an existing Web project.

If Desktop is missing and the user has only requested a remake, explain once that it needs ChatCut Desktop and membership, and offer to install it. On agreement follow the same Desktop guide, retaining all materials and instructions. If a web tool cannot fetch the full guide, use curl. If the guide is unreachable too, run the official installer commands above, preserving OS trust checks. Headless environments without a graphical desktop need a supported computer. Let the user sign in; Desktop connects supported agents automatically. If this conversation cannot see the new tools, provide a self-contained continuation prompt for a new conversation, then verify a real tool read there. Installation success is not evidence that this conversation has loaded the tools.

The rest of this Skill applies to existing Web projects or when the user explicitly chooses the hosted Web plugin. Its hosted-only setup rules do not apply to Desktop installation or remake requests above.


## Purpose

This is the Codex edition for the hosted ChatCut plugin (`chatcut` MCP server); in Claude Code use `chatcut-plugin-basics-claude`. When the conversation uses ChatCut Desktop (`chatcut_desktop*` servers), follow that server's instructions and skip this skill unless the user explicitly chooses the hosted Web plugin.

### MCP setup and authentication

For hosted Web tasks, use the hosted `chatcut` MCP connection; missing or unauthenticated hosted tools are not a reason to install Desktop. Call tools as `mcp__chatcut__*`. If they are available and authenticated, continue without reinstalling or starting a new session. Otherwise check the registration with `codex mcp get chatcut` (or Codex's MCP settings) and use an existing one rather than adding a duplicate:

1. **Not registered:** offer to register it directly (do not install or repair a plugin to get it):

```sh
codex mcp add chatcut --url https://api.chatcut.io/api/external-mcp/mcp --oauth-resource https://api.chatcut.io/api/external-mcp/mcp
```

Then set `http_headers = { "x-chatcut-mcp-surface" = "codex" }` in the `mcp_servers.chatcut` table of Codex's `config.toml` (the command has no header flag). If an available ChatCut `.mcp.json` names a different URL, OAuth resource or headers, use those. Never retarget an existing registration or store tokens in configuration.

2. **Registered but signed out:** offer to run `codex mcp login chatcut` (or re-authorize in Codex's connector settings), and tell the user to come back to this same chat afterwards: Continue if the host offers it, otherwise send "Authorization is complete. Please continue my task." Afterwards, recheck tool discovery here and call `list_projects` with `{}` once; a successful read, even an empty list, means this chat works, so continue the task. If tools are still absent, use one refresh/reconnect action and recheck; otherwise report that this chat has no usable tools, with one next step.

When something fails, keep the original error and identify the failing step (registration, sign-in or connection), then give one next step; a first sign-in prompt or a cancelled sign-in is not a broken install. MCP sign-in, browser sign-in and ChatCut Desktop's login are separate: check the browser only when the task needs the editor.

## Before editing: read the ChatCut editing guide

Before your first ChatCut project tool call in a conversation (creating, targeting, reading or editing a project), read the MCP resource `chatcut://editing-guide` from the ChatCut server with Codex's MCP resource reader (`read_mcp_resource`, server `chatcut`), and follow it. It holds the editing rules and this host's project, editor and import rules for the connection. Read it once per conversation; if it cannot be read, tell the user which step failed instead of editing without it.
