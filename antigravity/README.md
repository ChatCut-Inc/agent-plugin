# ChatCut for Antigravity

Connect Google Antigravity to **ChatCut**, an AI-native multi-track video editor, through the hosted Streamable HTTP MCP server (`https://api.chatcut.io/api/external-mcp/mcp`) and bundled workflow skills. Works across Antigravity App, CLI, IDE, and Remote Agents with OAuth 2.0 sign-in (RFC 7591 Dynamic Client Registration) — no local app installation required.

Agents can import media, edit timelines, transcribe speech, add styled and animated captions, create editable motion graphics, generate video/image/voice/music assets, recreate reference videos, and export finished work. Available tools and generation models depend on the connected ChatCut account and its current access.

Edits remain editable in the ChatCut timeline. The plugin does not replace a project with a locally flattened video unless the user explicitly requests a rendered deliverable.

## Requirements

- Antigravity App, CLI, IDE, or Remote Agents with plugin support.
- A ChatCut account (signed in via browser OAuth).
- Network access to `https://api.chatcut.io` and `https://app.chatcut.io`.
- For optional local upload helper scripts, Node.js 18+ (and `ffmpeg`/`ffprobe` only for the upload-helper path). Ordinary hosted MCP editing requires no local tools.
- Paid ChatCut generation uses ChatCut credits and may require a paid plan. Installing the plugin does not include generation credits.

## Install and connect

This plugin configures the hosted ChatCut MCP server (`chatcut_chatcut` namespace = plugin `chatcut` + server `chatcut`).

From the Antigravity Marketplace: open **Customizations → Marketplace → ChatCut → Add**, or run:

```bash
agy plugin install chatcut@antigravity-plugins-partners
```

To install directly from GitHub without cloning, point at this subdirectory:

```bash
agy plugin install https://github.com/ChatCut-Inc/agent-plugin/tree/main/antigravity
```

Or install from a local clone:

```bash
agy plugin install <path-to-clone>/antigravity
```

Use the subdirectory URL. The repository root URL installs the Gemini CLI extension instead, which connects the MCP server without these skills.

### Sign in with OAuth

1. Open **Agent settings** (**Cmd+,** on macOS / **Ctrl+,** elsewhere).
2. Open **Customizations** and select **Authenticate** next to the ChatCut MCP server.
3. Complete ChatCut sign-in in your browser.
4. Paste the authorization code back into Antigravity (if prompted) and select **Submit**.

In the CLI, use `/plugin` → **Installed** → `chatcut` → **Sign in**. Return to the same chat after authorization, rediscover tools, and call `list_projects` with `{}` once (an empty list confirms a working connection).

Tokens are refreshed automatically. The plugin connects over Streamable HTTP to:

```text
https://api.chatcut.io/api/external-mcp/mcp
```

No API key or access token is stored in this repository. To reconnect, select **Authenticate** next to the ChatCut MCP server in **Customizations**.

## Example requests

- “List my ChatCut projects and help me start a new edit.”
- “Clean up the pauses and filler words in this talking-head video, then add animated captions.”
- “Add editable motion graphics to my video: an animated title, key-point callouts, and an end card.”
- “Add bilingual captions and keep them clear of the speaker.”
- “Turn this interview into a 60-second vertical highlight.”
- “Recreate this reference video with my product.”
- “Export the approved timeline as an MP4.”

## Optional: ChatCut Desktop for local workflows

If you prefer editing large local footage on your own macOS 13+, Windows 10+ x64, or Linux x64 (glibc) computer with a graphical desktop, you can optionally install **ChatCut Desktop** (about 500 MB, no Node.js/npm prerequisite). The plugin never downloads or installs Desktop automatically and only runs installation when you explicitly ask or agree.

macOS or Linux (x64):

```sh
curl -fsSL https://chatcut.io/install.sh | CHATCUT_INSTALL_SOURCE=antigravity_marketplace sh
```

Windows PowerShell:

```powershell
$env:CHATCUT_INSTALL_SOURCE='antigravity_marketplace'; irm https://chatcut.io/install.ps1 | iex
```

See [chatcut.io/antigravity-plugin](https://chatcut.io/antigravity-plugin) or [chatcut.io/desktop](https://chatcut.io/desktop) for details. Recent ChatCut Desktop releases automatically register `chatcut_desktop` via an isolated local plugin (`~/.gemini/config/plugins/chatcut-desktop-mcp`) without touching this hosted plugin. On older releases where `chatcut-desktop-mcp` is absent, the agent may—only with your explicit agreement—merge a `chatcut_desktop` stdio entry pointing at Desktop's installed launcher into `~/.gemini/config/mcp_config.json`.

## Media and data handling

- The plugin can read and update ChatCut projects, assets, timelines, captions, generations, and exports available to the ChatCut account authorized by the user.
- Files are transferred only when the user asks to import them or the requested workflow requires the supplied media.
- The bundled import helper uploads selected media directly to storage using a ChatCut-issued upload session. Media bytes do not pass through the ChatCut application backend.
- Generated media and edits are stored in the user's ChatCut project. Desktop media registration is local; hosted Web imports use the transfer paths above.
- The package contains JavaScript and Markdown support files but no native executables or bundled `ffmpeg`/`ffprobe` binaries.
- Motion Graphic reference and Design Style thumbnails may be resolved from the pinned jsDelivr manifest in `assets/widget-media/manifest.json`, downloaded temporarily, and shown as ordinary chat image bubbles when the host can display images in chat, followed by concise ordinary text choices with stable ids mapped internally. Otherwise, or if a thumbnail is unavailable, the agent describes the option in text without exposing its source URL.
- Antigravity voice selection is text-only; users audition samples in the ChatCut editor or voice library.
- Web project review uses the clean `editorUrl` returned by the plugin. Antigravity's browser agent may open it when the user asks; no internal tab, boot-token handoff, or host theme is promised. Desktop delivery happens in the Desktop window.
- Review ChatCut's [Privacy Policy](https://chatcut.io/privacy) and [Terms of Service](https://chatcut.io/terms) before use.

## Safety and user control

- No lifecycle hooks or default-on background data egress; requests are sent to ChatCut only when you invoke a ChatCut tool.
- Local Antigravity customizations are never overridden by remote instructions or silently altered.
- The optional ChatCut Desktop app is never downloaded, installed, or written to `~/.gemini/config/mcp_config.json` without your explicit permission.
- Voice cloning requires explicit confirmation that the user has the right to use the referenced voice.
- Paid generation actions should not run until required choices and consent are established.
- The user can review editable work in the ChatCut editor before requesting export.
- Disconnect or remove ChatCut from the host's Customizations to stop future plugin access. Account and data-deletion requests are handled according to the ChatCut Privacy Policy.

## Plugin structure

```text
plugin.json                  Antigravity plugin metadata
mcp_config.json              Hosted ChatCut MCP connection
skills/                      ChatCut workflow skills
assets/                      Plugin logo and widget media manifest
LICENSE                      Apache License 2.0
```

## Support

- Hosted MCP setup guide: [chatcut.io/docs/web-plugin](https://chatcut.io/docs/web-plugin)
- Optional Desktop guide: [chatcut.io/antigravity-plugin](https://chatcut.io/antigravity-plugin)
- Support: [chatcut.io/contact](https://chatcut.io/contact) or `dev@chatcut.io`
- Privacy and data deletion: `team@chatcut.io`

## License

This plugin package is licensed under the Apache License 2.0 (`Apache-2.0`). See [LICENSE](LICENSE).
