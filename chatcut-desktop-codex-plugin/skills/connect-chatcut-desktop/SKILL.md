---
name: connect-chatcut-desktop
description: "Use first for every ChatCut starter in a local chat. Verify the Desktop connection before loading editing skills for talking-head videos, pause and filler removal, animated captions, motion graphics, titles, callouts, end cards, voiceover scripts, AI narration or video remakes. Download, open, connect or troubleshoot ChatCut Desktop, switch from ChatCut Web and continue the original task."
---

# Get started with ChatCut Desktop

Use this guide first for all three starters, even without an attachment. Reply in the user's language and keep their original request, project choice and media. Never ask them to pick a starter again.

**Verify Desktop before loading any editing skill.** Previously installed skills and launchers can survive an uninstall. For setup and reconnection, follow this guide even if a task-specific skill suggests a CLI check. Do not use npm, `npx` or a package registry for setup. Never ask the user to log in to npm or change their registry.

## Check the local connection

- If the user mentions an existing Web project, explain that it stays in Web. Clarify whether they want to keep editing there or start a separate local project using the original media. Honor an explicit Web choice.
- If a Web connection is present, warn the user before opening, installing or reconnecting Desktop. This can disable the Web connection or remove a separately installed ChatCut Web plugin from this agent. Web projects and media stay in Web. If the user wants to keep Web unchanged, stop before switching.
- In a local chat on the target computer, discover tools from `chatcut_desktop`. Call its `get_active_project` with no arguments. Only a successful response with `surface: "desktop"` verifies the connection. A null `projectId` is fine. Reuse a working connection even if the editor window is closed.
- A hosted `chatcut` tool, a saved Web login or a cached registration cannot verify Desktop. Use only `chatcut_desktop` for local edits. Never fall back to Web on an error, missing tools or declined permission.
- If the tool is missing or fails, keep the error and check the normal application locations on this computer. If the app is absent, go directly to the official installer below, even if a launcher is registered. If installed but closed, open ChatCut Desktop normally and retry. Check for an unfinished first run, disabled integration, stale session or failed registration before suggesting a new download.

## Download and connect

When Desktop is missing, explain the next step in one sentence, then proceed in this chat without a separate confirmation round. For example, “I’ll download [ChatCut Desktop](https://chatcut.io/desktop), open sign-in and connect its local tools so I can continue editing your video.” The installer also sets up editing skills for detected agents.

Use the matching official installer on the intended graphical computer. In a sandboxed chat, request the host's approval to run this specific command outside the sandbox so the installer can verify the app. Wait for system approvals. Never bypass a denial, disable security checks or use sudo. If the chat runs elsewhere, the platform is unsupported or permission is denied, explain the limitation and offer the official download on a supported computer. Keep the task for a local chat there. Before an update ask the user to save work and quit ChatCut normally.

macOS 13+ (Apple Silicon or Intel) or Linux x64 (glibc, AppImage):

```sh
curl -fsSL https://chatcut.io/install.sh | CHATCUT_INSTALL_SOURCE=openai_directory sh
```

Windows 10+ x64 in PowerShell:

```powershell
$env:CHATCUT_INSTALL_SOURCE='openai_directory'; irm https://chatcut.io/install.ps1 | iex
```

- While the byte count is increasing, let the installer finish. If the host stops waiting, check the same process before taking another action. If the download fails, keep the task and offer the [official download](https://chatcut.io/desktop). Do not substitute a cached installer or change network settings.
- Check installation and the ChatGPT/Codex registration result separately. If either fails, report the failed step and actual error without secrets. A warning, timeout or skipped registration needs verification. Respect explicit opt-outs. Leave MCP configuration, OAuth credentials, plugins and projects to the user and Desktop. Do not add a second server, automate settings clicks or repeatedly reinstall.
- Have the user finish setup and sign in themselves in Desktop or its browser handoff. Keep Desktop open for the return to the app. Never request credentials. A browser tab opening does not prove sign-in.
- If the read returns `signedIn: false`, continue supported local work and explain which features need sign-in. Some releases omit `signedIn` after login. For account features, check account status in Desktop before requesting another sign-in.
- After registration, try `chatcut_desktop.get_active_project` in this chat, even if the tools already appear in the list. If the server is unknown or tools are missing, use the host's supported refresh if available. Retry the local read in this chat and continue the original task on success.
- Only if registration succeeded but a required tool or skill remains unavailable in this chat, explain why a new chat is needed. An “unknown server” error counts even if the tool is listed. For example, “ChatCut Desktop is installed. This chat hasn’t picked up its editing tools yet. Start a new chat on this computer and paste the message below to continue.”
- In that case, give one copyable message with “Use ChatCut Desktop, verify chatcut_desktop.get_active_project first”, the original request verbatim, known setup state, remaining step, project and user-supplied paths. Name any file the user needs to reattach. Omit credentials and sign-in links. Suggest reopening ChatGPT only if the new chat still lacks the tools. Never restart it yourself.

## Continue the task

For **Set up** without a task, start the same connection flow. Briefly explain that ChatCut makes an editable timeline. Offer these three examples in the user's language and invite them to reply with a number and their video.

1. Cut the pauses and filler words from this talking-head video, then add animated captions
2. Add motion graphics to this video: an animated title, key-point callouts, and an end card
3. Write a voiceover script for this video and generate an AI narration track that fits the cuts

For a selected task, continue after the verified read. Use only the requested project and accessible user-supplied media. If missing, ask once for the video, a local path or a file the user can share. Never search unrelated folders or invent a path. Confirm the target before changing an unrelated open project. Do not create a project merely to test setup.

Read the matching skill synchronized by Desktop and use its current tools. For 1 use `chatcut-talking-head-guide` and the available transcription and caption tools. For 2 use `chatcut-create-motion-graphics`. For 3 use `chatcut-audio`, draft the narration against the footage and check the timing. For source-video remakes use `chatcut-viral-video-cloner` (Viral Video Cloner) and check `submit_video_remake`. Disclose cloud uploads and get consent before sending media. Obtain a current quote and approval before paid generation. Verify changes on the timeline before reporting the result.
