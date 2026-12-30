---
name: shader-gen
description: "Apply editable effects, transitions, masks, color grading and LUTs to local footage in ChatCut Desktop from WorkBuddy."
user-invocable: true
---

# 视频特效、转场和调色

1. 先确认当前项目、时间线、目标片段和预期效果。转场要检查相邻两个片段的可用素材余量。读取片段现有效果和关键帧，保留无关调整。
2. 用 `browse_library` 查找内置或项目中的效果、转场和调色预设。按实时参数说明用 `edit_item` 应用到目标片段，采用工具返回的真实 ID。
3. 对用户指定的本地 `.cube` 文件，通过 `push_asset` 导入并核对素材 ID，再按当前调色接口绑定。已导入时复用已有素材。
4. 确需自定义处理时，读取桌面端的 `create-pixel-processor` 技能。只在用户授权的本机项目目录中编写可编辑源码。使用 `push_asset` 导入 `pixel-effect` 或 `pixel-transition`，保留源文件并通过 `edit_item` 应用。新建标题、图形或动画请用 `motion-graphics`。
5. 读回结果，检查效果前后和转场中间的实际合成画面。工具或授权不足时说明缺少哪一步，保留已完成的可编辑内容。
