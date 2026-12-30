# ChatCut Desktop for Qwen Work (千问办公)

[中文说明](README_ZH.md) · [Quick start](README_EN.md) · [Connection checks](references/connector-readiness.md)

Edit local recordings, make motion graphics and create product videos in an editable ChatCut Desktop project. The kit uses Qwen Work's own questions and local file permissions. Use Qwen Work and [ChatCut Desktop](https://chatcut.io/desktop) on the same Mac (macOS 13+) or Windows x64 PC with Node.js 22+ and npx.

## Connect

1. Open Desktop. Check for `chatcut_desktop` in Qwen Work's connectors. If the kit or Desktop has already supplied a working local connection, use it.
2. If needed, [add a local stdio connector](https://docs.qwenwork.cn/features/connectors) using [.mcp.json](.mcp.json). Review the command before allowing it. The older market connector named `ChatCut` signs in to Web and can stay available for Web projects.
3. Ask Qwen Work to check `get_active_project`. A response with `surface: "desktop"` verifies access. No project selected is fine. If the host cannot see the server, see [CLI access](references/connector-readiness.md). Sign in inside Desktop for account features.

Start with the talking-head, motion graphics or product promo skill. Specify the files you want to edit. Local import uses the original files. Transcription or generation may send selected media to a service and generation may consume credits.

## Packaging

Keep `.qoder-plugin/plugin.json`, `.mcp.json`, `skills/`, `assets/` and the connection guides at the kit root. Follow relative links when preparing a standalone archive. The legacy package identifier `chatcut-video-editor-web` preserves the upgrade path. The display name, connection and workflow are for Desktop. This repository does not update installed marketplace connectors.
