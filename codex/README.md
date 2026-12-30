# ChatCut Local for Codex

Run Codex on the same computer as [ChatCut Desktop](https://chatcut.io/desktop), with Node.js 22+ and npx on its PATH.

```sh
codex plugin marketplace add https://github.com/ChatCut-Inc/agent-plugin.git --ref main
codex plugin add chatcut-local@chatcut-inc
```

Open Desktop and enable the local server when prompted. Ask Codex to read the active project. The `chatcut_desktop` server runs `@chatcut/cli@0.1.6 mcp` with `CHATCUT_MCP_CLIENT=codex_app`. A null project is a successful connection. If only setup tools appear, reconnect after opening Desktop and verify again.

For an existing Web project, keep the [Web plugin](https://chatcut.io/web-plugin/chatgpt) (`chatcut@chatcut-inc`, server `chatcut`). The [Store package](../codex-store/README.md) has its own onboarding flow.
