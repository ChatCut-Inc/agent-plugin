---
name: chatcut-plugin-basics
description: "Use for installing ChatCut (安装 ChatCut), recreating a viral or reference video with the user's own footage (recreate, clone, remake, 复刻爆款, 复刻视频, 做同款), and MANDATORY before hosted ChatCut video editing in Antigravity. Also use whenever video editing should stay editable in ChatCut, even if the user does not mention ChatCut: edit or cut a video (剪视频、剪辑), add captions or subtitles (加字幕), clean up a talking-head recording (剪口播), or add B-roll, music or motion graphics. Default new installations and generic source-video remakes to Desktop; honor user-selected Skills/workflows, existing Web projects and explicit Web requests. Covers choosing, installing and connecting ChatCut."
---

# ChatCut Plugin Basics

## Choose the ChatCut connection

Honor a Skill or workflow the user selected, and its declared route, first; resolve a supplied Skill ID or copied Skill command before choosing a connection. An existing Web project or an explicit Web request uses the hosted plugin below. When the conversation drives ChatCut Desktop (`chatcut_desktop*` servers), follow that server's own instructions instead of this Skill's hosted sections.

For “install ChatCut” / 安装 ChatCut, or whenever offering the optional ChatCut Desktop app, explain what will be downloaded (about 500 MB) and obtain the user's explicit permission before downloading or running the installer. Never install binaries or edit local host configs silently. First confirm that commands run on the intended macOS 13+, Windows 10+ x64, or Linux x64 (glibc) computer with a graphical desktop; headless or remote environments (including Antigravity Remote Agents) cannot install Desktop there, so stay on the hosted ChatCut MCP connection or carry the Desktop install request to a local agent. After user permission, you may check current release notes and OS requirements at `https://chatcut.io/desktop` (without overriding local Antigravity customizations) and run the official signed installer (no Node.js/npm prerequisite) with this plugin's install source: `curl -fsSL https://chatcut.io/install.sh | CHATCUT_INSTALL_SOURCE=antigravity_marketplace sh` on macOS/Linux, or `$env:CHATCUT_INSTALL_SOURCE='antigravity_marketplace'; irm https://chatcut.io/install.ps1 | iex` in Windows PowerShell. In Antigravity, Desktop registers its own isolated `chatcut-desktop-mcp` plugin and leaves this hosted plugin, credentials, and existing Web projects intact; do not manually remove them.

For recreating a source video (recreate, clone, remake, 复刻视频, 做同款, replace a person or product while retaining the motion), read `video-remake` first. Use local `chatcut_desktop` tools when already connected (verify `get_active_project`, read `chatcut-viral-video-cloner` / load **Viral Video Cloner** via `manage_skill`, and inspect `submit_video_remake`; a null project is a valid connection); for an existing or explicitly chosen Web project — or when running on a hosted/remote connection where `submit_video_remake` is exposed — run `video-remake` on that hosted connection. Continue with the user's materials and confirm duration/credits before generation. If the user means editing their own footage to match a reference's cuts, captions or packaging, use the matching editing Skill instead. Do not apply the generative remake route to voice cloning or ordinary edits to an existing Web project.

If Desktop is missing and the requested remake route requires it, explain once that it needs ChatCut Desktop and membership, disclose the download (~500 MB), and wait for the user's explicit agreement before installing. On agreement, run the official installer steps above, preserving OS trust checks. Headless/remote environments need a supported local computer. Let the user sign in, then verify or finish the Antigravity Desktop registration below. If this conversation cannot see the new tools, provide a self-contained continuation prompt for a new conversation, then verify a real tool read there. Installation success is not evidence that this conversation has loaded the tools.

### Verifying or registering ChatCut Desktop in Antigravity

Recent ChatCut Desktop releases automatically register `chatcut_desktop` via an isolated local plugin (`~/.gemini/config/plugins/chatcut-desktop-mcp`) and sync Desktop Skills into `~/.gemini/config/skills`.

