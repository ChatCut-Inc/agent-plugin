# ChatCut for WorkBuddy

The WorkBuddy package is a ChatCut expert agent, shown in WorkBuddy as **ChatCut 视频剪辑师** (ChatCut Video Editor), subtitled 一站式视频创作专家 (all-in-one video creation expert). It works in real, editable ChatCut timelines through the hosted ChatCut MCP server: media import, talking-head cleanup, captions, B-roll, transitions, effects and color, motion graphics, generated video, images, music, sound effects and voiceovers, and export of finished video, audio, subtitles, or Premiere Pro and DaVinci Resolve-compatible project files.

This folder is the expert package listed on WorkBuddy's official experts page, version **1.1.0**.

## Connection

- Hosted Web plugin. It does not use ChatCut Desktop.
- `.mcp.json` declares the hosted endpoint `https://api.chatcut.io/api/external-mcp/mcp` over HTTP with OAuth. WorkBuddy's connection card handles sign-in.
- Attribution headers: `x-chatcut-mcp-client: workbuddy` and `x-chatcut-mcp-surface: embedded-preview`.
- The package stores no ChatCut password, OAuth token or other credential.

## Install and connect

From the package's own instructions:

1. Open **Experts · Skills · Connectors** (专家·技能·连接器) → **Experts** (专家), search **ChatCut**, open the official **ChatCut 视频剪辑师** expert and select **Summon** (召唤). You can also install the package ZIP in WorkBuddy.
2. The first time you call the expert, sign in and authorize ChatCut in the inline connection card.
3. Pick an existing project or ask the expert to create one. The expert asks WorkBuddy to open the project in its built-in browser and always adds a plain "Open ChatCut editor" link as a fallback.
4. Provide your media and goal. The expert builds an editable timeline and exports only when you ask.

## Package contents

```text
.codebuddy-plugin/plugin.json   WorkBuddy expert manifest: display text, skills, MCP dependency
.mcp.json                       Hosted ChatCut MCP connection
agents/chatcut-video-editor.md  Expert instructions (Chinese)
avatars/chatcut.png             Expert avatar
bin/                            chatcut-upload-media launchers for macOS/Linux and Windows
skills/                         15 skills
README_ZH.md                    The package's original Chinese README
```

Skills: `asset-import`, `motion-graphics`, `export`, `image-gen`, `known-errors`, `music`, `shader-gen`, `talking-head-guide`, `transcription`, `verification`, `widget-forms`, `video-gen`, `video-remake`, `video-translation` and `voice`. `asset-import`, `export`, `motion-graphics`, `transcription`, `verification`, `video-translation`, `voice` (including `voice/references/fix-spoken-mistakes.md`) and `widget-forms` are tailored for WorkBuddy; `video-gen` (including Seedance 2.5, Kling 4.0, MiniMax H3 / H3 Max, Gemini Omni 1.1 and Seedance 2.0), `music`, `video-remake` and `voice/references/video-sync.md` track the latest shared ChatCut skills.

The ZIP has `.codebuddy-plugin/plugin.json` at its root. To rebuild it as submitted, leave out this English README and restore `README_ZH.md` as `README.md`.

## Media and data handling

- Local attachments and paths are imported with the bundled `chatcut-upload-media` command, which runs `skills/asset-import/scripts/upload-media.mjs` with a short-lived `import_media` session. It needs `node`, `ffmpeg` and `ffprobe` on `PATH`. If any of them is missing, the expert does not install it; it opens the ChatCut editor and asks you to upload the file there.
- Imported media is uploaded to ChatCut cloud storage. If you say a file must not be uploaded, the expert stops before importing it.
- Exports render in the cloud with `submit_export`. Finished video and audio are downloaded into the WorkBuddy task folder and opened with WorkBuddy's file preview; if that local step fails, the expert returns the cloud download link.
- Generating video, images, music, voiceovers, sound effects or shaders may use ChatCut credits. The expert describes the job and waits for explicit confirmation first. Directly authored Motion Graphics are not paid generation.

## Known limitations

- Not supported: live screen or camera recording, editing Premiere Pro, DaVinci Resolve or Final Cut Pro projects directly, and publishing or scheduling to social platforms.
- WorkBuddy's `present_files` request does not prove that the editor appeared; the expert always includes the editor link.
- There are no multicam, digital human or product-help skills in this hosted package, unlike the Codex and Claude Code packages.
- `image-gen` still describes `gpt-image-2` and `nano-banana`; newer image models are discovered from live tool schemas at runtime.
- `.mcp.json` does not send an `x-chatcut-plugin-version` header.

## License

Apache-2.0, like the rest of this repository. See the repository [LICENSE](../LICENSE).

Support: [chatcut.io](https://chatcut.io).
