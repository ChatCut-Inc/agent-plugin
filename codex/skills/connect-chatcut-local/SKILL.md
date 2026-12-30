---
name: connect-chatcut-local
description: "Use for local video editing in ChatCut Desktop from Codex, including setup, captions, motion graphics, reference video remakes and exports."
---

# Edit in ChatCut Desktop

Keep the user's request, references and selected project across setup. An explicit Web project belongs on the existing Web connection (`chatcut` from `chatcut@chatcut-inc`). Never transfer a project or upload media to switch surfaces implicitly.

1. Use the available `chatcut_desktop` connection. Call `get_active_project` with `{}`. A successful `surface: "desktop"` confirms local access. A null project means there is no selection. Ask about ambiguous targets before changing anything. Sign in inside Desktop for account features.
2. If only `chatcut_desktop_status` and `chatcut_setup_guide` are present, check status. When Desktop is missing, explain that this plugin needs the local app and offer the [official setup guide](https://chatcut.io/desktop). Get permission before installing or opening it. If updating, let the update finish. On `DESKTOP_RECONNECT_REQUIRED`, reload the connection and repeat the read. Do not reinstall a working app or silently switch to Web.
3. If tools are still missing, confirm the session can run commands on that computer. With permission, run `CHATCUT_MCP_CLIENT=codex_app npx -y @chatcut/cli@0.1.6 connect --no-install --json` (PowerShell uses `$env:CHATCUT_MCP_CLIENT='codex_app'` before `npx.cmd`). Check the returned Desktop verification. Use the same client and version for `tools list --json`, `tools describe <name> --json` and `tools call <name> --args-file <file> --json`. Preserve the original error if blocked.

Follow the connected Desktop's live instructions and bundled skills. Use `use_chatcut` when offered. Import only requested local files via the Desktop media API or `push_asset`. For generative remakes read `chatcut-viral-video-cloner` first. Get explicit approval for any quoted spend. Inspect the edited timeline and relevant frames. Deliver the editable project in Desktop, and verify the local file before reporting a requested export as complete.
