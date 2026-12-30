---
name: "视频特效"
version: "2.1.0"
name_en: "shader-gen"
name_zh: "视频特效"
description: "为画面添加特效、转场与调色。"
description_en: "Apply transitions, masks, LUTs and editable effects in ChatCut Desktop from Qwen Work."
description_zh: "为画面添加特效、转场与调色。"
user-invocable: "false"
displayName: "视频特效"
---

# 桌面端特效和调色

先按 `chatcut-plugin-basics` 核实项目。读取目标片段、相邻素材余量、已有调色和关键帧，明确要处理的范围。

- 用 `browse_library` 查找内置或已有特效、调色预设、转场。根据返回的真实 ID 和 `edit_item` 的当前参数绑定到目标片段。已有设置尽量保留。
- 用户提供的本地 `.cube` 调色文件可用 `push_asset` 导入。检查项目是否已有对应素材，绑定后核对强度和颜色。
- 如需自定义特效，先读桌面端的 `create-pixel-processor`。按其当前规范在项目目录编写本机源码，通过 `push_asset` 导入 `pixel-effect` 或 `pixel-transition` 并保留源文件。读回素材后再应用到时间线。图文叠加按 `create-motion-graphics` 处理。
- 核对合成画面，检查转场首尾、中间帧和裁切边缘。接口不足时说明缺少的操作和已完成的部分。
