---
name: create-motion-graphics
skill_type: mcp_interface
description: "在 ChatCut 云端项目中直接编写、修改与编排可编辑的 JSX Motion Graphics（MG 动画）素材，包含风格参考浏览、Design Style 绑定、字体检索、可编辑属性声明、时间线定位与合成帧核验。TRIGGER: 做 MG 动画、制作信息动画、动态字卡、标题卡、数据图表动画、修改已有 MG 文案或颜色、motion graphics, animated graphic, title card, kinetic graphic. SKIP: 仅为原片加滤镜/转场/调色（转 shader-gen）、生成写实 AI 视频镜头（转 video-gen）或普通语音字幕（转 transcription）。"
allowed-tools:
  - read_project
  - preview_timeline
  - inspect_item
  - browse_assets
  - inspect_asset
  - browse_library
  - manage_design_style
  - manage_template
  - search_fonts
  - create_motion_graphic_from_code
  - edit_asset
  - edit_item
  - edit_track
  - track_progress
---

# Create Motion Graphics（制作可编辑 MG 动画）

执行前先遵循 `chatcut-plugin-basics` 确认目标云端项目。千问助手通过 `create_motion_graphic_from_code` 直接创建可编辑 JSX 素材、通过 `edit_asset` 更新已有 MG 源码，并用 `edit_item` 编排到时间线。请始终内联传入完整 JSX 源码，不依赖本地临时文件。

## 一、设计前先确认视觉风格与参考实例

### 1. 浏览并确认视觉方向
- 优先复用项目已确认的 Design Style 或用户提供的品牌规范；详情未知时调用 `manage_design_style({ action: "get" })`。常规改字或微调位置无需重选风格。
- 需要新视觉方向时，先调用 `browse_library` 的 `references: { view: "style-overview" }`，跟随 `nextOffset` 完整读取所有编号联系表（`list_presets` 仅是旧子集，不能替代）。口播视频应结合文字稿与代表画面帧来筛风格。
- 方向未定前，精选最多 6 个差异明显、契合当前画面与主题的候选并读取其 `hero` 部分；在千问对话中展示清晰的名称与 `heroPreview.url`（视对话能力而定，并保留每个候选与真实参考 ID 的映射，附带“其他偏好/换一批”选项），等待用户选定后再应用风格并批量生产（除非用户已明确风格或授权代选）。

### 2. 应用选定风格与字体规划
读取所选代表项的 `summary`、`hero` 和 `members`，按其 `designStyleAction` 调用 `manage_design_style`：
- `apply_preset`：直接传入 `presetId`；
- `apply`：复用返回的 `designStyleId`；
- `create`：仅独立参考需要新建用户风格；保存调色板、字体、可复用规则、`designSpec.referenceSources: [{ id }]`，并将单张 `heroPreview.url` 同时保存到 `thumbnailUrl` 与 `designSpec.images: [{ role: "style reference", url }]`，传 `applyToProject: true`。

应用后调用 `manage_design_style({ action: "get" })` 获取最新完整规范。参考图仅用于视觉学习，不可直接当背景素材嵌入或照抄示例文案。

按实际画面语言（含中英混排与数字）使用 `fontRecommendations["zh-Hans"]` / `.en`。需要补充或匹配字体时阅读 [references/font-matching.md](references/font-matching.md)。所有 MG 必须调用 `search_fonts` 并原样使用返回的规范 `fontFamily`（Google Fonts 或项目自定义字体），禁止把机器本地字体（如 `PingFang SC`、`Microsoft YaHei`、`Arial`、`Helvetica`、`system-ui` 等）作为主渲染字体。

### 3. 为不同信息形态匹配实例参考
在保持统一 Design Style 的前提下，按实际镜头和口播内容决定需要的 MG 形态（标题、引言、列表、图表、注释条等），并按 `nextReferenceSearch` 检索匹配实例：
- 先查同风格 `kind: "instance", styleId: "<UUID>"`；若无合适形态，去掉 `styleId`/`facets.style` 在全库按内容与 `facets.form` 检索；
- 读取选中项的 `parts: ["summary", "hero"]`，按需加 `motion` / `code`；代码模板可用 `manage_template`（`get` / `list_assets`）查看已保存属性（`inspect_asset` 仅用于当前项目素材，不用于目录 ID）。
- 为口播设计全新或大幅重构的叠加层时，阅读 [references/overlay-composition.md](references/overlay-composition.md)。

## 二、编写代码前先做四项联动决策

不要仅靠时间点盲写 JSX；先用 `preview_timeline({ views: ["viewer"] })` 查看目标画面帧，再做四项决策：

| 决策项 | 核心问题 | 产出 |
| --- | --- | --- |
| **Content（内容）** | 哪个核心观点/数据值得可视化？ | 精炼文案、数字或视觉事实 |
| **Timing（节奏）** | 何时入场、停留多久、何时退场？ | 匹配语速阅读时长与内部节拍 |
| **Form & Placement（形态与位置）** | 适合什么形态、画面哪块区域安全？ | MG 紧凑自然包围盒 + `edit_item` 定位 |
| **Background（背景）** | 叠加在原画面上，还是独立满屏转折？ | 默认透明叠加，仅全屏节拍用不透明背景 |

