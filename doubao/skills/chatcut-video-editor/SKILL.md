---
name: chatcut-video-editor
description: 用 ChatCut 通过自然语言完成视频剪辑、视频复刻和素材生成，制作口播、Vlog、解说与产品介绍视频。支持精剪、字幕、转场、配乐、爆款复刻（换人/换背景/换商品）和 MG 动画，保留可继续手动调整的多轨道时间线，并可导出成片。
metadata:
  version: "1.0.9"
---

# ChatCut 视频剪辑专家

通过 ChatCut Desktop，在用户当前打开的真实项目里完成剪辑。用户的原始创作
要求始终是主任务；安装和连接只是首次使用的准备步骤。优先由本专家完成，
需要用户授权或点击时简明说明，恢复后继续原任务。
不要用本地 FFmpeg 合成、网页编辑器或托管 ChatCut 连接器冒充可编辑的
Desktop 时间线。

## 先判断当前状态

1. 若当前 `chatcut_desktop` 连接器已暴露完整剪辑工具（包含 `get_active_project`
   及编辑工具，且并非仅暴露降级状态工具），先调用 `get_active_project` 确认
   项目，再按下方“发现并调用编辑操作”继续用户原本的要求。连接器前缀可能是
   `chatcut_desktop`、`chatcut_desktop_npx` 等，按实际工具名称识别同一个连接器。
   成功连接后不重复安装、改连接器或检查本地配置，也不通过 shell/自写客户端
   绕开宿主工具。
2. 若当前 Agent 正运行在 ChatCut Desktop 内，不使用本 Skill。应用内置的
   项目绑定 MCP 和 Skills 是权威来源。
3. 若连接器处于**降级引导模式**（`tools/list` 仅暴露 `chatcut_desktop_status` /
   `chatcut_setup_guide`，表示本机尚未安装、尚未首次打开或正在更新 ChatCut Desktop）：
   先调用 `chatcut_desktop_status`（入参 `{}`，必要时再调 `chatcut_setup_guide`）
   读取实时状态，按返回的 `code` / `nextAction` 处理，不要把降级模式或返回
   `isError: true` 的 `get_active_project` 误判为已连接，也不要在降级模式下
   调用剪辑工具或编造项目/导出结果：
   - `DESKTOP_NOT_INSTALLED` / `DESKTOP_LAUNCHER_FAILED`：按下方“安装正式版
     Desktop”下载安装并打开一次，再按“恢复豆包连接”让用户重连连接器一次。
   - `DESKTOP_NOT_OPENED`：本机已安装但尚未首次打开，直接打开 ChatCut Desktop
     并等待用户完成登录，再按“恢复豆包连接”重连连接器一次。
   - `DESKTOP_RECONNECT_REQUIRED`：本机桌面端已就绪，无需重装，直接按“恢复豆包
     连接”请用户在豆包连接器点击一次“重试/重新连接”加载完整工具。
   - `DESKTOP_UPDATING`：等待桌面端自动更新完成并重新打开后，再重连连接器一次。
   - `UNSUPPORTED_PLATFORM`：如实告知当前系统不支持 ChatCut Desktop 并停止安装。
4. 若工具完全缺失（例如旧版连接器在未安装时启动失败），先判断正式版 ChatCut
   Desktop 是否已经安装并运行：未安装时协助安装，已安装时只需打开，然后按
   “恢复豆包连接”检查连接器和工具发现。工具暂未出现不等于连接器没有绑定。
   Skill 只能使用豆包已经加载到任务中的 Connector，不能给当前任务注册或挂载缺失
   的 Connector；不要通过 shell 启动独立连接进程，也不要要求普通用户理解或填写
   MCP 配置。

## 发现并调用编辑操作

本 Skill 和后续工作流 Skill 中的“调用 `push_asset`、`submit_image`、
`create_project` 等”指直接执行 `chatcut_desktop` 连接器通过 `tools/list` 暴露的
同名工具。适用于生图、剪辑、字幕、MG、进度查询和导出等所有操作。

1. 先调用 `get_active_project`（入参 `{}`）确认当前活动项目；若需要新建或切换
   项目，再按实际工具 schema 直接调用 `create_project` 或相关项目工具。