1. After Desktop is installed and has finished its first launch, run `agy plugin list --json` and check whether `chatcut-desktop-mcp` is already present and enabled with `chatcut_desktop`. If so, keep it and skip manual edits to `~/.gemini/config/mcp_config.json` to avoid a duplicate server.
2. Only if `chatcut-desktop-mcp` is absent (for example, an older Desktop release), ask for the user's explicit agreement before editing `~/.gemini/config/mcp_config.json`. Back up an existing file first, then merge a stdio server named `chatcut_desktop`, preserving every unrelated entry and top-level setting. If absent, create the file with `{"mcpServers":{}}` before merging. If JSON is invalid, stop and report it instead of overwriting it. If `chatcut_desktop` already exists, inspect and reuse it when correct; agree on any replacement before changing it.
3. Register only if Desktop's launcher file exists: macOS `~/Library/Application Support/ChatCut/chatcut-mcp`, Linux `${XDG_CONFIG_HOME:-$HOME/.config}/ChatCut/chatcut-mcp`, or Windows `%APPDATA%\ChatCut\chatcut-mcp.cmd` (expand to the actual user's absolute path). If absent, Desktop has not finished first launch: ask the user to open Desktop and sign in, then retry the file check. Never create or edit the launcher.
4. Merge this entry using the real expanded launcher path for `command` (no shell variable or literal tilde):

   ```json
   {"mcpServers":{"chatcut_desktop":{"command":"<expanded absolute Desktop launcher path>","env":{"CHATCUT_MCP_CLIENT":"antigravity"}}}}
   ```

5. Refresh MCP servers using CLI `/mcp` reload, or App Settings → Customizations → Installed MCP Servers → refresh. Verify the loaded Desktop connection with a real `get_active_project` or `list_projects` read. A null active project or empty list is valid; a file edit or installation success is not a tool-read success.
6. Do not automate the Desktop UI. Let the user complete sign-in. Report installation, launcher availability, registration, tool discovery, and successful read separately. If tools cannot load in this conversation, provide a self-contained continuation prompt containing the original task, materials, current connection status and next real read, then verify the read there.

## Connect the hosted plugin

For hosted Web work, use this plugin's `chatcut` server; missing or signed-out hosted tools are not a reason to install Desktop. Its tools are namespaced `chatcut_chatcut` (plugin `chatcut` + server `chatcut`); find the actual names in the active MCP manifest. Never register a duplicate hosted server by hand, retarget the plugin server, or write tokens to configuration.

If the tools are available and signed in, continue without reinstalling. Otherwise check App Settings → Customizations → Installed MCP Servers or CLI `/mcp`, and installed plugins with `agy plugin list`:

1. **Plugin/server missing:** install it per the package README when the user authorizes it.
2. **Sign-in required:** Agent settings (**Cmd+,** / **Ctrl+,**) → Customizations → **Authenticate** next to the ChatCut server → finish ChatCut sign-in in the browser → paste the code back → **Submit**. In the CLI, `/plugin` → Installed → chatcut → **Sign in**. Tokens refresh automatically. Tell the user to return to this same chat: use Continue if offered, or send "Authorization is complete. Please continue my task." A signed-out server can return 401 and leave the session with no tools; reinstalling does not fix that. Missing tools alone do not prove a sign-in failure.

After sign-in, recheck this chat's tool discovery (including tool search) and call `list_projects` with `{}` once. A successful read, even an empty list, means this chat works: continue the original task here. If tools are still absent, use one supported refresh or reconnect action and recheck; otherwise report that this chat has not loaded usable tools, with one concrete next step. If the host reports startup in progress, wait at most ten seconds once.

When a connection, sign-in or tool request fails, keep the original error and identify the failing step before retrying sign-in or changing settings. A first sign-in prompt is expected, a cancelled sign-in is incomplete authorization, and a reconnect does not by itself need another login. Keep the connector's sign-in separate from the editor page's browser sign-in and from Desktop's own login. Tell the user which step completed, which is unverified, and the one next action.

## Before editing: read the ChatCut editing guide

Before your first ChatCut project tool call in a conversation (creating, targeting, reading or editing a project), read the MCP resource `chatcut://editing-guide` from the ChatCut server with your host's MCP resource reader, and follow it. It holds the editing rules and this host's project, editor and import rules for the connection. Read it once per conversation; if it cannot be read, tell the user which step failed instead of editing without it.
