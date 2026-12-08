---
name: chatcut-plugin-basics
description: "Must read before using the hosted ChatCut plugin in Grok Bot, including creating projects, opening the editor, or editing/creating videos. Also use whenever video editing or creation should stay editable in ChatCut, even if the user does not mention ChatCut: edit or cut a video (剪视频、剪辑), add captions or subtitles (加字幕), clean up a talking-head recording (剪口播), add B-roll, music or motion graphics, or recreate, clone or remake a viral video with the user's own footage (复刻爆款、做同款). Also use when ChatCut tools are missing or need authentication. For ChatCut Desktop, follow its own instructions unless the user explicitly chooses the hosted plugin/web surface."
---

# ChatCut Plugin Basics

This skill covers the hosted ChatCut plugin (`chatcut` MCP server) in Grok Bot and Cursor. When the conversation uses ChatCut Desktop (`chatcut_desktop*` servers), follow the Desktop server's own instructions instead, unless the user explicitly chooses the plugin/web surface.

## Connect and sign in

Use only the hosted `chatcut` connection: do not check, install, open or troubleshoot ChatCut Desktop from this plugin, even when hosted tools are missing or signed out. Tool names may carry a host prefix.

- Tools available and signed in: continue without discussing installation.
- ChatCut not installed: ask the user to add ChatCut from Grok Bot's **Connect apps** (sidebar on a computer; in the phone app, the avatar at the top left, then Connect apps), or from Cursor's plugin marketplace in Cursor.
- Sign-in required: ask the user to use the host's Authorize or Authenticate control and finish ChatCut sign-in in the browser. If the host shows Waiting for authorization, use Reopen on the in-chat card or Reconnect on the installed app (in Cursor, re-authorize ChatCut in its plugin settings).
- Installed and signed in but tools still missing: start a fresh conversation and check the host's plugin/MCP connection status.

Do not register a duplicate server, run another host's CLI, store tokens in configuration, or install ChatCut Desktop as a workaround. Tell the user whether installation, sign-in or the connection failed, with the matching next step, rather than only saying ChatCut is unavailable.

## Before editing: read the ChatCut editing guide

Before your first ChatCut project tool call in a conversation (creating, targeting, reading or editing a project), read the MCP resource `chatcut://editing-guide` from the ChatCut server with your host's MCP resource reader, and follow it. It holds the editing rules and this host's project, editor and import rules for the connection. Read it once per conversation; if it cannot be read, tell the user which step failed instead of editing without it.
