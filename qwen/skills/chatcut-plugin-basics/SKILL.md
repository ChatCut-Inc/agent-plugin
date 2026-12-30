---
name: "使用 ChatCut"
version: "2.1.0"
name_en: "chatcut-plugin-basics"
name_zh: "使用 ChatCut"
description: "使用本机 ChatCut 桌面端创建或继续剪辑项目。"
description_en: "Connect Qwen Work to ChatCut Desktop and check the intended project before editing."
description_zh: "使用本机 ChatCut 桌面端创建或继续剪辑项目。"
user-invocable: "false"
displayName: "使用 ChatCut"
---

# 在千问办公中剪辑本机项目

先读取 [连接检查](../../references/connector-readiness.md)。使用本机 `chatcut_desktop` 的 `get_active_project`，确认 `surface: "desktop"`。没有打开项目也说明已连接。核对用户指定的项目和时间线，再按现有需求继续，不要求用户重述任务。只要求连接时，说明可剪口播、做字幕和动效、生成素材，并询问想制作的视频。

只有状态工具时先检查状态。经用户同意再打开或安装桌面端。遇到 `DESKTOP_RECONNECT_REQUIRED`，在千问办公中重连本地连接器，再次读取项目。连接器未加载且有同机命令执行权限时，可运行 `CHATCUT_MCP_CLIENT=qwen_work npx -y @chatcut/cli@0.1.6 connect --no-install --json`。Windows PowerShell 先设置 `$env:CHATCUT_MCP_CLIENT='qwen_work'`，之后使用 `npx.cmd`。未连通时可拟定剪辑方案，明确还没写入项目。

- 优先使用当前桌面端提供的工具、技能和参数说明。若提供 `use_chatcut`，按其说明发现并调用相关操作。只使用同一个已验证的连接。已有 Web 项目保留在原端，不自动搬运、上传或跨端写入。
- 用千问原生提问能力收集必要信息，遵循 `widget-forms`。使用 `asset-import` 导入用户指定文件。用户要求复刻参考视频时读取 `video-remake`。需要上传素材、克隆声音或消耗点数时明确范围并取得授权。
- 每次写入后读回时间线，用 `verification` 检查实际画面，交付可继续编辑的项目和时间线。仅在用户要求成片时按 `export` 导出并核实文件。
