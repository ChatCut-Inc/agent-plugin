# 连接本机 ChatCut

1. 启动 [ChatCut 桌面端](https://chatcut.io/desktop)，在千问办公的连接器列表中查找 `chatcut_desktop`。套件和桌面端注册的连接可任选一个，连通后不用重复添加。
2. 若未出现，按[千问办公的连接器说明](https://docs.qwenwork.cn/features/connectors)添加本地 stdio 连接器，使用本包的 [.mcp.json](.mcp.json)。核对命令并按千问提示授权。原市场连接器 `ChatCut` 仍服务于网页项目。
3. 在千问中调用 `get_active_project`，返回 `surface: "desktop"` 即可开始。若无法发现工具，可让千问按[连接检查](references/connector-readiness.md)使用同机 CLI。
