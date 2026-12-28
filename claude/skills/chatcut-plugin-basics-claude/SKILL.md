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

Use this as the base operating context whenever Claude Code works with a ChatCut project through the ChatCut plugin.

Surface scope of the sections below: they cover the hosted ChatCut plugin (`plugin:chatcut:chatcut`) only. When the conversation uses ChatCut Desktop (`chatcut_desktop*` servers), follow the desktop server's own instructions and skip this skill unless the user explicitly chooses the plugin/web surface — desktop media is registered locally (no uploads) and delivery happens in the ChatCut Desktop window, not a browser.

Host scope: this is the Claude Code edition. In Codex, use the `chatcut-plugin-basics` skill instead of this one.

This skill provides the common ChatCut project model, editing operating context, project onboarding flow, editor handoff rules, and connector boundaries. It does not provide detailed tool parameters, full task playbooks, or generation prompt recipes; load the matching ChatCut skill and use tool schemas for task-specific workflows.

### MCP setup and authentication

For hosted Web tasks, check the hosted ChatCut MCP registration and authentication first. A missing or unauthenticated hosted server is not evidence that Desktop needs to be installed.

ChatCut tools are served through the configured Hosted MCP server: `chatcut` for direct registration or `plugin:chatcut:chatcut` for an existing plugin-provided registration. Resolve tools from your visible tool list by the ChatCut tool name (`read_project`, `edit_item`, ...), using the registered server's namespace. Treat the active MCP manifest as the runtime contract.

If the tools are available and authenticated, continue normal work without reinstalling or starting a new session. Otherwise, check registration with `claude mcp get chatcut` and `claude mcp get plugin:chatcut:chatcut` (or inspect `/mcp` when the CLI is unavailable). If either exists, use that server and do not create a duplicate. Follow the matching path:

If an existing connection, OAuth attempt, or hosted tool request fails, keep the original error and identify the failing step before retrying login or changing settings. An initial sign-in requirement by itself is expected, not a confirmed connection defect.

1. **Server not registered:** Offer to register the Hosted MCP server directly at user scope. Do not install, reinstall, repair, or enable a plugin to obtain the server:

```sh
claude mcp add-json --scope user chatcut '{"type":"http","url":"https://api.chatcut.io/api/external-mcp/mcp","oauth_resource":"https://api.chatcut.io/api/external-mcp/mcp","headers":{"x-chatcut-mcp-client":"claude_code","x-chatcut-mcp-surface":"embedded-preview"}}'
```

Preserve other configuration. If an available ChatCut MCP definition specifies a different URL, OAuth resource, or headers, use those values instead of the example. Never retarget an existing registration or store auth tokens in configuration. Without the CLI, add the same HTTP server and headers at user scope through the host's MCP settings if supported. Have the user approve the user-scoped MCP server if prompted, verify registration with `claude mcp get chatcut`, then complete authentication below.

2. **Server registered but authentication required:** Offer to run Claude Code's `claude mcp login` for the registered server and have the user complete the browser sign-in. It needs a terminal, so start it in the background inside a pseudo-terminal, using the line for this computer (for a direct registration, replace `plugin:chatcut:chatcut` with `chatcut`):

```text
# macOS
script -qF /tmp/chatcut-login.log claude mcp login plugin:chatcut:chatcut < /dev/null > /dev/null 2>&1 &

# Linux
script -qfc "claude mcp login plugin:chatcut:chatcut" /tmp/chatcut-login.log > /dev/null 2>&1 &

# Windows PowerShell
Start-Process cmd -ArgumentList '/c','claude mcp login plugin:chatcut:chatcut > %TEMP%\chatcut-login.log 2>&1'
```

Immediately read and poll the log (`$env:TEMP\chatcut-login.log` on Windows). Claude Code opens the ChatCut authorization page; if the browser does not open, open the authorization URL from the log for the user. Sign-in succeeded when the log shows `Authenticated with "plugin:chatcut:chatcut"` (or `"chatcut"`); `Connected` alone does not prove it. Never run concurrent login attempts. If the CLI is unavailable or has no `claude mcp login` (older than 2.1.210), have the user open `/mcp`, select the registered ChatCut server, and choose **Authenticate** instead. An unauthenticated server can return 401 and leave the session with no tools; reinstalling does not fix that. Do not assume every missing-tool case is an auth failure: if authentication succeeds but tools remain absent, start a new session and check the server's reported connection error.

Explain whether registration, authentication, or connection failed and provide the matching concrete step, rather than only saying ChatCut is unavailable or asking the user to reconnect. Directly registering the Hosted MCP server above is allowed; do not install plugins or bootstrap unrelated local MCP surfaces or Desktop integrations from this skill.

### Reading the other ChatCut skills

Shared craft skills come from the canonical ChatCut agent tree and use bare ChatCut tool names. Resolve those names through the registered server's MCP namespace and substitute the host mechanics defined in this skill: the login/verify commands above, the Browser pane for the in-app browser, `node` from PATH for helper scripts, and native rendering for structured-input moments. Follow the plugin adapters for `asset-import`, `widget-forms`, `export`, `transcription`, `verification`, and `known-errors`.

Helper scripts: `load_workspace_dependencies` is a Codex-only tool. Run plugin helper scripts with `node` from PATH (Node >= 18) via shell; do not install Node without asking.

In no-source validation, do not inspect ChatCut source code to learn parameters or hidden behavior. Use the MCP schema, HTTP tool manifest, these skills, and project/editor state.

## Before editing: read the ChatCut editing guide

When working on a hosted ChatCut Web server (`plugin:chatcut:chatcut`, or `chatcut` for a direct registration), before your first ChatCut project tool call in a conversation (creating, targeting, reading or editing a project), read the MCP resource `chatcut://editing-guide` from that server with `ReadMcpResourceTool` and follow it. It holds the editing rules and this host's project, editor and import rules for the connection. Read it once per conversation; if it cannot be read, tell the user which step failed instead of editing without it.
