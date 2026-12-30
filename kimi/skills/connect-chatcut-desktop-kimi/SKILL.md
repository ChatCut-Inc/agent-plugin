---
name: connect-chatcut-desktop-kimi
description: "Use ChatCut Desktop from Kimi Work to check the active project, edit local video and audio, create captions and motion graphics, and review or export the timeline."
---

# Use ChatCut Desktop

Use the tools from the selected ChatCut Desktop plugin. Find `get_active_project` on `chatcut_desktop` and call the loaded MCP tool directly with `{}`. Kimi can shorten names. Use its actual tool identifier. Do not guess a dotted name, dispatch it as a system command or use a terminal to imitate the read.

- Confirm `surface: "desktop"`. A response with `projectId: null` means the app is connected with no project selected. For a connection check, report that status and stop.
- If only setup tools are available, check status and ask before opening or installing Desktop. On a timeout or missing tool, preserve the error and follow the [Kimi setup guide](../../README.md). Never bypass a disabled connection.
- For edits, match the user's project and timeline before writing. Keep explicit Web projects in the Web plugin. Never switch surfaces or upload media to move a project implicitly.
- Follow the connected Desktop's live tool schemas and editing skills. Use `use_chatcut` when offered. Import requested local files with `push_asset`. Get explicit approval for uploads, voice use and any credit-consuming generation.
- Check the timeline after edits and review the composition before delivery. Keep the editable project available. Export only when requested and verify the file.
