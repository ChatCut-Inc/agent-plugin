# ChatCut Desktop for Grok Bot

Select **ChatCut Desktop** (`chatcut-grok-desktop`) only in a Grok Bot session that can start commands on the same computer as [ChatCut Desktop](https://chatcut.io/desktop). Use macOS 13+ or Windows x64 with Node.js 22+ and npx.

1. Open Desktop. In a Grok Bot client that supports local plugins, add this package from the ChatCut marketplace when listed. Review the local command in [mcp.json](mcp.json) before allowing it to start.
2. Ask Grok Bot to read the current ChatCut Desktop project. Check for `surface: "desktop"`. No project selected is fine.
3. Select local footage to edit. Sign in inside Desktop for account features. Some generation and transcription services need access to selected media.

For phones or cloud computers use [ChatCut Web](../grok/README.md). A desktop chat window alone does not establish that the Bot has access to your local computer. Existing Web projects stay in the Web editor.
