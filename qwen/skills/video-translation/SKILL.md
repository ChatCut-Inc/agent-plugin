---
name: "视频翻译"
version: "2.1.0"
name_en: "video-translation"
name_zh: "视频翻译"
description: "翻译配音与字幕，制作多语言视频。"
description_en: "Translate or dub a local video with source and target text review, optional lip sync and explicit cost approval in Qwen Work."
description_zh: "翻译配音与字幕，制作多语言视频。"
user-invocable: "false"
displayName: "视频翻译"
---

# 视频译制与配音

用户只要字幕时按 `transcription` 处理。需要配音或口型同步时，先按 `chatcut-plugin-basics` 核对本机素材、范围、语种、声音和肖像使用权。告知所选片段将交给生成服务处理并获得授权。使用千问原生提问或普通对话，遵循 `widget-forms`。

## 准备和审核

1. 查阅桌面端 `video_translation` 的实时参数。用 `action: "list_languages"` 核对支持的语种。确认用户希望只换声音还是同步口型。默认使用当前集成译制流程。
2. 将 `sourceAssetId` 和 `targetLanguage` 交给 `action: "prepare"`。保留 `taskId`，用 `action: "get"` 读取准备状态和 `revision`。中断后先查原任务。准备完成时得到的是草稿。
3. 向用户展示完整的原文和译文供核对，特别注意名字、数字、专有名词和说话人。口型同步前等待用户确认或提供更正，保留逐句对应关系和时间码。不要把内部 ID、标记和提示词当作台词。
4. 修改时对同一个 `taskId` 使用 `prepare`，带上 `expectedRevision`。仅修改译文时提交 `targetTranscriptSrt`。更正原文时同时提交 `sourceTranscriptSrt` 和对应译文。重新读取最新草稿、报价和版本，确认更改。

## 付费与交付

通过 `get` 获取 `generationCreditEstimates`，按本次的声音和口型选项展示实际报价、范围和文本版本。外部工具可能直接扣费，须在千问中取得用户明确同意。报价缺失、方案有变或用户未确认时暂停生成。用户明确选择其他引擎时按桌面端实时指南重新核实其支持范围和报价。

获准后向 `action: "generate"` 传入已确认的 `taskId`、`revision` 和 `audioOnly`。仅配音时为 `true`，同步口型时为 `false`。任务超时先查原任务，避免重复扣费。按返回的任务编号检查结果，核实译制视频时长、配音和口型。保留原片，只按用户要求替换时间线或导出。
