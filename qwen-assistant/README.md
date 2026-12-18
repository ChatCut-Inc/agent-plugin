# ChatCut for 千问助手（Qianwen Assistant / `open.qianwen.com`）

本目录提供面向 **千问开放平台（`open.qianwen.com`）** 的多技能 `Skill + MCP` 规范打包源码与确定性 ZIP 构建器，与桌面工作台套件 `qwen/`（千问办公）相互独立。

## 包结构总览（5 个独立场景 Skill 共同绑定同一 ChatCut 连接器）

为避免单个 Skill 在 `allowed-tools` 中一次性声明全部 66 个工具导致千问平台自动生成的 `assets/tool_schema.json` 超过 540 KB 并触发 `read_file` 上下文溢出，本套件将全部 **66 个已核实且符合首版授权范围的 ChatCut 云端 Hosted MCP 工具** 与 **17 份云端场景/能力参考指南** 按场景拆分为 **5 个独立 Skill**，在千问开放平台全部关联至同一个 **ChatCut 连接器**：

- `chatcut-video-editor`（**ChatCut 视频剪辑**，28 个工具，6 份指南）：项目管理、云端素材导入、通用时间线剪辑、画面核验、成片导出与产品答疑（`chatcut-plugin-basics`、`asset-import`、`verification`、`export`、`product-help`、`known-errors`）。
- `chatcut-talking-head-captions`（**ChatCut 口播与动态字幕**，27 个工具，2 份指南）：口播精剪（去口癖/停顿/重拍）、访谈切片、多机位同步、语音转录与动态字幕（`talking-head-guide`、`transcription`）。
- `chatcut-motion-graphics-effects`（**ChatCut 动效与特效调色**，25 个工具，3 份指南）：可编辑 JSX MG 动效、软件/App 产品宣传片、像素特效/转场/LUT 调色与视觉风格模板（`create-motion-graphics`、`app-promo-guide`、`shader-gen`）。
- `chatcut-ai-video-remake`（**ChatCut AI 视频与爆款复刻**，26 个工具，3 份指南）：AI 视频/图片生成、参考爆款复刻换人换物、数字人口播与角色/商品管理（`video-gen`、`video-remake`、`digital-human`）。
- `chatcut-audio-dubbing`（**ChatCut 配音音效与视频翻译**，24 个工具，3 份指南）：AI 配音与声音克隆、人声分离降噪、BGM 音乐与音效、多语言视频翻译与口型同步（`voice`、`music`、`video-translation`）。

每个 Skill 目录均满足：
- 根目录名与 `SKILL.md` 的 `name` 严格一致（1–64 位小写 kebab-case），含 `skill_type: mcp_interface`、`domain: "工具"`、`trigger`、`not_trigger`、`scope`、全字符串 `metadata`。
- 仅保留根目录唯一的 `SKILL.md`（不嵌套子 `SKILL.md`），避免千问 `skill/importParse` 超时并确保平台自动生成 `assets/tool_schema.json`。
- `allowed-tools` 单包工具数严格不超过 35 个；源目录保持裸工具名，构建 ZIP 时按千问控制台分配的 `<MCP_KEY>`（如 `APP_ChatCut_default@@mcpCTzShDep`）自动改写 `allowed-tools` 及打包后 Markdown 正文/参考指南中的反引号工具调用引用为 `<MCP_KEY>.<tool_name>`（同时保持参数值如 `tool: "submit_video_remake"` 不变），确保千问运行时工具路由 100% 命中已注册工具名。
- 纯云端适配：无桌面端专用工具、无本地上传脚本/转码依赖、零软链接、无不兼容表单标签或令牌泄露词。

## 构建与校验 ZIP 包

```bash
# 仅校验全部 5 个 Skill 源目录是否满足千问开放平台规范（不生成 ZIP）
node qwen-assistant/scripts/build-zip.mjs --all --validate-only

# 使用千问控制台分配的正式 MCP_KEY 一次性构建全部 5 个确定性上传 ZIP
node qwen-assistant/scripts/build-zip.mjs \
  --all \
  --mcp-key APP_ChatCut_default@@mcpCTzShDep \
  --out-dir qwen-assistant/dist

# 或单独构建指定 Skill
node qwen-assistant/scripts/build-zip.mjs \
  --skill chatcut-video-editor \
  --mcp-key APP_ChatCut_default@@mcpCTzShDep \
  --out qwen-assistant/dist/chatcut-video-editor.zip
```

> 源目录中的 `SKILL.md` 始终保留未加前缀的规范 ChatCut Hosted MCP 工具名；`--mcp-key` 仅在写入 ZIP 时动态改写，不会修改 Git 追踪的源文件。

## 上架提审步骤提示

1. 在千问开放平台控制台配置正式环境 OAuth 2.0 授权与 ChatCut Hosted MCP 转发端点（`mcp_forward`，关闭动态凭证，逐工具配置 `required` + `Authorization: Bearer `），点击【测试连通性】确认 `tools/list` 同步成功并获取正式 `MCP_KEY`。
2. 用正式 `MCP_KEY` 运行 `build-zip.mjs --all` 生成 5 个 `.zip` 包，分别上传导入为 5 个 Skill，逐个补齐 App 内展示信息（Logo、展示名、简介与 OAuth2 授权文案，勾选需要账号授权）。
3. 逐个完成「Skill 调试」与白名单真机「端到端调试」后提交全部 5 个 Skill 审核；审核通过后在「连接器」页（`选择已上线技能`）一次性绑定全部已上线 Skill 并提交连接器上架。
