---
name: chatcut-plugin-basics
description: "Use for installing ChatCut (安装 ChatCut), recreating a viral or reference video with the user's own footage (recreate, clone, remake, 复刻爆款, 复刻视频, 做同款), and MANDATORY before hosted ChatCut video editing in Antigravity. Also use whenever video editing should stay editable in ChatCut, even if the user does not mention ChatCut: edit or cut a video (剪视频、剪辑), add captions or subtitles (加字幕), clean up a talking-head recording (剪口播), or add B-roll, music or motion graphics. Default new installations and generic source-video remakes to Desktop; honor user-selected Skills/workflows, existing Web projects and explicit Web requests. Covers hosted connection setup and editing tools."
---

# ChatCut Plugin Basics

## Choose the ChatCut connection

Honor a user-selected Skill/workflow and its declared execution route first. For a supplied Skill ID or copied Skill command, resolve that Skill before choosing a connection; the Desktop defaults below do not replace the selected workflow or an explicitly chosen Web project.

For “install ChatCut” / 安装 ChatCut, default to Desktop: fetch the complete official guide with `curl -fsSL https://chatcut.io/desktop` (`curl.exe` on Windows) and follow it. It uses the official macOS/Windows installer, with no Node.js/npm prerequisite; run it with this plugin's install source: `curl -fsSL https://chatcut.io/install.sh | CHATCUT_INSTALL_SOURCE=antigravity_marketplace sh` on macOS, or `$env:CHATCUT_INSTALL_SOURCE='antigravity_marketplace'; irm https://chatcut.io/install.ps1 | iex` in Windows PowerShell. Do not manually remove hosted plugins, credentials or projects. Desktop manages conflicts during connection setup and may disable or replace this agent’s hosted connection; Web projects remain separate. First confirm that commands run on the intended macOS or Windows computer with a graphical desktop. Linux and remote agents without access to that computer cannot install Desktop there; carry the request to a local agent on the supported computer.

For recreating a source video (recreate, clone, remake, 复刻视频, 做同款, replace a person or product while retaining the motion), read `video-remake` first. Default generic source-video remakes to local `chatcut_desktop` tools when available (verify `get_active_project`, read `chatcut-viral-video-cloner` / load **Viral Video Cloner** via `manage_skill`, and inspect `submit_video_remake`; a null project is a valid connection); for an existing or explicitly chosen Web project with `submit_video_remake` exposed, run `video-remake` on that hosted connection. Continue with the user's materials and confirm duration/credits before generation. If the user means editing their own footage to match a reference’s cuts, captions or packaging, use the matching editing Skill instead. Do not apply the generative remake route to voice cloning or ordinary edits to an existing Web project.

If Desktop is missing and the user has only requested a remake, explain once that it needs ChatCut Desktop and membership, and offer to install it. On agreement follow the same Desktop guide, retaining all materials and instructions. If a web tool cannot fetch the full guide, use curl. If the guide is unreachable too, run the official installer commands above, preserving OS trust checks. Linux/headless environments need a supported computer. Let the user sign in, then follow the Antigravity-specific connection step below. Desktop does not yet register Antigravity automatically. If this conversation cannot see the new tools, provide a self-contained continuation prompt for a new conversation, then verify a real tool read there. Installation success is not evidence that this conversation has loaded the tools.

### Antigravity-specific until Desktop registers Antigravity itself

ChatCut Desktop currently auto-registers `chatcut_desktop` only for Codex CLI, Claude Code and Hermes Agent; Antigravity needs this connection step after Desktop is installed and running:

1. With the user's agreement, read Antigravity's global MCP config `~/.gemini/config/mcp_config.json`. Back up an existing file before changing it, then merge a stdio server named `chatcut_desktop`, preserving every unrelated entry and top-level setting. If absent, create the file with `{"mcpServers":{}}` before merging. If JSON is invalid, stop and report it instead of overwriting it. If `chatcut_desktop` already exists, inspect and reuse it when correct; agree on any replacement before changing it.
2. Register only if Desktop's launcher file exists: macOS `~/Library/Application Support/ChatCut/chatcut-mcp` (expand `~` to the actual user's absolute path); Windows `%APPDATA%\ChatCut\chatcut-mcp.cmd` (expand `%APPDATA%` to the actual absolute path). If absent, Desktop has not finished first launch: ask the user to open Desktop and sign in, then retry the file check. Never create or edit the launcher.
3. Merge this entry using the real expanded launcher path for `command` (no shell variable or literal tilde):

   ```json
   {"mcpServers":{"chatcut_desktop":{"command":"<expanded absolute Desktop launcher path>","env":{"CHATCUT_MCP_CLIENT":"antigravity"}}}}
   ```

4. Refresh MCP servers using CLI `/mcp` reload, or App Settings → Customizations → Installed MCP Servers → refresh. Verify the loaded Desktop connection with a real `get_active_project` or `list_projects` read. A null active project or empty list is valid; a file edit or installation success is not a tool-read success.
5. Do not automate the Desktop UI. Let the user complete sign-in. Report installation, launcher availability, registration, tool discovery, and successful read separately. If tools cannot load in this conversation, provide a self-contained continuation prompt containing the original task, materials, current connection status and next real read, then verify in the new conversation.

