---
name: chatcut-plugin-basics
description: "Use for installing ChatCut (安装 ChatCut), recreating a viral or reference video with the user's own footage (recreate, clone, remake, 复刻爆款, 复刻视频, 做同款), and MANDATORY before hosted ChatCut video editing in Antigravity. Also use whenever video editing should stay editable in ChatCut, even if the user does not mention ChatCut: edit or cut a video (剪视频、剪辑), add captions or subtitles (加字幕), clean up a talking-head recording (剪口播), or add B-roll, music or motion graphics. Default new installations and generic source-video remakes to Desktop; honor user-selected Skills/workflows, existing Web projects and explicit Web requests. Covers choosing, installing and connecting ChatCut."
---

# ChatCut Plugin Basics

## Choose the ChatCut connection

Honor a Skill or workflow the user selected, and its declared route, first; resolve a supplied Skill ID or copied Skill command before choosing a connection. An existing Web project or an explicit Web request uses the hosted plugin below. When the conversation drives ChatCut Desktop (`chatcut_desktop*` servers), follow that server's own instructions instead of this Skill's hosted sections.

**Install ChatCut (安装 ChatCut):** default to Desktop. Fetch the complete official guide with `curl -fsSL https://chatcut.io/desktop` (`curl.exe` on Windows) and follow it; no Node.js/npm is needed. Run the installer with this plugin's install source: `curl -fsSL https://chatcut.io/install.sh | CHATCUT_INSTALL_SOURCE=antigravity_marketplace sh` on macOS, or `$env:CHATCUT_INSTALL_SOURCE='antigravity_marketplace'; irm https://chatcut.io/install.ps1 | iex` in Windows PowerShell; if the guide is unreachable, run these directly, keeping OS trust checks. First confirm the commands run on the intended macOS or Windows computer with a graphical desktop: Linux and remote agents without access to that computer cannot install it there. Do not remove hosted plugins, credentials or projects; Desktop handles conflicts with this hosted connection, and Web projects stay separate. Let the user sign in to Desktop, then connect it below.

**Recreate a source video (recreate, clone, remake, 复刻视频, 做同款, replace a person or product while keeping the motion):** read `video-remake` first. Default to local `chatcut_desktop` tools when available: check `get_active_project` (a null project is a valid connection), load **Viral Video Cloner** (`chatcut-viral-video-cloner`) with `manage_skill`, and inspect `submit_video_remake`. For an existing or explicitly chosen Web project that exposes `submit_video_remake`, run `video-remake` on the hosted connection. If Desktop is missing, say once that remakes need ChatCut Desktop and membership and offer to install it, keeping the user's materials and instructions. Editing the user's own footage to match a reference's cuts, captions or packaging, and voice cloning, are not remakes.

### Connect Desktop to Antigravity

Desktop registers `chatcut_desktop` itself only for Codex CLI, Claude Code and Hermes Agent. For Antigravity, after Desktop is installed and running:

1. With the user's agreement, read Antigravity's global MCP config `~/.gemini/config/mcp_config.json`. Back up an existing file, then merge a stdio server named `chatcut_desktop`, keeping every unrelated entry and top-level setting; if the file is absent, create it with `{"mcpServers":{}}` first; if its JSON is invalid, stop and report it instead of overwriting. Reuse a correct existing `chatcut_desktop`; agree on any replacement first.
2. Register only if Desktop's launcher exists: macOS `~/Library/Application Support/ChatCut/chatcut-mcp`, Windows `%APPDATA%\ChatCut\chatcut-mcp.cmd`, each expanded to the real absolute path. If it is absent, Desktop has not finished first launch: ask the user to open Desktop and sign in, then check again. Never create or edit the launcher.
3. Merge this entry, with the expanded launcher path (no shell variable or literal tilde) as `command`:

   ```json
   {"mcpServers":{"chatcut_desktop":{"command":"<expanded absolute Desktop launcher path>","env":{"CHATCUT_MCP_CLIENT":"antigravity"}}}}
   ```

4. Refresh MCP servers (CLI `/mcp` reload, or App Settings → Customizations → Installed MCP Servers → refresh) and verify with a real `get_active_project` or `list_projects` read. A null active project or empty list counts; a file edit or installation success does not.
5. Do not automate the Desktop UI. Report installation, launcher, registration, tool discovery and the read separately. If this conversation cannot load the tools, give a self-contained continuation prompt (original task, materials, connection status, next read) for a new conversation, and verify the read there.

## Connect the hosted plugin

For hosted Web work, use this plugin's `chatcut` server; missing or signed-out hosted tools are not a reason to install Desktop. Its tools are namespaced `chatcut_chatcut` (plugin `chatcut` + server `chatcut`); find the actual names in the active MCP manifest. Never register a duplicate hosted server by hand, retarget the plugin server, or write tokens to configuration.

If the tools are available and signed in, continue without reinstalling. Otherwise check App Settings → Customizations → Installed MCP Servers or CLI `/mcp`, and installed plugins with `agy plugin list`:

1. **Plugin/server missing:** install it per the package README when the user authorizes it.
2. **Sign-in required:** Agent settings (**Cmd+,** / **Ctrl+,**) → Customizations → **Authenticate** next to the ChatCut server → finish ChatCut sign-in in the browser → paste the code back → **Submit**. In the CLI, `/plugin` → Installed → chatcut → **Sign in**. Tokens refresh automatically. Tell the user to return to this same chat: use Continue if offered, or send "Authorization is complete. Please continue my task." A signed-out server can return 401 and leave the session with no tools; reinstalling does not fix that. Missing tools alone do not prove a sign-in failure.

After sign-in, recheck this chat's tool discovery (including tool search) and call `list_projects` with `{}` once. A successful read, even an empty list, means this chat works: continue the original task here. If tools are still absent, use one supported refresh or reconnect action and recheck; otherwise report that this chat has not loaded usable tools, with one concrete next step. If the host reports startup in progress, wait at most ten seconds once.

When a connection, sign-in or tool request fails, keep the original error and identify the failing step before retrying sign-in or changing settings. A first sign-in prompt is expected, a cancelled sign-in is incomplete authorization, and a reconnect does not by itself need another login. Keep the connector's sign-in separate from the editor page's browser sign-in and from Desktop's own login. Tell the user which step completed, which is unverified, and the one next action.

## Before editing: read the ChatCut editing guide

Before your first ChatCut project tool call in a conversation (creating, targeting, reading or editing a project), read the MCP resource `chatcut://editing-guide` from the ChatCut server with your host's MCP resource reader, and follow it. It holds the editing rules and this host's project, editor and import rules for the connection. Read it once per conversation; if it cannot be read, tell the user which step failed instead of editing without it.
