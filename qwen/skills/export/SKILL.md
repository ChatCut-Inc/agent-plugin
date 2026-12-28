---
name: "导出视频"
version: "2.1.0"
name_en: "export"
name_zh: "导出视频"
description: "按需导出成片、音频或字幕文件。"
description_en: "Export requested deliverables from ChatCut Desktop and verify local files."
description_zh: "按需导出成片、音频或字幕文件。"
user-invocable: "false"
displayName: "导出视频"
---

# 导出与交付

普通剪辑交付可编辑时间线。用户明确要求导出时，核对目标项目、时间线、区间、格式和输出位置。覆盖已有文件前先征得同意。

按当前桌面端的 `export` 或 `use_chatcut` 接口提交，使用返回的任务编号，通过 `track_progress` 的 `target: "export"` 查询结果。超时先核对已有任务，避免重复渲染。保留失败和取消原因。

完成后检查本机实际文件、大小和可读性。视频再核对时长及关键画面。字幕或工程交换文件要说明丢失内容及兼容性警告。报告输出路径和可继续调整的项目，未能核实文件时明确说明。
