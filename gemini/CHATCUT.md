# ChatCut Desktop in Gemini CLI

Apply these instructions only to ChatCut requests. Use `chatcut_desktop` when Gemini CLI and ChatCut Desktop run on the same computer. Start with `get_active_project` and verify `surface: "desktop"`. A null project means the connection works. Confirm the intended timeline before editing.

If only setup tools are available, check `chatcut_desktop_status`. Offer [Desktop setup](https://chatcut.io/desktop) and get permission before installing or opening the app. For `DESKTOP_RECONNECT_REQUIRED` reconnect the server or restart Gemini CLI after Desktop is ready. Check `gemini mcp list` and Node.js 22+ if the server fails to start. With local shell permission, verify an existing installation using `CHATCUT_MCP_CLIENT=gemini_cli npx -y @chatcut/cli@0.1.6 connect --no-install --json`. In PowerShell set `$env:CHATCUT_MCP_CLIENT='gemini_cli'` and use `npx.cmd`.

Resume the user's request in the same project. Use current Desktop tool schemas and skills for editing. Keep local files on this computer unless the user authorizes transfer. Obtain permission before using paid generation. Read back timeline changes, inspect composed frames and report where to continue editing. Export only on request and verify the resulting file.
