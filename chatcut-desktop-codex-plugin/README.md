# ChatCut Desktop for the OpenAI plugin directory

This is the source for the **ChatCut** directory listing (`chatcut-desktop`).
It contains one English onboarding skill, the Codex manifest and the shared
ChatCut icon. Build the [directory ZIP](../codex-store/README.md) from the
repository root so the icon is a regular file in the archive.

Start a local chat in the ChatGPT desktop app. Choose **Set up** or any of the
three creative starters. If you already have a working local connection, the
skill continues with it. Otherwise it explains the download, opens the official
ChatCut Desktop installer through the host's permission flow and helps you
finish sign-in. ChatCut Desktop registers its own `chatcut_desktop` MCP server
and supplies the editing skills. You can adjust the result in the editor.

Your Web projects stay in ChatCut Web. Connecting Desktop may disable a hosted
connection or replace a separately installed Web plugin in this agent. The
[Git marketplace package](../codex/) remains available for explicit Web use.
