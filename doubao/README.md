# ChatCut for Doubao Work (豆包工作)

The Doubao Work package is a single Skill, **ChatCut 视频剪辑专家** (`chatcut-video-editor`, version **1.0.9**). It lets Doubao Work edit videos in **ChatCut Desktop** on the user's own computer: talking-head videos, vlogs, explainers and product videos with cuts, captions, transitions, music, motion graphics and generated media, keeping an editable multitrack timeline that can be exported. The Skill is written in Chinese for Doubao Work users.

## Connection

- ChatCut Desktop, not the hosted Web plugin. Project changes appear in ChatCut Desktop; the Skill does not return Web editor links or use the hosted ChatCut connector.
- Doubao Work starts a local STDIO connector named `chatcut_desktop` together with the Skill. The connector runs the official `@chatcut/cli` npm package (`chatcut mcp`), which bridges directly to the running ChatCut Desktop when installed and falls back to a graceful degraded-mode handshake (`chatcut_desktop_status` and `chatcut_setup_guide`) instead of exiting with `-32000: Connection closed` when Desktop is missing, unopened, stale after uninstall, or updating. For reference, the connector configuration is:

  ```json
  {
    "mcpServers": {
      "chatcut_desktop": {
        "command": "npx",
        "args": ["-y", "@chatcut/cli@0.1.5", "mcp"],
        "env": {
          "CHATCUT_MCP_CLIENT": "doubao"
        }
      }
    }
  }
  ```

  It needs Node.js 18 or newer and no required environment variables (`CHATCUT_MCP_CLIENT: "doubao"` is optional for analytics attribution, and mainland China hosts can configure `https://registry.npmmirror.com` as the primary npm registry). Users do not enter this configuration, and the Skill tells the agent not to ask them to.
- The Skill calls the editing and generation tools exposed directly by `chatcut_desktop` via `tools/list` (starting with `get_active_project`). When the connector is in degraded mode (`tools/list` exposes `chatcut_desktop_status` / `chatcut_setup_guide`), the Skill queries `chatcut_desktop_status` to guide install, first launch, or connector reconnect instead of mistaking degraded mode for a connected Desktop. The retired `get_guidelines` / `execute` wrapper facade is no longer used.

## Install and connect

From the Skill's own instructions:

1. In Doubao Work's sidebar, open **Plugins · Skills** (插件 · 技能) → **Plugins** (插件), search **ChatCut** and open it, select **Install** (安装) on its ChatCut connector, then **Use in chat** (在对话中使用). The listing binds the `chatcut_desktop` connector to this Skill, and Doubao Work starts it when a task begins.
2. Ask for a video edit. If ChatCut Desktop is missing, the Skill installs the official build for the computer from `https://api.chatcut.io/desktop/download/...`: macOS 13 or newer (Apple Silicon or Intel) or Windows x64. On macOS it verifies the disk image, code signature and notarization before installing. Linux is not supported.
3. If ChatCut asks you to sign in, do it in the ChatCut window. The Skill never asks for passwords, verification codes or tokens.
4. If the connector started in degraded mode (before Desktop was installed or opened once) or failed to start on an older connector config, the agent installs/opens Desktop as needed and asks you to retry/reconnect the ChatCut connector once in Doubao Work, then continues the original request. The connection counts as working only after a successful `get_active_project` call (with full Desktop editing tools loaded) inside the Doubao Work task.

## Package contents

```text
skills/chatcut-video-editor/SKILL.md                     Skill instructions (Chinese)
skills/chatcut-video-editor/agents/openai.yaml           Display name, default prompt, chatcut_desktop dependency
skills/chatcut-video-editor/references/macos-install.md  macOS install verification
```

The Skill ZIP has the `chatcut-video-editor/` folder at its root:

```sh
cd doubao/skills
zip -r /path/to/chatcut-video-editor-doubao-1.0.9.zip chatcut-video-editor
```

Store listing material, build archives and the connector's source are not part of this folder; the connector is published on npm as `@chatcut/cli` (`chatcut mcp`).

## Known limitations

- `@chatcut/cli@0.1.5 mcp` is verified end-to-end on macOS Apple Silicon (connected 58-tool passthrough + degraded mode) and Windows 11 x64 (clean and stale-launcher degraded modes) via `registry.npmmirror.com`. Native Doubao Work client verification after the backend connector update is still pending.
- The Skill cannot attach a missing connector to a running task. If the connector is ready but the task still has no ChatCut tools, the agent suggests at most one new task and otherwise reports the problem.
- Not supported: live screen or camera recording, editing Premiere Pro, DaVinci Resolve or Final Cut Pro projects directly, and publishing or scheduling to social platforms.
- Paid generation needs a description of the job and explicit confirmation first.
- Agents running inside ChatCut Desktop use Desktop's built-in Skills instead of this one.

## License

The package has no separate license file; see the repository [LICENSE](../LICENSE).

Support: [chatcut.io](https://chatcut.io).
