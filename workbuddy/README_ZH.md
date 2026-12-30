# WorkBuddy 的 ChatCut 视频剪辑师

在运行 WorkBuddy 的电脑上打开 [ChatCut 桌面端](https://chatcut.io/desktop)，允许连接后，请专家读取当前项目。没有选中项目也可以连接成功。

仓库版内含本地 stdio 配置，需让 WorkBuddy 能运行 Node.js 22+ 和 npx。连接器通过 `@chatcut/cli@0.1.6 mcp` 启动，来源为 `CHATCUT_MCP_CLIENT=workbuddy`。市场版的专家和连接器分开发放，已有可用连接时无需重复添加。

如果只看到安装或状态工具，请保持桌面端打开，重连后重试。经授权，专家也可以在原任务中调用同版本 CLI 继续剪辑。仍无法加载工具时，在新任务里选择同一专家并带上原需求。登录请在桌面端内完成。本机素材可直接导入，在线生成可能需要传输素材并消耗积分。
