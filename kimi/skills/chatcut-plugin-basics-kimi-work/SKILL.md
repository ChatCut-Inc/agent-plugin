---
name: chatcut-plugin-basics-kimi-work
description: "MANDATORY Kimi Work prerequisite for any conversation that may use the ChatCut MCP server: invoke this Skill before the first ChatCut MCP tool call and wait for it to finish loading. Also invoke it whenever video editing or creation should remain editable in ChatCut, even if the user does not mention ChatCut, such as 剪视频、加字幕、剪口播、复刻爆款或做同款 (edit a video, add captions or subtitles, clean up a talking-head recording, recreate or remake a viral video with the user's own footage). Covers project creation and targeting, timeline editing, captions, subtitles, transcription, editor opening, verification, and identifying the active ChatCut project or editor URL."
---

# ChatCut Plugin Basics (Kimi Work)

## Purpose

Use this as the base operating context whenever Kimi Work works with a ChatCut project through the ChatCut plugin.

Host scope: this is the Kimi Work edition. Other ChatCut skills from the official plugin are written with a different agent host as the persona — read that host name as yourself, keep every ChatCut rule unchanged, and substitute the Kimi Work host mechanics defined in this skill and in the ChatCut editing guide.

## MCP surface

The plugin serves ChatCut tools through the `chatcut` MCP server registered in the Kimi Work MCP configuration. Resolve tools from your visible tool list by ChatCut tool name (`list_projects`, `create_project`, `read_project`, `edit_item`, ...); the host may add a namespace prefix such as `mcp__chatcut__`.

Authentication is OAuth handled by the host:

- Preferred: the user clicks **Login** on the ChatCut connector card in the Kimi Work plugin marketplace.
- If a tool call fails with missing/invalid authentication mid-session, follow the `chatcut-connect` skill: call the connector's authenticate flow, show the returned authorization URL to the user verbatim, and retry after they approve.

Do not bootstrap, install, or register other local MCP surfaces from this skill. Do not inspect ChatCut source code to learn parameters or hidden behavior; use the MCP schemas, these skills, and project/editor state.

## Before editing: read the ChatCut editing guide

Before your first ChatCut project tool call in a conversation (creating, targeting, reading or editing a project), read the MCP resource `chatcut://editing-guide` from the ChatCut server with your host's MCP resource reader, and follow it. It holds the editing rules and this host's project, editor and import rules for the connection. Read it once per conversation; if it cannot be read, tell the user which step failed instead of editing without it.
