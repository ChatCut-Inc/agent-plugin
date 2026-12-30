---
name: "导入素材"
version: "2.1.0"
name_en: "asset-import"
name_zh: "导入素材"
description: "将本地或对话中的素材添加到 ChatCut 项目。"
description_en: "Import selected, locally readable files into the active ChatCut Desktop project."
description_zh: "将本地或对话中的素材添加到 ChatCut 项目。"
user-invocable: "false"
displayName: "导入素材"
---

# 导入本机素材

先按 `chatcut-plugin-basics` 确认目标项目。用 `browse_assets` 检查是否已有同一素材。只访问用户指定的文件，不扫描无关目录。

1. 确认 ChatCut 在同一台电脑上能读取原片。附件名、云端链接和远程沙箱路径不能直接作为本机路径。需要时请用户选择本机文件，或经同意把附件保存到稳定的项目目录。
2. 按桌面端的实时接口，通过 `push_asset` 传入绝对路径，或使用 `use_chatcut` 提供的导入操作。保留原始媒体和可编辑图层。导入后不要删除或移动源文件。
3. 用返回的素材 ID 核对类型、时长和就绪状态。失败或超时先读回素材库，再处理路径和权限问题。转录、生成等可能向服务端发送素材的操作需另外说明用途和范围。
