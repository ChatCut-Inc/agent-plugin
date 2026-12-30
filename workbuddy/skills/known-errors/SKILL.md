---
name: known-errors
description: 排查 WorkBuddy 连接和调用 ChatCut Desktop 工具时常见报错（会话未加载 MCP、工具名校验、参数结构、轨道重叠与 MG 校验）。
---

# ChatCut 桌面端常见报错速查

- **Windows 先尝试打开**。ChatCut 已打开时跳过启动。确认已安装但未打开且已获用户与宿主许可，按主专家第 2 步用官方 `app --no-install --json` 尝试一次。没有 CLI 时，可由宿主打开已核实的官方开始菜单快捷方式。安全警告、用户拒绝或验签失败时停止。禁止修改安全设置或重装。
- **已安装但确实打不开或没有可用启动入口**。首次启动前链接可能尚未注册。确认链接已注册到 ChatCut 且宿主支持时，才请用户点 [打开 ChatCut](chatcut://open)，按系统提示确认。否则或链接无效时直接提示“按 Windows 键，输入 ChatCut，按回车”。不要让用户找文件、复制命令或绕过安全警告。
- **窗口打开但当前任务只能查状态**。`DESKTOP_RECONNECT_REQUIRED` 或 `reconnectRequired=true` 时即使 `ready=true` 也需要重连。优先在本任务用 `connect --no-install --json` 验证，`get_active_project` 成功返回 `surface: "desktop"` 即可用，`projectId: null` 表示没有活动项目。若原任务确实无法重连，再建议在 WorkBuddy 新建任务并选择 ChatCut 视频剪辑师，附上去除凭据的原需求。
- **`unknown_tool` 报错（例如部分桌面端版本工具名不同）**：立即执行 `tools list --json`（或看当前 MCP `tools/list`）并以 `tools describe <name> --json` 核对准确名称与参数 schema，绝不反复盲试旧工具名。
- **`edit_item` 参数结构报错**：修改或新增片段必须封装在 `json` 字符串字段的 `updates` 或 `adds` 数组中，例如 `{"json": "{\"updates\":[{\"id\":\"abc\",\"fromFrame\":30}]}"}`，切勿把 `id` / `fromFrame` 平铺在顶层。
- **轨道区间重叠（Overlap）**：报错提示目标区间与同轨现有片段重叠时，严禁静默删除原片段；改指定空闲轨道（如 `trackId: "V2"`）重试，或询问用户要覆盖哪一层。
- **MG 校验失败**：确认已传 `width`、`height` 和 `duration / durationInFrames`；禁止使用 `AbsoluteFill` 作根节点，并避免在顶层声明 `scale` 变量名。
