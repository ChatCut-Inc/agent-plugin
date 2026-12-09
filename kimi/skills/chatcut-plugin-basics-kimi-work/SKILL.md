---
name: chatcut-plugin-basics-kimi-work
description: "MANDATORY Kimi Work prerequisite for any conversation that may use the ChatCut MCP server: invoke this Skill before the first ChatCut MCP tool call and wait for it to finish loading. Also invoke it whenever video editing or creation should remain editable in ChatCut, even if the user does not mention ChatCut, such as 剪视频、加字幕、剪口播、复刻爆款或做同款 (edit a video, add captions or subtitles, clean up a talking-head recording, recreate or remake a viral video with the user's own footage)."
---

# ChatCut Plugin Basics (Kimi Work)

## Connect and sign in

ChatCut tools come from the `chatcut` MCP server registered in Kimi Work's MCP configuration. Find them by ChatCut tool name (`list_projects`, `create_project`, ...); the host may add a prefix such as `mcp__chatcut__`. Do not bootstrap, install or register other local MCP surfaces.

Sign-in is OAuth handled by Kimi Work:

- Preferred: the user clicks **Login** on the ChatCut connector card in the Kimi Work plugin marketplace.
- If a tool call fails with missing or invalid authentication mid-session, follow the `chatcut-connect` skill: call the connector's authenticate flow, show the returned authorization URL to the user verbatim, and retry after they approve.

## Before editing: read the ChatCut editing guide

Before your first ChatCut project tool call in a conversation (creating, targeting, reading or editing a project), read the MCP resource `chatcut://editing-guide` from the ChatCut server with your host's MCP resource reader, and follow it. It holds the editing rules and this host's project, editor and import rules for the connection. Read it once per conversation; if it cannot be read, tell the user which step failed instead of editing without it.
