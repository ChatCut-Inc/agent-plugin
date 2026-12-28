# ChatCut for Cursor

Install **ChatCut** (`chatcut-cursor`) from Cursor’s plugin marketplace on the computer running [ChatCut Desktop](https://chatcut.io/desktop). Use Node.js 22+ with npx available to Cursor. The plugin runs `npx -y @chatcut/cli@0.1.6 mcp` over local stdio with `CHATCUT_MCP_CLIENT=cursor`.

1. Open ChatCut Desktop and approve the local MCP server in Cursor. If Desktop has already registered `chatcut_desktop`, use one working connection. For manual setup, merge the server in [mcp.json](./mcp.json) into `~/.cursor/mcp.json`, preserving other servers.
2. Ask Cursor to read the active ChatCut project. A Desktop response with a null project means you can start a new one. If you see only setup tools, open Desktop, reconnect in Cursor and try the read again.
3. Ask for a cut, captions or graphics. Review the editable timeline in the Desktop window. Request an export to get a local file.

Use the original Web connection for existing Web projects. Signing in for account features happens in Desktop. Online generation can send inputs for processing and consume credits.
