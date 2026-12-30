---
name: connect-chatcut-desktop
description: "Edit local video, add captions and motion graphics, make a reference-based remake or export a ChatCut Desktop project from Grok Bot on the same computer."
---

# Edit local video with Grok Bot

For phones or a Bot running on a remote computer, explain that the local connection needs access to the user's computer. Offer ChatCut Web for a separate Web workflow. Never install Desktop on a cloud computer, transfer files or switch the target project silently.

Grok Bot connector commands run on the cloud computer. Never add this stdio configuration there. If the user wants local edits, check **Settings → Computer → Your computer → Execution on this computer**. Use only the approved computer and keep per-command approval. If policy or the user denies access, stop.

1. For a local command, run `CHATCUT_MCP_CLIENT=grok npx -y @chatcut/cli@0.1.6 tools call get_active_project --json` on the approved Mac. For a fresh PowerShell process, use `$env:CHATCUT_MCP_CLIENT='grok'; npx.cmd -y @chatcut/cli@0.1.6 tools call get_active_project --json`. This verifies CLI access only. Discover commands with `tools list` and `tools describe` under the same identity. Only in a client verified to launch stdio on this computer, use `chatcut_desktop` and read `get_active_project`. Verify `surface: "desktop"`. A null project means Desktop is connected. Check the intended project before writing.
2. If only setup tools are present, inspect `chatcut_desktop_status`. Offer [Desktop setup](https://chatcut.io/desktop) and get permission before installation or launch. Wait for updates. For `DESKTOP_RECONNECT_REQUIRED` reconnect the server and check again. For launch failures verify Node.js 22+, npx and local permissions. With local shell approval, run `CHATCUT_MCP_CLIENT=grok npx -y @chatcut/cli@0.1.6 connect --no-install --json`. In PowerShell set `$env:CHATCUT_MCP_CLIENT='grok'` and use `npx.cmd`.
3. Continue the user's original request. Follow the current Desktop skills and tool schemas, using `use_chatcut` if available. Import only selected local files. Obtain permission for uploads and paid generation. Read back edits, check composed frames and identify the editable timeline in Desktop. Export only on request and verify the local file before reporting success.