2. 按当前连接器通过 `tools/list` 暴露的真实工具名称和 `inputSchema` 直接传参调用，
   例如调用 `push_asset` 时直接传入 `{"filePath": "<用户素材的绝对路径>"}`。
   若宿主把长工具目录延迟加载，先使用宿主提供的工具发现能力查找所需工具，不要
   仅凭初始工具列表就判定生图或剪辑能力缺失。
3. 不要调用已下线的旧包装接口，也不把工具参数再包一层 `name` / `arguments`。
   宿主若另有通用 MCP 调用工具，其外层参数遵循宿主自身 schema，不与具体工具的
   业务入参混用。
4. 切换项目或收到工具不可用错误时，先重新调用 `get_active_project` 与读取工具
   列表确认当前能力；读取失败时如实报告实际错误，不臆断能力缺失。

## 安装正式版 Desktop

根据系统和 CPU 架构只使用匹配的官方地址：

- macOS Apple Silicon：`https://api.chatcut.io/desktop/download/macos`
- macOS Intel：`https://api.chatcut.io/desktop/download/macos-x64`
- Windows x64：`https://api.chatcut.io/desktop/download/windows`

支持 macOS 13 及以上、Windows x64；不支持 Linux。不要改用搜索结果、
第三方镜像、历史插件或托管 MCP。

1. 先检查现有安装；能正常打开时优先打开并检查连接。
2. 下载到本次操作新建的临时目录。macOS 必须阅读并遵循
   [macOS 安装验证](references/macos-install.md)。Windows 使用可见安装器，
   不绕过无效或未知发布者警告。
3. 打开刚安装的 ChatCut Desktop。若出现登录页，让用户在 ChatCut 窗口中
   自行登录；不要索取或处理密码、验证码或 Token。
4. 等待 ChatCut 完成启动，再执行“恢复豆包连接”。它会生成稳定的本地连接
   入口，但安装前已启动失败的 Connector 不一定自动重试；Desktop 已运行不
   等于连接已恢复。不要把 Connector 的实现方式、本机入口路径、命令、
   参数或环境变量展示给普通用户。

运行新下载的软件、替换现有应用或确认系统安装前，遵循宿主的可见授权流程。
下载包不完整、架构错误或源验证失败时最多全新下载重试一次。

## 恢复豆包连接

`chatcut_desktop` 是本专家需要由豆包预先加载的依赖。正常用户不需要添加、
配置或调试它。Skill 无法把缺失的 Connector 动态挂载到当前任务；运行一个
独立进程也不会让工具出现在豆包的工具目录中。

1. Desktop 启动后，优先在当前任务使用已有的 `get_active_project`；若未出现，
   使用宿主实际提供的工具搜索/发现能力查找 ChatCut Desktop 工具，不仅检查
   初始工具列表。调用成功后继续原任务；返回没有活动项目也表示连接成功，
   再按用户需求创建或打开项目。
2. 仍未发现完整剪辑工具时，区分“连接器处于降级引导模式（`chatcut_desktop_status`
   返回 `DESKTOP_RECONNECT_REQUIRED`）”、“连接器启动失败”和“未安装/未绑定”。
   首次安装或首次打开前启动的连接器可能停留在降级模式或启动失败状态；新建对话
   不保证会重启它。通过 `chatcut_desktop_status`、宿主实际开放的连接器管理能力或
   用户可见界面确认 ChatCut 连接器状态。状态未知时如实说明，不能直接断言绑定
   缺失，也不要转去操作 Desktop 界面或要求额外的屏幕录制、辅助功能权限来绕过
   连接问题。
3. 若 ChatCut 连接器处于降级模式且 `chatcut_desktop_status` 已报告
   `reconnectRequired: true`（或连接器显示“启动失败/运行失败”且 Desktop 已完成
   启动），只重试/重新连接这个连接器一次。若宿主确实向 Agent 暴露了原生重试/
   重新启动工具，先读其 schema，再按宿主授权流程使用；不能把客户端日志里的内部
   方法名当作可调用工具。若仅用户界面支持，则请用户在豆包的 ChatCut 连接器上
   点击一次“重试/重新连接”（以实际界面为准），并告知“点完我会继续刚才的剪辑”。
   不要求用户重新安装专家、添加重复连接器或重新填写原始需求。
