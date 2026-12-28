---
name: connect-chatcut-desktop
description: "Use first for every ChatCut starter in a local chat. Prefer Desktop. Keep a working ChatCut Web session for this task when Desktop is absent. Choose the connection before loading editing skills for talking-head videos, pause and filler removal, animated captions, motion graphics, titles, callouts, end cards, voiceover scripts, AI narration or video remakes. Download, open, connect or troubleshoot ChatCut Desktop, switch from ChatCut Web and continue the original task."
---

# Get started with ChatCut Desktop

Use this guide first for all three starters, even without an attachment. Reply in the user's language and keep their original request, project choice and media. Never ask them to pick a starter again.

## Choose the connection before editing

- Honor the user's choice. Existing Web projects and media stay in Web. If the user explicitly chooses Web, stay on Web and skip Desktop setup. If the target is unclear, clarify whether to continue there or start a separate Desktop project. For an explicit Desktop request, **Set up**, local-only work or a ban on cloud use, skip the Web check.
- Default to Desktop. Discover `chatcut_desktop` tools in this chat, including deferred tools. Call `get_active_project` with no arguments if available. Only a successful response with `surface: "desktop"` verifies Desktop. A null `projectId` is fine. Reuse a working connection even if the editor window is closed.
- If the local read fails or is unavailable, keep the error and check for the app on the intended computer. On macOS check system and user Applications for `ChatCut.app`. On Windows check installed apps, the user's Programs folders (`ChatCut` and `chatcut-desktop`) and Program Files for `ChatCut.exe`. On Linux check the ChatCut installation under `$XDG_DATA_HOME` or `~/.local/share`. Include any known custom location. A missing tool, stale launcher, old skills, a sandbox or denied access cannot establish absence.

### When this chat already has ChatCut Web

For an editing task, use this exception **only when Desktop is confirmed absent** and this chat already exposes hosted `chatcut` tools. Before offering installation, call the existing `chatcut.list_projects` with `{}` once. A successful authenticated read, including an empty list, confirms Web is usable. A saved login, tool name, error or sign-in request does not. Never add a hosted server, start Web authorization or change settings to qualify.

On success, tell the user briefly that you are continuing in ChatCut Web and **finish this task there** using the available hosted tools and their schemas. Skip Desktop setup and local skills. Keep the intended project, ask for missing media only once, and get consent before uploading any local files. Get a current quote and approval before paid work. Verify the result in Web and share the returned editor link when available. If a required operation is unavailable or fails, explain the gap and preserve the work. Do not silently switch, upload or install anything.

**Final reply for a completed Web task:** Give the verified result and editor link first. Unless the user declined installation, end with one question in their language: “Would you like me to install and connect ChatCut Desktop so you can edit local files next time without uploading them first?”

Wait for the user's answer. If they accept, follow Desktop setup and recovery below, including the Web connection warning. Only install and verify the connection. Leave the completed Web edit in place. If they decline, do not ask again.

### Desktop setup and recovery

For a new user or an unsuccessful Web check, stay on the Desktop path unless the user chose Web. Never fall back to Web because Desktop is closed, registration failed, access is uncertain or installation was declined. If installation is declined, keep the request and stop before downloading.

- If a Web connection is present, warn the user before opening, installing or reconnecting Desktop. This can disable the Web connection or remove a separately installed ChatCut Web plugin from this agent. Web projects and media stay in Web. If the user wants to keep Web unchanged, stop before switching.
- If installed but closed, open ChatCut Desktop normally and retry. If installed and running, check for unfinished setup, disabled integration, stale tools or failed registration. If you cannot inspect the computer, clarify the installation state first. If the app is absent, go directly to the official installer below, even if a launcher is registered.
- Verify Desktop before loading any local editing skill. Follow this guide even if an old skill suggests a CLI check. Do not use npm, `npx` or a package registry for setup. Never ask the user to log in to npm or change their registry.

## Download and connect

When Desktop is missing, explain the next step in one sentence, then proceed in this chat without a separate confirmation round. For example, “I’ll install ChatCut Desktop, open sign-in and check the connection.” Run the installer yourself. Do not send download links or ask the user to run setup commands.

