---
name: known-errors
skill_type: mcp_interface
description: "排查并恢复 ChatCut 云端 MCP 工具报错、时间线写入冲突、失效 ID、素材未就绪、付费/权限拦截与导出阻塞。TRIGGER: 工具报错、写入被拒绝、轨道重叠、项目打不开、素材未就绪、导出失败、鉴权错误、troubleshoot error, rejected mutation, stale id, export blocked. SKIP: 正常无报错的常规创作请求或与 ChatCut 无关的故障。"
allowed-tools:
  - list_projects
  - read_project
  - target_project
  - get_editor_url
  - preview_timeline
  - inspect_item
  - browse_assets
  - inspect_asset
  - read_diagnostic_evidence
  - track_progress
  - track_export
  - report_user_friction
---

# 常见报错与恢复（千问助手）

以当前连接器实际暴露的 MCP 工具 schema 与返回的结构化错误信息为唯一权威依据；不要凭记忆重试旧字段或旧工具名。

## 一、时间线与素材写入被拒

- **同轨重叠冲突**：不要强行覆盖或静默删除原有片段。先判断内容属于顺序衔接还是层叠叠加，选择可用高轨或调整时间区间；若涉及取舍冲突，向用户确认保留哪一段。
- **锁定轨道或过期 ID / 版本冲突**：先用 `preview_timeline`、`inspect_item` 或 `browse_assets` 刷新受影响的局部状态，拿到最新 ID 与修订号后再重试，不复用旧缓存。
- **参数校验错误**：仅修正报错指出的字段或事务结构，保留无关项目状态；不要连续用相同非法参数重试。

## 二、素材导入与云端就绪

- 千问助手为纯云端环境，遵循 `asset-import`：检查 `browse_assets` 后通过 `import_media({ action: "create_session" })` 提供网页上传链接，不使用本地脚本或桌面端专用导入工具。
- 若已有真实 `assetId`，元数据和时间线排布无需盲等上传完成；仅在工具明确要求云端字节（如转录、远程帧检查、云端渲染）时用 `track_progress` 核查状态。
- 一次有依据的恢复后仍报同一错误时，停止循环并向用户清晰说明原因与下一步建议。

## 三、AI 生成、MG 与鉴权/额度拦截

- **MG 制作**：千问助手通过 `create_motion_graphic_from_code` 与 `edit_asset` 直接编写/修改可编辑 JSX，不存在服务端生成 MG 的旧工具；如代码校验失败，根据返回的语法或契约报错修正 JSX 后重试。
- **内容审核与付费/额度拦截**：保留原始产品语义向用户说明原因（清理掉底层供应商内部标识与原始接口地址），不自动重复扣费重试，也不私自切换模型绕过套餐限制。
- **账号授权与项目访问失败**：先核对精确的 `projectId`（可用 `list_projects` 查证），并确认千问助手已授权的 ChatCut 账号与浏览器登录账号一致；遇到 401/403 提示用户重新完成授权后再继续。

## 四、核验与导出恢复

- 写入成功不等于视觉合格；需要确认画面时按 `verification` 查验合成帧。
- 导出进度一律使用 `track_export` 查询。若云端导出因素材缺少远程字节被阻塞，引导用户按 `asset-import` 补传或等待同步；必要时可调用 `read_diagnostic_evidence` 辅助定位真实故障原因，切勿向用户暴露内部凭据或原始系统堆栈。
