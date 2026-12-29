# ChatCut Desktop for the OpenAI plugin directory

This is the source for the **ChatCut** directory listing (`chatcut-desktop`).
It contains one English onboarding skill, the Codex manifest and the shared
ChatCut icon. Build the [directory ZIP](../codex-store/README.md) from the
repository root so the icon is a regular file in the archive.

Start a local chat in the ChatGPT desktop app. Choose **Set up** or any of the
three creative starters. If you already have a working local connection, the
skill continues with it. Otherwise it explains the download, opens the official
ChatCut Desktop installer through the host's permission flow and helps you
finish sign-in. ChatCut Desktop registers its own `chatcut_desktop` MCP server
and supplies the editing skills. You can adjust the result in the editor.

You can open a cloud project in Desktop and continue editing a local copy.
For changes your collaborators need to see at the original Web link, use
the [Web plugin](../codex/) to edit and check that project.