The rest of this Skill applies to existing Web projects or when the user explicitly chooses the hosted Web plugin. Its hosted-only setup rules do not apply to Desktop installation or remake requests above.


## Purpose

Host scope: this skill is written for Antigravity.

Surface scope of the sections below: they cover the hosted ChatCut plugin (`chatcut` MCP server) only. When the conversation uses ChatCut Desktop (`chatcut_desktop*` servers), follow the desktop server's own instructions and skip this skill unless the user explicitly chooses the plugin/web surface — desktop media is registered locally (no uploads) and delivery happens in the ChatCut Desktop window, not a browser.

Use this as the base operating context whenever Antigravity works with a ChatCut project through the ChatCut plugin.

This skill covers choosing and connecting ChatCut. The editing rules, project onboarding, editor handoff and connector boundaries come from the ChatCut editing guide (last section). Neither provides detailed tool parameters, full task playbooks, or generation prompt recipes; load the matching ChatCut skill and use tool schemas for task-specific workflows.

### MCP setup and authentication

For hosted Web tasks, check the hosted `chatcut` MCP registration and authentication first and use that connection. Missing or unauthenticated hosted tools are not a reason to install Desktop.

The hosted server comes from this plugin. Its tools are namespaced as `chatcut_chatcut` (plugin `chatcut` + server `chatcut`); discover the actual tool names in the active MCP manifest and treat it as the runtime contract. Never register a duplicate hosted server manually or retarget the plugin server.

If the tools are available and authenticated, continue normal work without reinstalling or starting a new session. Otherwise, check App Settings → Customizations → Installed MCP Servers or CLI `/mcp`; inspect installed plugins with `agy plugin list`. If it exists, use that server and do not create a duplicate. Follow the matching MCP path:

If an existing connection, OAuth attempt, or hosted tool request fails, keep the original error and identify the failing step before retrying login or changing settings. An initial sign-in requirement by itself is expected, not a confirmed connection defect. Use the current session, App Settings → Customizations → Installed MCP Servers or CLI `/mcp` for observed status; do not read another host's databases or require permission changes.

1. **Plugin/server missing:** Check `agy plugin list` and the installed MCP server status. Use the plugin installation instructions in the package README when installation is needed and authorized. Never register a duplicate hosted server by hand, retarget the plugin server, or write tokens to configuration. Keep this plugin's `embedded-preview` surface.
2. **Authentication required:** Open Agent settings (**Cmd+,** / **Ctrl+,**) → Customizations → **Authenticate** next to the ChatCut server → finish ChatCut sign-in in the browser → paste the code back → **Submit**. In the CLI, use `/plugin` → Installed → chatcut → **Sign in**. Tokens refresh automatically. Before handing off, tell the user to return to this same chat: use Continue if offered, or send “Authorization is complete. Please continue my task.” Do not promise automatic return. An unauthenticated server can return 401 and leave the session with no tools; reinstalling does not fix that. Missing tools alone do not establish an authentication failure.

After authorization, recheck this chat's current tool discovery, including tool search when available, and call `list_projects` with `{}` once if callable. A successful read, including an empty list, confirms this chat is usable now: continue the original task here without asking the user to start over. A callback page or CLI login success alone does not verify this chat. If tools remain absent, use one supported refresh/reconnect action for the existing connection if available, then recheck here. Otherwise preserve the original error and report that this chat has not loaded usable tools, with one concrete next action supported by this host. Do not substitute a separate app-server or a new chat for original-chat continuation, or repeat OAuth based only on an earlier empty manifest.

Keep connection feedback specific: state the completed step, the unverified step, and a single next action. If the host explicitly reports startup in progress, wait at most ten seconds once before fresh discovery; do not keep polling. A cancelled sign-in is incomplete authorization, not a broken installation. Preserve the original message and cause of a real error, including an expired authorization, and identify the failing step. A reconnect does not by itself require another login.

Keep MCP, browser sign-in, and ChatCut Desktop's own login callback separate. Check browser authentication only when the task needs the editor; otherwise leave its state unverified. A browser login page alone does not invalidate a working MCP read.

Explain whether registration, authentication, or connection failed and provide the matching concrete step, rather than only saying ChatCut is unavailable or asking the user to reconnect. Use the existing plugin-provided hosted connection; never add a duplicate hosted server. The separate Desktop route above applies only when chosen by the task.

In no-source validation, do not inspect ChatCut source code to learn parameters or hidden behavior. Use the MCP schema, HTTP tool manifest, these skills, and project/editor state.

## Before editing: read the ChatCut editing guide

Before your first ChatCut project tool call in a conversation (creating, targeting, reading or editing a project), read the MCP resource `chatcut://editing-guide` from the ChatCut server with your host's MCP resource reader, and follow it. It holds the editing rules and this host's project, editor and import rules for the connection. Read it once per conversation; if it cannot be read, tell the user which step failed instead of editing without it.
