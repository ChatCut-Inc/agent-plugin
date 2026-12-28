# 桌面端连接检查

只使用当前账号下可用的本机 `chatcut_desktop`。千问办公 1.4 的账号连接器可能忽略旧版自动写入的配置文件。2.9.4 在未登录时也可能无法发现连接。发现文件或网页授权记录后仍要实测。

- 若工具已直接暴露，调用 `get_active_project`。延迟加载时，按宿主提供的实际 schema 使用 `qwenwork_mcp_tool_list`、`qwenwork_mcp_tool_get` 和 `qwenwork_mcp_tool_call`。检查 `surface: "desktop"`。空项目表示连接成功。
- 只有状态工具时，先调用 `chatcut_desktop_status`。检查同机 Node.js 22+、npx 和桌面端安装状态。等待更新完成。遇到 `DESKTOP_RECONNECT_REQUIRED`，在千问中重连该服务再读回。安装、打开应用和本机命令遵循用户权限，不绕过拒绝，不循环重启。
- 千问看不到连接器且允许在这台电脑执行命令时，以下命令可独立验证桌面端。Windows PowerShell 先设 `$env:CHATCUT_MCP_CLIENT='qwen_work'` 并使用 `npx.cmd`。

```sh
export CHATCUT_MCP_CLIENT=qwen_work
npx -y @chatcut/cli@0.1.6 connect --no-install --json
npx -y @chatcut/cli@0.1.6 tools call get_active_project --json
```

可在已验证的 CLI 中按 `tools list` 和 `tools describe` 继续操作。向用户说明实际使用的连接方式。登录在桌面端完成，不索取密码、令牌或 Cookie。超时后先核对写入结果，不盲目重放。
