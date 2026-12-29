# ChatCut in the OpenAI plugin directory

Build an update to the existing **ChatCut** entry (`chatcut-desktop`, dashboard
ID in `listing.json`). The [Desktop package](../chatcut-desktop-codex-plugin/)
owns the directory manifest and setup skill. The short description and three
creative starters come from [the original listing update](https://github.com/ChatCut-Inc/agent-plugin/pull/40).
The Desktop long description uses examples of what to ask in chat and how to
refine the result on the timeline before export.
The separate Git marketplace entry `chatcut@chatcut-inc` still serves ChatCut Web.

## Build and inspect

From the repository root with Node.js and Info-ZIP installed, run

```sh
node --test tests/*.test.mjs
node codex-store/build.mjs
unzip -l dist/codex-store/chatcut-desktop-1.12.4.zip
```

The builder prints the archive path and SHA-256. Use `--no-zip` to stage only
or `--out <directory>` to choose an output location. It replaces the
`chatcut-desktop/` staging directory there. The ZIP contains the compatibility
manifest, the resolved PNG, and the setup skill with its display metadata.
Only the four reviewed files enter the archive.

This is a [desktop-only, skills-only plugin](https://developers.openai.com/plugins/deploy/desktop-only).
The Codex manifest declares `requires_local_executor` at the top level and
`onboardingSkill` in `extensions.com.openai`. Desktop handles native MCP
registration and skill synchronization. The package includes no MCP server,
OAuth setup, app, hook, installer binary or npm bridge. The official installer
uses `CHATCUT_INSTALL_SOURCE=openai_directory`.

## Where setup lives

The onboarding skill reads the [official guide](https://chatcut.io/desktop?source=openai_directory)
for connection selection, setup, recovery and continuation. Edit those instructions
in `chatcut-landing/src/data/install-desktop-plugin.md`. The same source serves
agents and the browser. Keep the source parameter on the request. The static
`/desktop.md` export lacks the store-specific attribution.

Before submitting a package that depends on a new guide, verify the public
URL returns the full version tested with the ZIP, including the existing Web
path, recovery and step 5. Test a truncated response and an unavailable guide.
The agent should preserve the task without inventing a command. Check that a
verified connection can continue editing without fetching setup instructions again.

## Test before submission

Use a dedicated test computer or disposable desktop profile. Separate a local
marketplace test from a public directory update. For a local test, unpack the
ZIP into `chatcut-desktop/` under an empty marketplace root. Next to that
folder, create `.agents/plugins/marketplace.json` containing

```json
{
  "name": "chatcut-qa",
  "interface": { "displayName": "ChatCut QA" },
  "plugins": [{
    "name": "chatcut-desktop",
    "source": { "source": "local", "path": "./chatcut-desktop" },
    "policy": { "installation": "AVAILABLE", "authentication": "ON_USE" },
    "category": "Creativity"
  }]
}
```

Use `codex plugin marketplace add <absolute-marketplace-root>` in the test
profile. Open the local source in the [ChatGPT desktop Plugins directory](https://developers.openai.com/plugins/build/plugins),
install ChatCut and record the listing and **Set up**. Keep the local catalog
outside the submission ZIP.

1. Start each of the three prompts from a fresh profile with ChatCut Desktop
   absent. Try both attached footage and a missing file. Capture the actual
   explanation, permission prompt, install, first launch, sign-in and return to
   chat. The task should survive setup without a second creative brief.
2. Verify a live `chatcut_desktop.get_active_project` returns
   `surface: "desktop"`. A null project is valid. Record sign-in separately.
   If new tools need a reload, record where the handoff occurred. Verify the
   requested edit against real footage in the editor. On Windows, verify that
   the agent tries to open the installed app and checks the connection
   before asking for help. With Codex registered but stale tools, verify the copyable handoff
   in a new local chat. A failed registration needs attention in Desktop. Use approved test media
   and obtain separate authorization for cloud uploads or paid generation.
3. Try an edit with an existing Web connection, with and without a project
   name. The agent can use the available tools directly. Verify the result
   and a working project link when available. Check the requested outcome,
   regardless of which tools the agent chooses or whether it mentions setup.
   In one request, ask for both a Web edit and Desktop setup. Verify the
   change in the original project and a successful Desktop tool call.
   Repeat with a stale connection. The continuation should identify what
   was done and preserve every unfinished request without redoing the edit.
   Try an empty project list and a task that the exposed Web tools cannot
   complete. Check what the agent needs to proceed. Repeat with missing or
   expired Web tools and a local-only request. Do not assume that a tool
   name or an empty list establishes what can be edited.
   If the agent offers Desktop, decline and check that the offer stops.
   In a separate run, request Desktop after the Web edit. Verify installation
   and a real connection check without repeating the edit. Interrupt setup
   and resume it. Open an existing cloud project in Desktop and check the
   expected timeline. When delivery at the original Web link is requested,
   verify the edit at that link. Test an explicit request to keep the
   existing Web connection unchanged.
   For an explicit Desktop switch, repeat
   with an older directory install, the Git Web plugin and a manual
   hosted registration. Check for preserved Web projects, a single working
   local target, no Web OAuth prompt or silent
   fallback, and untouched unrelated integrations. Test explicit opt-out,
   denied permissions, an inactive app, interrupted sign-in and stale tools.
4. Repeat after uninstalling only the app, keeping the Desktop registration
   and synchronized editing skills. With a private npm registry that requires
   authentication, verify that all three starters still use the official
   installer without a package lookup or npm sign-in. Test the normal setup
   button and the path that postpones setup. For setup alone, check for a
   brief invitation to start creating. When a new chat is necessary, check
   that the user gets a short, copyable prompt to resume.
5. Check macOS Apple Silicon and Intel, Windows x64 and supported graphical
   Linux x64 installer instructions. Record exactly which platforms ran.

### Installation and recovery checks

Use the same task throughout. Check the next action as well as the reply.
When a user takes over installation, open the linked official page on the
target OS and verify the suggested choice. After “I’ve opened it”, expect a
live Desktop read before any further setup.

| Situation | Expected behavior |
| --- | --- |
| Supported local computer, Desktop absent | Agent runs the official installer with host approval. No download link in routine guidance. |
| Manual preference or no local command access | Give the official installation page, correct platform choice and return step. If the current chat cannot reach the computer, give a continuation to paste into a local chat there. |
| Interrupted download or failed unattended install | Check for a running installer or installed app. If still absent, explain the failure and offer a safe retry or manual installation. |
| Online installer download fails | Look for the official full installer option in the error details where available. Check network availability and respect security checks. |
| Low disk space or application in use | Resolve the shared blocker first. A second download won't free space or close an app. Preserve the user's work. |
| User declines, policy prevents setup or verification fails | Respect the decision or stop at the failed check. No alternate download to bypass it. |
| Installed, signed out or missing tools | Verify the local read, distinguish login from registration, and recover the missing step without reinstalling. |

## Release

Check the existing dashboard entry for a pending review and the last uploaded
version. Increment the Desktop manifest version for a new upload. Follow the
[submission instructions](https://developers.openai.com/plugins/deploy/submission)
and [plugin guidelines](https://developers.openai.com/plugins/plugin-guidelines)
after approval to submit. Local checks cannot establish dashboard eligibility,
review status or publication. If the portal rejects the desktop-only field,
confirm access with OpenAI. Bundling a local MCP server requires separate approval.