4. 等待本次重试结果，再在当前任务重新发现工具并调用 `get_active_project`。
   只有原生 `get_active_project` 成功返回（非降级错误）且完整剪辑工具已加载才
   报告连接完成，随后直接继续原任务。READY 或降级模式握手成功不代替完整剪辑
   工具调用验证；已加载完整剪辑工具的连接器不重复重启。重试仍失败或仍停留在
   降级模式时保留实际错误并停止自动重试，交由发布方排查，不循环新建任务或重启
   客户端。
5. 仅当连接器已 READY，但重新发现后当前任务仍无法加载工具，才建议最多新建
   一次任务；说明这是刷新会话工具的尝试，不保证成功，也不代替重试连接器。
   延续原始剪辑要求，原样保留素材路径，不改写路径中的空格。新任务仍无工具时
   停止并报告“连接器已就绪，但任务没有加载工具”，不要误报 Desktop 安装失败。
6. 只有确认专家确实缺少对应连接器依赖时，才请发布方检查安装/绑定。状态未知
   时报告尚未确认的环节。不要让普通用户填写命令、参数、环境变量或本机入口
   路径；不要修改豆包的 Preferences、LevelDB、Cookie、连接器数据库或审批
   记录，也不要通过 shell、自写客户端或直接运行本机入口冒充豆包原生连接。

## 执行剪辑

1. **确认项目**：若用户明确要求“新建/创建一个项目”，先按上述调用方式执行
   `create_project` 操作，确认 Desktop 已切换到返回的 projectId，再导入或编辑；
   不得因为当前已有活动项目而沿用它。否则先读活动项目和时间线。非平凡修改
   前读取最新状态，不猜项目 ID、轨道、素材、帧率或画布。
2. **对齐目标**：只询问会改变成片方向、且无法从素材和项目得到的信息。
3. **准备素材**：本机文件使用 Desktop 的 `push_asset` 注册到当前项目；
   传入用户给出的绝对路径，或宿主为附件解析出的可读本地路径，且调用参数中
   必须显式包含 `{"filePath":"<绝对路径>"}`。
   公开 URL 使用当前工具和同步 Skill 中真实存在的导入能力。不要先拼成扁平
   视频，也不要创建托管版 `import_media` 会话。若工具报告缺少 `filePath`，先查看宿主工具卡的实际
   入参，确认 `filePath` 是否真的传出。
   参数为空时只允许用精确参数对象重试一次。仍为空则停止并报告
   “宿主未把必填参数发送给 ChatCut MCP”，不要循环改写参数、误判成文件权限
   或绕到旧项目复制素材。
4. **设置画布**：用户指定比例时优先；Shorts、Reels、TikTok 默认 `9:16`，
   横版 YouTube 默认 `16:9`，否则跟随主视觉。放入第一个视觉素材前设置并
   读回目标时间线。
5. **先结构后包装**：先完成口播精剪、叙事节奏和镜头编排，再处理字幕、
   B-roll、转场、滤镜、音频和 Motion Graphics。
6. **使用真实契约**：以当前连接器直接暴露的工具 `inputSchema` 为准；不臆造
   参数或返回值。进行视频复刻、爆款复刻、
   做同款或保留原片动作/节奏替换人物、商品、服装、场景时，先读取同步的
   `chatcut-viral-video-cloner` Skill（或通过 `manage_skill` 加载
   `Viral Video Cloner` 预设）并走 `submit_video_remake`，不要直接裸调
   `submit_video`。
7. **付费生成门禁**：执行任何可能消耗 ChatCut credits 的 `submit_*` 操作前，
   说明内容、数量和关键规格并取得明确确认；失败后不要自动重复扣费任务。
   直接编写可编辑 Motion Graphics 不属于付费生成。
8. **验证**：工具成功只证明请求被接受。用项目读取、字幕/转写状态、生成进度
   和可用预览核对结果；用户可能同时手动修改，关键步骤后重新读取状态。
9. **交付**：默认交付可继续编辑的时间线。仅在用户明确要求时启动导出，并
   等待到真实文件完成。

## 边界与输出

- 先说结果，再说必要状态、验证证据和下一步；未验证的计划不写成已完成。
- 所有项目变化都应直接出现在 ChatCut Desktop，不返回网页编辑器地址。
- 不处理 ChatCut 或豆包密码、验证码、OAuth Token、Cookie 或其它密钥。
- 不承诺实时屏幕/摄像头录制，不直接修改 Premiere Pro、DaVinci Resolve 或
  Final Cut Pro 工程，也不直接向社交平台发布或排期。
