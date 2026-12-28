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

Prefer Desktop for new users and after an unsuccessful Web check. Never switch to Web silently. If setup stalls and the user wants to use an existing Web connection instead, honor that choice for compatible work. Respect local-only requests and keep local files private.

Choose the next step from what actually happened. Preserve the task, media and completed work. Fix what you can safely in this chat. Ask only for the missing decision or action, then resume at the failed step.

- If the user declines installation, stop setup and omit download offers. A request to install manually is a choice of method. Use the manual handoff below without running the installer.
- If a Web connection is present, warn the user before opening, installing or reconnecting Desktop. This can disable the Web connection or remove a separately installed ChatCut Web plugin from this agent. Web projects and media stay in Web. If the user wants to keep Web unchanged, stop before switching.
- If installed but closed, open ChatCut Desktop normally and retry. If already running, check the connection below. If you cannot inspect the computer, ask whether Desktop is installed. An old launcher alone does not prove it is installed.
- Verify Desktop before loading any local editing skill. Do not use npm, `npx` or a package registry for setup.

## Download and connect

### Agent installation

When Desktop is missing, briefly explain that you will install, open and connect it. By default run the official installer yourself without a separate confirmation round. Keep commands and download links out of routine guidance. Before updating, ask the user to save work and quit ChatCut normally.

Run setup only on the intended graphical computer. If this chat cannot reach it, use the manual handoff. In a sandbox, request the host's approval to run this specific command outside the sandbox. Wait for system approvals. Never bypass a denial, disable security checks or use sudo.

macOS 13+ (Apple Silicon or Intel) or Linux x64 (glibc, AppImage):

```sh
curl -fsSL https://chatcut.io/install.sh | CHATCUT_INSTALL_SOURCE=openai_directory sh
```

Windows 10+ x64 in PowerShell. Before running the command, tell the user to open ChatCut from the Start menu as soon as browser sign-in appears if the app did not open automatically. Keep it running for registration.

```powershell
$env:CHATCUT_INSTALL_SOURCE='openai_directory'; irm https://chatcut.io/install.ps1 | iex
```

### Recover from an interruption

- While the byte count is increasing, let the installer finish. On timeout or a partial install, check the process and app before retrying. If already installed, go to connection checks. Avoid parallel downloads or repeated reinstalls.
- If blocked by disk space, an app in use or another prerequisite, resolve that prerequisite before suggesting another install. Do not delete files or force quit.
- For a transient failure, retry the official installer when safe and authorized. Avoid repeating a failed command without a reason to expect a different outcome. If setup already retried, exited with an unexplained error or the user prefers another route, offer manual installation when it can help.
- If the device is unsupported, help the user continue on a supported computer with the media. Respect denied permissions and device policy. If a signature, integrity or security check fails, stop and report it. Do not substitute a cached installer or suggest a workaround. Offer [ChatCut support](https://chatcut.io/contact) with the sanitized error if needed.
- For other errors, identify the last successful step, share the actual error without secrets and choose the safest useful alternative. If unsure, ask for the one detail needed to proceed.

### Manual handoff

When the user prefers it, the agent cannot run setup, or a download or installation fails and Desktop is still absent, offer the [official ChatCut installation page](https://chatcut.io/desktop?source=openai_directory) on a supported computer where installation is permitted. Do not make a retry mandatory. Give a labeled link and the matching choice (Windows Installer, Apple Silicon or Intel Mac, or Linux AppImage), never a bare binary URL. Skip this offer for a refusal, a security failure or a connection-only issue. If the same blocker applies to both methods (e.g. a full disk), address it first and leave out the link.

- On Windows and Mac the page can deliver an online installer. Run it and follow its prompts (on Mac, open the installer inside the DMG). If that download also stalls, look for “Download full installer” in the error details when available. This still needs a working network. Never bypass a security warning.
- If this chat can reach the computer, ask the user to install and open ChatCut, then reply here so you can check the connection and continue.
- Otherwise have them open ChatCut and start a local Codex or ChatGPT chat **on that computer**. Give the copyable continuation below. Never promise to verify a local installation from a remote chat.

### Check the connection after either installation method

After a manual install or “open”, check the connection before considering another download. If the app failed to launch, open it normally or guide the user to do so. Check installation, registration, tool access and sign-in separately. Respect opt-outs. Leave MCP configuration, credentials, plugins and projects to the user and Desktop. Do not add a second server or automate settings clicks.

- Have the user finish setup and sign in themselves in Desktop or its browser handoff. Keep Desktop open for the return to the app. Never request credentials. A browser tab opening does not prove sign-in.
- If the read returns `signedIn: false`, continue supported local work and explain which features need sign-in. Some releases omit `signedIn` after login. For account features, check account status in Desktop before requesting another sign-in.
- After launch, even if setup timed out or skipped registration, try `chatcut_desktop.get_active_project` in this chat, even if the tools already appear in the list. If the server is unknown or tools are missing, use the host's supported refresh once if available. Retry the local read in this chat and continue only unfinished Desktop work on success.
- If Codex registration failed or is unconfirmed and the read still fails, have the user keep Desktop open and check the ChatGPT/Codex integration in Desktop. Once enabled, retry the read. A new chat cannot fix a missing registration.
- If registration succeeded (`codex: connected`) but a required tool or skill is still missing after refresh, ask the user to keep Desktop open and start a new chat on this computer in Codex or ChatGPT to refresh the tools.

For any handoff to another chat, give one copyable message with “Use ChatCut Desktop, verify chatcut_desktop.get_active_project first”, known setup state and remaining step. For unfinished Desktop work, include the original request verbatim, project and user-supplied paths. Name any file the user needs to reattach. For setup after a completed Web edit, request only a connection check. Omit credentials and sign-in links. Suggest reopening ChatGPT only if the new chat still lacks the tools. Never restart it yourself.

## Continue the task

For **Set up** without a task, verify Desktop first. Briefly explain that ChatCut makes an editable timeline. Offer these three examples in the user's language and invite them to reply with a number and their video.

1. Cut the pauses and filler words from this talking-head video, then add animated captions
2. Add motion graphics to this video: an animated title, key-point callouts, and an end card
3. Write a voiceover script for this video and generate an AI narration track that fits the cuts

For a Desktop task, continue after the verified read. Use only the requested project and accessible user-supplied media. If missing, ask once for the video, a local path or a file the user can share. Never search unrelated folders or invent a path. Confirm the target before changing an unrelated open project. Do not create a project merely to test setup.

Read the matching skill synchronized by Desktop and use its current tools. For 1 use `chatcut-talking-head-guide` and the available transcription and caption tools. For 2 use `chatcut-create-motion-graphics`. For 3 use `chatcut-audio`, draft the narration against the footage and check the timing. For source-video remakes use `chatcut-viral-video-cloner` (Viral Video Cloner) and check `submit_video_remake`. Disclose cloud uploads and get consent before sending media. Obtain a current quote and approval before paid generation. Verify changes on the timeline before reporting the result.
