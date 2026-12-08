---
name: video-remake
skill_type: mcp_interface
description: "在 ChatCut 云端项目中复刻参考视频的动作、运镜与镜头节奏，同时替换人物、商品、服装、场景或整体风格。TRIGGER: 视频复刻、爆款复刻、做同款、视频换人、换脸、换装、换商品、换背景、动作迁移、video remake, clone video motion, swap person, swap product, motion transfer. SKIP: 克隆声音（转 voice）、照片开口说话数字人（转 digital-human）、多语言配音译制（转 video-translation）、从零文生/图生新视频（转 video-gen）或常规剪辑（转 talking-head-guide）。"
allowed-tools:
  - manage_skill
  - browse_assets
  - inspect_asset
  - detect_scene_cuts
  - detect_people
  - estimate_generation
  - submit_video_remake
  - recover_video_remake
  - submit_video
  - track_progress
  - preview_timeline
  - edit_item
---

# Video Remake（视频复刻）

Remake a source video in the ChatCut cloud project with new people, products, clothing, place, or look while preserving its motion, poses, camera movement, shot timing, and source audio.

## 一、准备云端素材与加载官方预设

1. 先检查 `browse_assets` 确认源视频与所有替换参考图（人物、商品、服装、场景图）均已在当前云端项目中；缺少素材时先按 `asset-import` 引导用户上传，绝不直接拿外部 URL 硬传。
2. 调用 `manage_skill` 加载权威的 **Viral Video Cloner** 账号预设后再规划或提交：
   - 若上下文中尚未加载，先调用 `manage_skill({ action: "list", source: "preset", query: "Viral Video Cloner" })`。
   - 再调用 `manage_skill({ action: "get", ... })` 读取目录显示名严格为 **Viral Video Cloner** 的条目（除非用户主动指定，否则不要选近似名称或测试变体），仔细阅读返回的完整指导后再执行，不要复制或另建新 Skill。

## 二、不可违背的复刻规则

严格遵循当前连接器暴露的 `submit_video_remake`、`detect_people`、`detect_scene_cuts`、`recover_video_remake` 与 `estimate_generation` schema：

1. **必须使用 `submit_video_remake`，不要降级为普通 `submit_video`**：ChatCut 会基于结构化 `plan` 构建复刻方案、运行预处理并保留原片音频。对话中不要向用户泄露底层模型或供应商名称（统一称“视频复刻”及对应模式）。
2. **先逐项检查所有输入**：规划前先用 `detect_scene_cuts` 与 `inspect_asset` 检查源视频切点与画面内容，并核查每一张参考图。根据“必须保持不变的元素”选择 `mode`：
   - `object-swap`：保留原背景、其他人物、未替换商品与画面文字；
   - `motion-transfer`：保留动作、运镜与镜头节奏，重绘整体画面与环境。
3. **人物/换脸前必须运行 `detect_people`**：对可见真实人脸执行 `object-swap` 前，必须在精确目标区间运行 `detect_people`，实际查看返回的编号人脸图，再准确绑定 `plan.targets[].people` 与 `peopleAnalysisId`。严禁猜测人物编号或去掉人脸控制来绕过报错。
4. **严格按角色映射参考图**：所有待替换的人物、商品、道具或服装参考图必须放入 `plan.subjects`（`motion-transfer`）或 `plan.targets`（`object-swap`）。`plan.place` 仅限纯场景/环境参考图（`motion-transfer`），绝不可把商品或道具放进 `plan.place`。
5. **扣费前先报价并获明确确认**：云端 MCP 发起付费任务没有编辑器弹窗确认卡。提交前必须用完整计划入参调用 `estimate_generation({ tool: "submit_video_remake", ... })`，向用户清晰披露复刻区间/时长、分辨率、预估积分及自动切换渲染器的可能权衡，**停下等待用户明确确认后再提交**。对结果不确定的已提交任务，先查状态或用 `recover_video_remake` 核实，切勿盲目重复提交。
6. **草稿定稿规则**：若用户选择了 `480p` 草稿预览，待草稿完成并经用户确认后，7 天内使用 `submit_video` 传入 `fromDraft`（指向已完成的草稿 `assetId`）升级定稿为 `1080p`，不要直接重跑一遍 `1080p` 的 `submit_video_remake`。
7. **追踪进度并核验像素**：使用 `track_progress({ target: "generation", ... })` 追踪 `jobId`。交付前对比源视频与复刻成品在关键切点、转身和遮挡处的真实画面帧。若 `detect_people` 或 `submit_video_remake` 失败、超时或局部效果不理想，如实报告具体阻塞或受影响段落，绝不尝试编造本地脚本或降级替代方案。
