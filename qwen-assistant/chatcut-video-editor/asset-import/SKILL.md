---
name: asset-import
skill_type: mcp_interface
description: "在千问助手云端环境中检查 ChatCut 项目素材库并引导用户上传视频、音频或图片到云端项目。TRIGGER: 导入素材、上传视频、上传图片、上传音频、添加本地素材、素材不在库里、import media, upload video, upload audio, add footage. SKIP: 素材已在项目库中就绪、纯 AI 生成新素材或仅查看时间线结构。"
allowed-tools:
  - browse_assets
  - inspect_asset
  - import_media
  - get_editor_url
  - track_progress
  - manage_media_pool
---

# 云端素材导入（千问助手）

千问助手运行在纯云端对话环境中，无法直接读取用户本地磁盘或执行本地上传脚本。所有用户自有音视频、图片、Logo 与录音素材均通过 ChatCut 云端项目素材库或浏览器上传页完成导入。

## 一、先查素材库，避免重复上传

1. 按 `chatcut-plugin-basics` 确定目标项目 ID 后，先调用 `browse_assets` 检查素材是否已经存在于当前项目中（用户可能已在网页编辑器提前上传）。
2. 如已存在匹配素材，直接复用其真实 `assetId`，并用 `inspect_asset` 核对时长、分辨率、音轨与就绪状态，不要让用户重复上传。

## 二、发起云端上传引导

当目标素材尚未进入项目库时：

1. 调用 `import_media({ action: "create_session" })` 获取该项目对应的网页上传链接（`userUploadFallback.url`）。
   - 如果需要隐藏的参考图会话（仅 Agent 参考、不展示在用户媒体库），按当前 schema 需要再传 `mediaPoolVisibility: "hidden"`；普通用户素材与成片原片切勿隐藏。
   - **严禁泄露会话凭据**：只向用户展示干净的 `userUploadFallback.url`（若未返回则改用 `get_editor_url` 获取的干净 `editorUrl`），绝不向用户输出返回的短期 `token`、`endpoint` 或任何鉴权参数。
2. 用简洁明了的提示告诉用户：
   - 所选文件会上传到当前 ChatCut 云端项目用于后续剪辑或生成；
   - 点击该链接在浏览器/H5 中选择并上传所需素材（支持常见视频、音频与图片格式）；
   - 上传完成后在对话里回复“已上传”或“继续”。
3. 停下等待用户完成上传，不要伪造已上传状态，也不要把用户口头提到的本地文件名或路径当成云端 `assetId`。

## 三、上传后核对与就绪检查

1. 用户回复已上传后，重新调用 `browse_assets` 确认新素材已出现在项目素材库中，读取其真实 `assetId` 与元数据。
2. 按后续任务按需检查就绪状态（无需每次都盲等）：
   - **转录 / 字幕 / 口播文字稿剪辑前**：调用 `track_progress` 检查 `target: "transcription"` 状态，按返回指引跟进，不死循环轮询。
   - **云端渲染导出 / 远程帧读取前**：仅在工具提示需要云端可读字节时检查 `target: "upload"` 状态。
   - 拿到真实 `assetId` 后即可用于时间线编排、项目整理或元数据查看。

## 四、特殊素材说明

- **`.cube` 调色 LUT 文件**：引导用户打开干净的 `editorUrl`，直接拖入 ChatCut 网页编辑器素材池，系统会自动注册为 LUT 特效素材，随后可通过 `browse_assets` 读取其 `assetId`。
- **外部网页公开图片/素材 URL**：ChatCut 多数生成与时间线工具不直接接受任意外部 URL 作为素材 ID；需要把文件先上传入项目素材库后再使用真实 `assetId`。
- 如上传失败或素材仍未出现，核对当前项目 ID 与网页端登录账号是否一致，必要时重新检查 `browse_assets` 或按 `known-errors` 排查。
