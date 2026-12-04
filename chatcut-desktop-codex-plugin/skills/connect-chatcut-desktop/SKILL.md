---
name: connect-chatcut-desktop
description: "Install, download, open or connect ChatCut Desktop (安装 ChatCut), or start editing or recreating a video with it: edit or cut a video, add captions or subtitles, clean up a talking-head recording, or recreate a viral or reference video with the user's own footage (剪视频、加字幕、剪口播、复刻爆款、复刻视频、做同款). Reuse an existing Desktop connection and its bundled Skills. For existing Web projects or an explicit Web request, keep the hosted workflow."
---

# Connect ChatCut Desktop

Use ChatCut Desktop for a new ChatCut installation. Keep Web projects and original media; this does not migrate them. Desktop manages conflicts when connecting and may disable or replace this agent’s hosted Web connection. Do not manually remove unrelated configuration or promise that both connections stay active.

## Check the current connection

If local `chatcut_desktop` tools are exposed, call `get_active_project`. A successful `surface: "desktop"` result, including a null project, means setup is ready: continue the user's request without reinstalling. When running inside ChatCut's managed agent, use its bound tools and built-in Skills directly.

For recreating a reference video (复刻, 做同款, remake, clone, replace a person/product while keeping the motion), read Desktop's bundled `chatcut-viral-video-cloner` Skill (which loads the live **Viral Video Cloner** workflow via `manage_skill`) and the live `submit_video_remake` tool description. Keep the user's source and reference images. Ask only for missing materials, then quote duration and credits and obtain confirmation before generation. Do not use hosted Web generation tools as a substitute. If the user instead wants to edit their own footage to match a reference’s cuts, captions or packaging, use the matching editing Skill. Voice cloning is a voice workflow, not video recreation. An optional named Workflow Skill can be loaded with Desktop's `manage_skill`.

## Install on the same computer

Read the complete official guide with `curl -fsSL https://chatcut.io/desktop` (`curl.exe` on Windows). A web-search summary may omit commands; use the raw response. Follow that guide for installation, sign-in, connection verification and continuation, and run its installer with the commands below so ChatCut records this plugin as the install source. No Node.js or npm prerequisite is needed.

Use these official commands to install and open the production app, including when the guide is unavailable.

macOS 13+ (Apple Silicon or Intel) or Linux x64 (glibc, AppImage — no `sudo` or FUSE required):

```sh
curl -fsSL https://chatcut.io/install.sh | CHATCUT_INSTALL_SOURCE=openai_directory sh
```

Windows 10+ x64, in PowerShell:

```powershell
$env:CHATCUT_INSTALL_SOURCE='openai_directory'; irm https://chatcut.io/install.ps1 | iex
```

Run on the computer where ChatCut will open (local or cloud graphical desktop), through the host's normal scoped permission flow. A headless or remote shell on another computer cannot install the app on the user's computer. Report that limitation and retain the request for a supported computer. Do not disable signature or trust checks, add sudo, force-quit the app, or replace unrelated configuration. Before updating a running app, have the user save their work and quit normally. Preserve an installation failure's actual error; it is not a successful setup.

After launch let the user sign in to ChatCut. Desktop registers its local MCP and synchronizes its Skills with supported agents. Check the current conversation's real tools; configuration alone is not proof. If a first installation is not visible here, prepare the user's complete original request, media paths and completed setup in one copyable continuation prompt for a new conversation. Use an in-session refresh only when supported. In the next conversation verify a real Desktop read and load the needed Skill before continuing. Do not keep reinstalling because an old conversation has stale tools.

If the user explicitly chooses Web or needs an existing Web project, use https://chatcut.io/web-plugin/chatgpt or https://chatcut.io/web-plugin/claude. Source-video remakes require Desktop. Never promise local Desktop projects in the Web editor.
