# ChatCut for 千问助手（Qianwen Assistant / `open.qianwen.com`）

本目录提供面向 **千问开放平台（`open.qianwen.com`）** 的 `Skill + MCP` 规范打包源码与确定性 ZIP 构建器，与桌面工作台套件 `qwen/`（千问办公）相互独立。

## 包结构总览

- **单一入口技能（Single Skill + Progressive Disclosure References）**：`chatcut-video-editor/SKILL.md`
  - `name: chatcut-video-editor`（与根目录名严格一致，满足 1–64 位小写 kebab-case 约束）
  - `skill_type: mcp_interface`、`domain: "工具"`、`trigger`、`not_trigger`、`scope`、`metadata`
  - `allowed-tools` 列出全部 72 个已核实的 ChatCut 云端 MCP 核心工具名（构建 ZIP 时按千问控制台分配的 `<MCP_KEY>` 动态改写为 `<MCP_KEY>.<tool_name>`，支持 `APP_ChatCut_default@@mcp...` 格式）。
  - 仅保留根目录唯一的 `SKILL.md`（不嵌套多个 `SKILL.md`），避免千问 `skill/importParse` 逐个解析触发 60s 网关超时并确保导入后 `包结构校验 / SKILL.md 格式 / Tool依赖 / trigger / not_trigger` 全绿通过。
- **17 份云端场景与能力参考指南**（位于 `chatcut-video-editor/references/<guide>/guide.md`，全部为真实文件、零软链接、每篇均严格 `< 500` 行）：
  - 基础与交付：`chatcut-plugin-basics`、`asset-import`、`export`、`verification`、`known-errors`、`product-help`
  - 剪辑与字幕：`talking-head-guide`、`transcription`
  - 动画与宣传片：`create-motion-graphics`、`app-promo-guide`
  - AI 音视频生成与本地化：`video-gen`、`video-remake`、`video-translation`、`digital-human`、`voice`、`music`、`shader-gen`
- **纯云端适配**：移除了桌面端专用工具、本地上传脚本与本地转码依赖；对话偏好确认直接融入 `chatcut-plugin-basics`，素材上传通过云端 `import_media` 会话引导网页上传链接，成片交付通过云端 `submit_export` / `track_export` 返回真实 `downloadUrl`。

## 构建与校验 ZIP 包

在千问开放平台控制台完成 **OAuth 2.0 授权配置** 与 **MCP 接入（Streamable HTTP / `mcp_forward`）** 并拿到控制台分配的 `MCP_KEY`（如 `APP_ChatCut_default@@mcp8QL96AUh`）后，运行确定性打包脚本：

```bash
# 仅校验源目录是否满足千问开放平台包规范（不生成 ZIP）
node qwen-assistant/scripts/build-zip.mjs --validate-only

# 使用千问控制台分配的 MCP_KEY 生成最终上传 ZIP
# 自动为 SKILL.md 的 allowed-tools 添加 <MCP_KEY>.<tool_name> 前缀
node qwen-assistant/scripts/build-zip.mjs \
  --mcp-key APP_ChatCut_default@@mcp8QL96AUh \
  --out qwen-assistant/dist/chatcut-video-editor.zip
```

> 源目录中的 `SKILL.md` 保留未加前缀的规范 ChatCut Hosted MCP 工具名；`--mcp-key` 仅在写入 ZIP 时动态改写，不会修改 Git 追踪的源文件。生成的 ZIP 采用固定时间戳与排序写入，内容完全确定性可复现，大小远低于 200 MB 上限。

## 打包前自动执行的校验项

1. 零软链接、零隐藏/系统垃圾文件；根目录包含独立 `LICENSE` 与唯一的 `SKILL.md`（禁止嵌套 `SKILL.md`）。
2. `SKILL.md` 的 `name` 与根目录名一致，含 `skill_type: mcp_interface`、`domain`、`trigger`、`not_trigger`、`scope`、全字符串 `metadata`、`description`（1–1024 字符且无 URL/内部路径），所有 `allowed-tools` 均为已核实的 ChatCut Hosted MCP 真实工具名。
3. `references/<guide>/guide.md` 全部存在且严格 `< 500` 行，并全部在 `SKILL.md` 路由表中显式链接。
4. 所有相对 Markdown 链接与 `references/` / `examples/` 文件引用均指向包内真实存在的常规文件。
5. 全包不含千问办公/桌面端遗留标识、本地脚本、不兼容表单标签或登录令牌泄露词。

## 上架提审步骤提示

1. 在千问开放平台控制台配置正式环境 OAuth 2.0 授权与 ChatCut Hosted MCP 转发端点（`mcp_forward`，关闭动态凭证，逐工具配置 `required` + `Authorization: Bearer `），点击【测试连通性】确认 `tools/list` 同步成功并获取正式 `MCP_KEY`。
2. 用正式 `MCP_KEY` 运行 `build-zip.mjs` 生成 `.zip` 并上传导入草稿（勾选需要账号授权）。
3. 补齐 App 内展示信息（Logo、展示名称、20 字内简介），完成单 Tool 调试、Skill 调试与白名单手机号真机端到端唤起验收后提交审核，再在「连接器」绑定该 Skill 提交上架。
