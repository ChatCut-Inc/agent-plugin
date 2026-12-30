---
name: motion-graphics
description: 在 WorkBuddy 中直接编写、修改并向 ChatCut Desktop 时间线放置可编辑 Motion Graphics（MG 动效、标题字卡、数据图表、产品演示动画），不消耗生成积分。
---

# ChatCut Motion Graphics 直写规范

## 核心契约（零积分直写，按实际工具列表调用）

在 WorkBuddy 中新建可编辑 MG 动效由本专家直接编写 React/JSX 源码并写入 ChatCut Desktop，**不消耗 ChatCut 生成积分**。调用前务必先核对当前连接器/CLI 实际暴露的工具列表（`tools/list` 或 `tools list --json`）与参数 schema，不要盲猜未暴露的工具名：

- **新建 MG**：读取桌面端的 `create-motion-graphics` 指南，在本机编写可编辑源码并通过 `push_asset` 或 Script Mode 的 `chatcut.media.import` 导入项目。先核对文件要求、尺寸、时长与可调属性。
- **修改已有 MG**：先读出原代码，再按对应工具（如 `edit_asset`）更新完整源码。
- **放置与排布**：调用 `edit_item` 放上时间线，调整起止帧、轨道位置、缩放和对齐；若素材库 `browse_library` 已有高度契合的可复用 MG，优先复用再微调。

## 设计与编码红线

1. 动手前先读目标时间线的分辨率、帧率、预定入点/时长、主讲人安全区和周边字幕位置，避免字卡遮挡人脸或底部字幕。
2. 先定好视觉层级、核心文案、定格构图、入场/强调/退场节奏和可编辑参数（如主标题、副标题、主题色、数值），再写代码。
3. **ChatCut 校验器强制要求**：
   - 调用 `useCurrentFrame()` 时通过 `useVideoConfig()` 读取 `fps`，用 `frame / fps` 计算秒数。在导入的 `properties` 中声明每个引用的可编辑属性。
   - 根容器禁止使用 `AbsoluteFill`，请使用按画布自适应缩放的根 `div`；
   - 禁止在顶层声明名为 `scale` 的局部变量（运行时保留名），请改用 `uiScale`、`boxScale` 等具名变量。
4. 叠加完成后通过 `read_project` 核对轨道与帧区间，并在支持时渲染预览帧或引导用户在 ChatCut 桌面端实时回放核验。

## 离线/沙盒交付要求

若当前环境无法连接本机 ChatCut Desktop（如无本机权限的评测沙盒），必须首段坦诚说明尚未写入真实项目，**严禁编造素材 ID 或假称已入轨**；同时直接交付一份开箱即可用的完整可编辑 React/JSX MG 源码（严格遵守根 `div`、无 `scale` 冲突、含完整动画时间点与 `properties` 定义），附上精确的入轨参数清单与连接 ChatCut Desktop（`https://chatcut.io/desktop`）后的一键执行步骤。
