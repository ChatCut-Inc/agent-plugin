# ChatCut for DeepSeek Harness (`dsh`)

Connect [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) directly to local **ChatCut Desktop** so your agent can import local footage without uploading raw files, cut talking-head videos, add captions and editable motion graphics, recreate viral videos, generate AI media, and export editable timelines.

## Install

### Option 1: One-click via `dsh-market`

Open **Plugins / Market** inside DeepSeek Harness (`dsh-market`), search for **ChatCut** (`ChatCut-Inc/agent-plugin`), and click **Install**.

### Option 2: DSH CLI

```sh
# Web profile
dsh plugin --profile web add github:ChatCut-Inc/agent-plugin

# Headless profile
dsh plugin --profile headless add github:ChatCut-Inc/agent-plugin
```

No build scripts (`allowBuilds`) and no frontend rebuild are required.

## How it works

The root `package.json` declares `dsh.bundle.patch` pointing to `./cordis.patch.yml`, which inserts two official in-box DSH plugins:

1. **`chatcut-desktop-mcp` (`@deepseek-ai/dsh-mcp-client`)** — launches `dsh/scripts/mcp-launch.mjs` over stdio with `serverName: chatcut_desktop` (tools register as `mcp__chatcut_desktop__*`, e.g. `mcp__chatcut_desktop__get_active_project`).
   - When ChatCut Desktop is already installed on macOS, Windows x64, or Linux x64, it spawns Desktop's local `chatcut-mcp` launcher directly with zero network overhead.
   - When ChatCut Desktop is not yet installed or opened, it starts immediately in graceful degraded mode (`chatcut_desktop_status` + `chatcut_setup_guide`) so DSH boot never hangs or fails.
2. **`chatcut-desktop-skills` (`@deepseek-ai/dsh-skill-filesystem`)** — mounts `dsh/skills/chatcut-desktop/SKILL.md` with `includeDefaultRoots: false` so DSH gets Desktop onboarding and editing workflow guidance without duplicating `~/.dsh/skills`.

## Installing ChatCut Desktop

If ChatCut Desktop is not installed yet, ask your DSH agent to install ChatCut, or run the official installer:

```sh
# macOS 13+ or Linux x64 (glibc)
curl -fsSL https://chatcut.io/install.sh | CHATCUT_INSTALL_SOURCE=dsh sh
```

```powershell
# Windows 10+ x64 (PowerShell)
$env:CHATCUT_INSTALL_SOURCE='dsh'; irm https://chatcut.io/install.ps1 | iex
```

See [chatcut.io/desktop](https://chatcut.io/desktop) for details.
