# ChatCut Desktop for Grok Bot

To edit a project on your Mac or PC, use Grok Bot's [approved local commands](https://docs.grok.com/grok-bot/settings-and-notifications) on the same computer as [ChatCut Desktop](https://chatcut.io/desktop). On phones or for cloud projects use [ChatCut Web](../grok/README.md).

1. Open Desktop on macOS 13+ or Windows x64 with Node.js 22+ and npx. In Grok Bot, check **Settings → Computer → Your computer → Execution on this computer**. Keep per-command approval. If local execution is unavailable or blocked, stop.
2. Ask Grok Bot to read the active project on that computer. Review the command and target before approving it.

   ```sh
   CHATCUT_MCP_CLIENT=grok npx -y @chatcut/cli@0.1.6 tools call get_active_project --json
   ```

   In a fresh PowerShell process use `$env:CHATCUT_MCP_CLIENT='grok'; npx.cmd -y @chatcut/cli@0.1.6 tools call get_active_project --json`.
3. Check for `surface: "desktop"`. No project selected is fine. This verifies CLI access only. Review the project and choose footage before editing. Keep Web projects in the Web editor.

## Local stdio package

Grok Bot runs [MCP connector commands](https://docs.grok.com/grok-bot/mcp) on its cloud computer even when you chat from the desktop app. Local shell permission does not change that. The `chatcut-grok-desktop` package is therefore unlisted. Use [mcp.json](mcp.json) only to test a client that launches the server directly on the computer running Desktop. Never add it as a cloud connector or share a local socket.
