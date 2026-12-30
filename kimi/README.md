# ChatCut Desktop for Kimi Work

Use this plugin for local projects on the computer running Kimi Work and [ChatCut Desktop](https://chatcut.io/desktop). For an existing Web project, keep the [ChatCut Web plugin](../kimi-web/README.md) and its Login connection. Installing Desktop does not move projects between the two.

## Install

1. Open ChatCut Desktop on macOS 13+ or Windows x64. The local connector runs `npx -y @chatcut/cli@0.1.6 mcp` with `CHATCUT_MCP_CLIENT=kimi_work`. It needs Node.js 22+ and npx available to Kimi. Kimi Work may use its own Node installation.
2. In Kimi Work, type `/`, select **Plugin Builder** and give it the folder URL `https://github.com/ChatCut-Inc/agent-plugin/tree/main/kimi`. Ask it to **register this existing native Kimi plugin unchanged** in your personal market. Re-converting `kimi.plugin.json` can drop localized labels and starter prompts. Check the local `chatcut_desktop` command and environment before approval.
3. Open **Plugins → Personal** (插件 → 个人), select **ChatCut Desktop** and review the installation prompt. Kimi may count plugin requests against your plan.
4. Start a **new task**, choose **Manual approval** (手动批准), type `/` and select **ChatCut Desktop**. Ask it to use the plugin's active project tool once and report the surface and project ID. Approve only the expected read with empty arguments.
5. A successful read returns `surface: "desktop"`. A null project ID means no project is selected. A Connected label alone does not verify access. Sign in inside ChatCut Desktop for account features.

## If the tool is missing

- In Kimi Work 3.2.35 a slow first download timed out after 30 seconds. This plugin requests 90 seconds for startup. If the host still times out, prepare the package first. With your approval, run `npx -y @chatcut/cli@0.1.6 --version` once on the same computer using the same npm cache as Kimi. On Windows PowerShell use `npx.cmd`. Wait for `0.1.6` before starting a new task and selecting the plugin with `/`. A different npm cache will not prepare Kimi's copy.
- If Kimi reports an unregistered tool, select the plugin explicitly in the new task. Ask for the active project by purpose. Kimi can shorten tool names. Use the name from its tool list and invoke the plugin directly.
- If only setup tools appear, check Desktop's status and any pending connection approval. Keep other servers and deliberate opt-outs intact. If access still fails, report the original error and the installed versions.

See [Kimi Work's plugin center](https://www.kimi.com/help/kimi-work/plugin-center) for personal plugins and task selection.
