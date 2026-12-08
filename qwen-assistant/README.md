# ChatCut for 千问助手（Qianwen Assistant / `open.qianwen.com`）

本目录提供面向 **千问开放平台（`open.qianwen.com`）** 的 `Skill + MCP` 规范打包源码与确定性 ZIP 构建器，与桌面工作台套件 `qwen/`（千问办公）相互独立。

## 包结构总览

- **总 Skill（Router Skill）**：`chatcut-video-editor/SKILL.md`
  - `name: chatcut-video-editor`（与根目录名严格一致，满足 1–64 位小写 kebab-case 约束）
  - `skill_type: mcp_interface`、`domain: "工具"`、`scope`、`metadata`
  - `allowed-tools` 一一列出全部 17 个嵌套子 Skill 目录名，满足千问开放平台《Skill 接入协议和包规范》§12 路由总 Skill 规范。
- **17 个云端场景与能力子 Skill**（全部为真实文件、零软链接、每个 `SKILL.md` 均严格 `< 500` 行）：
  - 基础与交付：`chatcut-plugin-basics`、`asset-import`、`export`、`verification`、`known-errors`、`product-help`
  - 剪辑与字幕：`talking-head-guide`、`transcription`
  - 动画与宣传片：`create-motion-graphics`、`app-promo-guide`
  - AI 音视频生成与本地化：`video-gen`、`video-remake`、`video-translation`、`digital-human`、`voice`、`music`、`shader-gen`
- **纯云端适配**：移除了桌面端专用工具、本地上传脚本与本地转码依赖；对话偏好确认直接融入 `chatcut-plugin-basics`，素材上传通过云端 `import_media` 会话引导网页上传链接，成片交付通过云端 `submit_export` / `track_export` 返回真实 `downloadUrl`。

## 构建与校验 ZIP 包

在千问开放平台控制台完成 **OAuth 2.0 授权配置** 与 **MCP 接入（Streamable HTTP / `mcp_forward`）** 并拿到控制台分配的 `MCP_KEY` 后，运行确定性打包脚本：

```bash
# 仅校验源目录是否满足千问开放平台包规范（不生成 ZIP）
node qwen-assistant/scripts/build-zip.mjs --validate-only

# 使用千问控制台分配的 MCP_KEY 生成最终上传 ZIP
# 自动为全部 17 个子 Skill 的 allowed-tools 添加 <MCP_KEY>.<tool_name> 前缀，
# 同时保持总 Skill 的 allowed-tools 为纯子 Skill 目录名不变
node qwen-assistant/scripts/build-zip.mjs \
  --mcp-key <YOUR_MCP_KEY> \
  --out qwen-assistant/dist/chatcut-video-editor.zip
```

> 源目录中的子 Skill `SKILL.md` 保留未加前缀的规范 ChatCut Hosted MCP 工具名；`--mcp-key` 仅在写入 ZIP 时动态改写，不会修改 Git 追踪的源文件。生成的 ZIP 采用固定时间戳与排序写入，内容完全确定性可复现，大小远低于 200 MB 上限。

## 打包前自动执行的校验项

1. 零软链接、零隐藏/系统垃圾文件；根目录包含独立 `LICENSE`。
2. 总 Skill `name` 与根目录名一致，含 `skill_type: mcp_interface`、`domain`、`scope`、全字符串 `metadata`、`description`（1–1024 字符且无 URL/内部路径）、`allowed-tools` 与子目录精确 1:1 匹配。
3. 每个子 Skill 目录名与 `name` 严格一致且符合 `^[a-z0-9]+(?:-[a-z0-9]+)*$`（1–64 字符），`SKILL.md` 严格 `< 500` 行，所有 `allowed-tools` 均为已核实的 ChatCut Hosted MCP 真实工具名。
4. 所有相对 Markdown 链接与 `references/` / `examples/` 文件引用均指向包内真实存在的常规文件。
5. 全包不含千问办公/桌面端遗留标识、本地脚本、不兼容表单标签或登录令牌泄露词。

## 上架提审步骤提示

1. 在千问开放平台控制台配置正式环境 OAuth 2.0 授权与 ChatCut Hosted MCP 转发端点，点击【测试连通性】确认 `tools/list` 同步成功并获取正式 `MCP_KEY`。
2. 用正式 `MCP_KEY` 运行 `build-zip.mjs` 生成 `.zip` 并上传导入草稿。
3. 补齐 App 内展示信息（Logo、展示名称、20 字内简介），完成单 Tool 调试、Skill 调试与白名单手机号真机端到端唤起验收后提交审核。
