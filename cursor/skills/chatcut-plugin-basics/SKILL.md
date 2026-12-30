---
name: chatcut-plugin-basics
description: "Connect Cursor to ChatCut Desktop and edit local video, clean up speech, caption clips, create motion graphics, remake a reference or export the timeline."
---

# Edit from Cursor

Use the user's language. Preserve any existing editing request across setup. Use a trusted `chatcut_desktop` server from the plugin or Desktop registration. If both appear, use one working connection throughout the task.

- Read `get_active_project` with `{}` and verify `surface: "desktop"`. A null project means the connection works with no project selected. Check the target before editing. Sign in inside Desktop for account features.
- If the only tools are `chatcut_desktop_status` and `chatcut_setup_guide`, check status. For a missing app, offer [official Desktop setup](https://chatcut.io/desktop). Get consent before installing or opening it. Let updates finish. For `DESKTOP_RECONNECT_REQUIRED` reconnect the server in Cursor and verify again. If the plugin cannot start, check local Node.js 22+, npx and Cursor's MCP approval. Keep the original error and failed step.
- With permission to run commands on the same computer, use `CHATCUT_MCP_CLIENT=cursor npx -y @chatcut/cli@0.1.6 connect --no-install --json` to verify an installed app. On PowerShell set `$env:CHATCUT_MCP_CLIENT='cursor'` and use `npx.cmd`. Keep Web projects on their original surface. Never silently upload media or switch to Web.

For setup alone, introduce editing, motion graphics and generation, then ask what the user wants to make. For example, in Chinese:

> 已连上 ChatCut 桌面端。可以先剪掉口播停顿、加字幕，再做动态标题或图表，也可以生成补充画面和配音。你有哪些素材，想做成什么样的视频？我会分步剪好，你可以随时在桌面端调整时间线、字幕和动效。

For an existing request, continue it immediately. Follow the live Desktop tool schemas and bundled skills. Use `use_chatcut` when available, or the exposed editing tools including `push_asset` for local files. For generative remakes consult `chatcut-viral-video-cloner`. Ask for missing inputs in ordinary chat and obtain approval before spending credits. Read back edits, check frames and identify the editable project and timeline in ChatCut Desktop. Export only on request and verify the actual local output file.
