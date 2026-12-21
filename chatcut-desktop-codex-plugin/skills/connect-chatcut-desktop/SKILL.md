---
name: connect-chatcut-desktop
description: "Set up, download, open, connect or troubleshoot ChatCut Desktop in a local chat. Use for ChatCut starter prompts, including editing a talking-head video, cutting pauses and filler words, adding animated captions, creating motion graphics, titles, callouts and end cards, writing a voiceover script or generating narration that fits the cuts. Also covers switching from ChatCut Web, video remakes and continuing a ChatCut task after setup."
---

# Get started with ChatCut Desktop

Reply in the user's language. Keep their task, project choice and media through setup. A starter is already a task. Use ChatCut Desktop by default for all three starters. Begin with the local connection check even if no file is attached. Never ask them to pick a starter again.

## Check the local connection

- In a local chat on the target computer, discover tools from `chatcut_desktop`. Call its `get_active_project` with no arguments. Only a successful response with `surface: "desktop"` verifies the connection. A null `projectId` is fine. Reuse a working connection even if the editor window is closed.
- A hosted `chatcut` tool, a saved Web login, a similarly named tool or a cached registration cannot verify Desktop. If both appear, use only `chatcut_desktop` for this task. Never fall back to Web on an error, missing tools or declined permission. If the user identifies an existing Web project, explain it stays in Web and clarify whether they want to keep editing there or start a separate local project from the original media. Honor an explicit Web choice without switching their connection.
- Missing tools alone do not mean the app is missing. Check the normal application locations on this computer. If installed but closed, open ChatCut Desktop normally and retry. Preserve the specific error from a failed read. Check for an unfinished first run, disabled integration, stale session or failed registration before suggesting a new download.

## Download and connect

When Desktop is missing, explain the next step in one sentence, then proceed in this chat without a separate confirmation round. For example, “I’ll download [ChatCut Desktop](https://chatcut.io/desktop), open sign-in and connect its local tools so I can continue editing your video.” The installer also sets up editing skills for detected agents. If a Web connection is present, mention before proceeding that Desktop may disable it or replace a separately installed Web plugin in this agent. Existing Web projects and media stay in Web. Honor any opt-out or request to keep Web unchanged.

Use the matching official installer on the intended graphical computer. In a sandboxed chat, request the host's approval to run this specific command outside the sandbox so the installer can verify the app. Wait for system approvals. Never bypass a denial, disable security checks or use sudo. If the chat runs elsewhere, the platform is unsupported or permission is denied, explain the limitation and offer the official download on a supported computer. Keep the task for a local chat there. Before an update ask the user to save work and quit ChatCut normally.

macOS 13+ (Apple Silicon or Intel) or Linux x64 (glibc, AppImage):

```sh
curl -fsSL https://chatcut.io/install.sh | CHATCUT_INSTALL_SOURCE=openai_directory sh
```

Windows 10+ x64 in PowerShell:

```powershell
$env:CHATCUT_INSTALL_SOURCE='openai_directory'; irm https://chatcut.io/install.ps1 | iex
```

- Check installation and the ChatGPT/Codex registration result separately. If either fails, report the failed step and actual error without secrets. A warning, timeout or skipped registration needs verification. Respect explicit opt-outs. Leave MCP configuration, OAuth credentials, plugins and projects to the user and Desktop. Do not add a second server, automate settings clicks or repeatedly reinstall.
- Have the user finish any first-run steps and sign in themselves in the app or its browser handoff. Keep Desktop open for the return to the app. Never request credentials. A browser tab opening does not prove sign-in. If the read returns `signedIn: false`, explain that local work can continue where supported and let the user sign in for account features. Recheck before using those features.
- After registration, check this chat's tools and skills. If the server is unknown or tools are missing, use the host's supported refresh if available. Retry the local read in this chat and continue the original task on success. Do not claim success before the read.
- Only if registration succeeded and the tools or required skill remain unavailable, give one copyable prompt for a new local chat. Include “Use ChatCut Desktop, verify chatcut_desktop.get_active_project first”, the original request verbatim, known setup state, remaining step, project and user-supplied paths. Mention any attachment that needs attaching again. Suggest reopening ChatGPT only if the new chat still lacks the tools. Never restart it yourself.

## Continue the task

For **Set up** without a task, start the same connection flow. Briefly explain that ChatCut makes an editable timeline. Offer these three examples in the user's language and invite them to reply with a number and their video.

1. Cut the pauses and filler words from this talking-head video, then add animated captions
2. Add motion graphics to this video: an animated title, key-point callouts, and an end card
3. Write a voiceover script for this video and generate an AI narration track that fits the cuts

For a selected task, continue after the verified read. Use only the requested project and accessible user-supplied media. If missing, ask once for the video, a local path or a file the user can share. Never search unrelated folders or invent a path. Confirm the target before changing an unrelated open project. Do not create a project merely to test setup.

Read the matching skill synchronized by Desktop and use its current tools. For 1 use `chatcut-talking-head-guide` and the available transcription and caption tools. For 2 use `chatcut-create-motion-graphics`. For 3 use `chatcut-audio`, draft the narration against the footage and check the timing. For source-video remakes use `chatcut-viral-video-cloner` (Viral Video Cloner) and check `submit_video_remake`. Disclose cloud uploads and get consent before sending media. Obtain a current quote and approval before paid generation. Verify changes on the timeline before reporting the result.