- 仅当内容与结构完全相同的复用组件（如系列章节标、统一徽章）才复用同一 MG 素材 + 单实例 `propertyOverrides`；不同功能形态应新建独立 MG 素材并共享视觉语言。
- 常规照片、产品图、纸张底纹与独立背景应作为单独的时间线媒体片段，用 `edit_item` 排层（缺失素材先走 `asset-import`），避免把整张设计塞进单个不透明 MG；仅在“图片填字/强同步内部遮罩”等必须内嵌场景下才通过 `image`/`video` 属性绑定当前项目真实 `assetId`（绝不写死外部 URL 或目录 ID）。

## 三、设计原则与文本排版安全

- **先定格，后动效**：先基于确认风格和参考实例完成定格帧（settled frame）排版，再设计入场与退场动效；严格遵守该风格的克制（硬切风格不乱加淡入弹跳，不无故套默认卡片外框）。
- **复合图形共坐标系**：人物、插画或需要精密衔接的组合图形，放在同一个 `<svg>` 共享坐标系与锚点中，不用零散绝对定位硬拼。
- **文本防碰撞与自适应换行**：可读文本使用 flex/grid、`gap`、`padding`、`maxWidth`、`lineHeight`、`whiteSpace: "normal"`、`overflowWrap: "break-word"`；为可编辑文本变长留余量，为缩放/位移/错峰动效留视觉净空，普通可读文字绝不重叠，避免给动态文本写死 `<br>`。
- **可编辑属性暴露**：所有可见文案、主辅配色、关键数值、可选字体、内嵌 `image`/`video` 均须声明为可编辑属性（支持 `text`、`number`、`color`、`boolean`、`select`、`font`、`image`、`video`），属性 key 与代码中的 `item.props` 严格一致。

基础组件结构：

```javascript
const Component = ({ item }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const props = item.props || {};
  const accentColor = props.accentColor;

  const rootStyle = {
    position: "absolute",
    inset: 0,
    backgroundColor: "transparent",
  };

  return <div style={rootStyle}>{/* content */}</div>;
};
```

## 四、Motion Graphic 代码硬契约（违规会导致运行崩溃）

1. **纯 JavaScript JSX**，禁止 TypeScript 语法。
2. **禁止 `import` 语句**：运行时已预注入 `React`、`spring`、`useCurrentFrame`、`useVideoConfig`、`interpolate`、`interpolateColors`、`Math`、`random`、`Easing`、`AbsoluteFill`、`Sequence`、`Series`、`Img`、`Video`、`Audio`。
3. **直接使用注入全局变量**，不通过命名空间访问。
4. **禁止 `export default`**，必须定义 `const Component = ...`。
5. **组件内禁止使用 `Sequence` 包裹**，统一用扁平帧驱动逻辑。
6. **JSX 属性中禁止内联复杂计算**，所有动态值须在 `return` 前预计算为变量。
7. **禁止未定义辅助函数**；颜色插值必须用复数 `interpolateColors`；自定义辅助函数须在文件内本地定义。
8. **`AbsoluteFill` 是组件而非样式对象**，不可展开进 style，也不可作为根节点（可用于内层）。
9. **根节点必须是 `<div style={rootStyle}>`**。
10. **`<Img>` / `<Video>` 来源必须来自 `image`/`video` 属性**，严禁硬编码 URL；无媒体时用图形、文字与 CSS 构建。
11. **从 `useCurrentFrame()` 取当前帧**，不要从 `useVideoConfig()` 取帧。
12. **局部自然包围盒**：组件接收 `({ item })`；素材 `width`/`height` 应紧贴 MG 可见内容自身（不要把局部叠加层做成全画布尺寸再硬塞坐标），根节点填满自身盒子（`position: "absolute"; inset: 0`），最终屏幕位置与缩放交由 `edit_item` 控制。全屏转折 MG 才使用时间线全画布尺寸。
13. **布局控制**：结构化文字优先 flex/grid；空间几何/描边/复合图形使用 SVG 或精确绝对定位。
14. **直接读取 `item.props`**：不要写 `props.key || "Default"` 或 `?? false` 兜底覆盖已声明的运行时属性值。
15. **完整属性 Schema**：声明匹配的可编辑属性，涵盖全部可见文本及主色/强调色。
16. **媒体属性判空渲染**：媒体属性保存当前项目完整 `assetId`，仅在 `item.props` 运行时值为真时渲染 `<Img>`/`<Video>`。
17. **默认透明背景**：若提供实色背景，暴露 `transparentBackground` 布尔属性。

## 五、创建、修改、上轨与合成帧验收

- **新建素材**：调用 `create_motion_graphic_from_code`，按当前 schema 传入内联 JSX、自然包围盒 `width`/`height`、匹配预期放置时长的 `duration`、清晰名称、描述与可编辑属性定义。
- **修改已有素材**：先调用 `inspect_asset({ assetId, includeCode: true })` 读取现有代码与属性，再用 `edit_asset` 传入完整替换源码，保留无关属性 key 与时间线关系。
- **放置与核验**：用 `edit_item` 放到目标高视频轨（优先显式矩形锚点：`left`/`right` 二选一、`top`/`bottom` 二选一 + `width`/`height`），随后通过 `preview_timeline({ views: ["viewer"], viewerFrames: [...] })` 批量采样入场与定格帧进行验收。
  - 对比定格帧检查文字清晰度、遮挡人脸/字幕区、换行溢出与多条 MG 视觉一致性；
  - 位置/尺寸问题先用 `edit_item` 调整，排版或渲染问题修改 JSX/属性后重新核验，直到合成帧确认合格再汇报完成。