Use the matching official installer on the intended graphical computer. In a sandboxed chat, request the host's approval to run this specific command outside the sandbox so the installer can verify the app. Wait for system approvals. Never bypass a denial, disable security checks or use sudo. If the chat runs elsewhere, the platform is unsupported or permission is denied, stop and explain the limitation. Preserve the request for a local chat on a supported computer. Before an update ask the user to save work and quit ChatCut normally.

macOS 13+ (Apple Silicon or Intel) or Linux x64 (glibc, AppImage):

```sh
curl -fsSL https://chatcut.io/install.sh | CHATCUT_INSTALL_SOURCE=openai_directory sh
```

Windows 10+ x64 in PowerShell. Before running the command, tell the user to open ChatCut from the Start menu as soon as browser sign-in appears if the app did not open automatically. Keep it running for registration.

```powershell
$env:CHATCUT_INSTALL_SOURCE='openai_directory'; irm https://chatcut.io/install.ps1 | iex
```

- While the byte count is increasing, let the installer finish. If the host stops waiting, check the same process before taking another action. If the download fails, keep the task, explain the error and offer to retry the official installer. Do not substitute a cached installer or change network settings.
- Check installation and the ChatGPT/Codex registration result separately. If either fails, report the failed step and actual error without secrets. A warning, timeout or skipped registration needs verification. Respect explicit opt-outs. Leave MCP configuration, OAuth credentials, plugins and projects to the user and Desktop. Do not add a second server, automate settings clicks or repeatedly reinstall.
- Have the user finish setup and sign in themselves in Desktop or its browser handoff. Keep Desktop open for the return to the app. Never request credentials. A browser tab opening does not prove sign-in.
- If the read returns `signedIn: false`, continue supported local work and explain which features need sign-in. Some releases omit `signedIn` after login. For account features, check account status in Desktop before requesting another sign-in.
- After launch, even if setup timed out or skipped registration, try `chatcut_desktop.get_active_project` in this chat, even if the tools already appear in the list. If the server is unknown or tools are missing, use the host's supported refresh once if available. Retry the local read in this chat and continue only unfinished Desktop work on success.
- If Codex registration failed or is unconfirmed and the read still fails, have the user keep Desktop open and check the ChatGPT/Codex integration in Desktop. Respect an opt-out. A new chat cannot fix a missing registration.
- If registration succeeded (`codex: connected`) but a required tool or skill is still missing, including “unknown server”, say “ChatCut Desktop is installed. Keep it open. Start a new chat on this computer in Codex or ChatGPT to refresh the tools and paste this message to continue.”
- In that case, give one copyable message with “Use ChatCut Desktop, verify chatcut_desktop.get_active_project first”, known setup state and remaining step. For unfinished Desktop work, include the original request verbatim, project and user-supplied paths. Name any file the user needs to reattach. For setup after a completed Web edit, request only a connection check. Omit credentials and sign-in links. Suggest reopening ChatGPT only if the new chat still lacks the tools. Never restart it yourself.

## Continue the task

For **Set up** without a task, verify Desktop first. Briefly explain that ChatCut makes an editable timeline. Offer these three examples in the user's language and invite them to reply with a number and their video.

1. Cut the pauses and filler words from this talking-head video, then add animated captions
2. Add motion graphics to this video: an animated title, key-point callouts, and an end card
3. Write a voiceover script for this video and generate an AI narration track that fits the cuts

For a Desktop task, continue after the verified read. Use only the requested project and accessible user-supplied media. If missing, ask once for the video, a local path or a file the user can share. Never search unrelated folders or invent a path. Confirm the target before changing an unrelated open project. Do not create a project merely to test setup.

Read the matching skill synchronized by Desktop and use its current tools. For 1 use `chatcut-talking-head-guide` and the available transcription and caption tools. For 2 use `chatcut-create-motion-graphics`. For 3 use `chatcut-audio`, draft the narration against the footage and check the timing. For source-video remakes use `chatcut-viral-video-cloner` (Viral Video Cloner) and check `submit_video_remake`. Disclose cloud uploads and get consent before sending media. Obtain a current quote and approval before paid generation. Verify changes on the timeline before reporting the result.
