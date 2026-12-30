---
name: "恢复创作"
version: "2.1.0"
name_en: "known-errors"
name_zh: "恢复创作"
description: "遇到连接或创作问题时帮助继续当前任务。"
description_en: "Diagnose ChatCut plugin tool failures, rejected mutations, unexpected response shapes, and blocked import, generation, or render operations."
description_zh: "遇到连接或创作问题时帮助继续当前任务。"
user-invocable: "false"
displayName: "恢复创作"
---

# Known Errors

Treat the active MCP tool schema and returned structured error as authoritative. Do not retry with remembered legacy payloads when the current manifest differs.

## Mutation Rejections

- On same-track overlap, do not force the write or silently delete the conflicting item. Decide whether content is sequential or layered, choose an available track when appropriate, or ask which item should win.
- On locked-track or stale-id failures, refresh the affected timeline scope and retry only with current ids and state.
- On validation errors, change only the rejected field or transaction shape; preserve unrelated project state.

## Connection, import and export

- Verify the local server and project using `chatcut-plugin-basics`. For account features check sign-in inside Desktop. Preserve the original error and retry only after correcting the failed step.
- For missing media, verify local file permissions and follow `asset-import`. For editable motion graphics, follow `create-motion-graphics` and check the current Desktop schema.
- Preserve provider errors. Never repeat paid generation blindly or silently switch models.
- Inspect actual frames using `verification`. For render errors, check the original task with `track_progress` and follow `export`.
