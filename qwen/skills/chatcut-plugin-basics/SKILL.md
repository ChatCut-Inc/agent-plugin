---
name: "使用 ChatCut"
version: "2.0.4"
name_en: "chatcut-plugin-basics"
name_zh: "使用 ChatCut"
description: "在 ChatCut 中创建或继续视频项目，并随时打开网页编辑器调整。"
description_en: "Must read before using the hosted ChatCut plugin in 千问办公, including creating projects, opening the editor, or editing/creating videos. Also use when ChatCut tools are missing or need authentication. For ChatCut Desktop, follow its own instructions unless the user explicitly chooses the hosted plugin/web surface."
description_zh: "在 ChatCut 中创建或继续视频项目，并随时打开网页编辑器调整。"
user-invocable: "false"
displayName: "使用 ChatCut"
---
# ChatCut Web — 千问办公

对任何 ChatCut Web 请求，先完整阅读本技能，再调用 ChatCut 工具。后续按任务加载同套件中的正式技能；工具参数以当前连接器实际提供的 schema 为准。

## 连接与登录

先阅读 [ChatCut 连接器准备](../../references/connector-readiness.md)，按千问当前能力检查市场 ChatCut 连接器并完成必要授权。连接就绪后继续用户原始任务。

## Before editing: read the ChatCut editing guide

Before your first ChatCut project tool call in a conversation (creating, targeting, reading or editing a project), read the MCP resource `chatcut://editing-guide` from the ChatCut server with your host's MCP resource reader, and follow it. It holds the editing rules and this host's project, editor and import rules for the connection. Read it once per conversation; if it cannot be read, tell the user which step failed instead of editing without it.
