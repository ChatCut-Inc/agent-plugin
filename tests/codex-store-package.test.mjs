import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import { stageStorePackage, validateStorePackage } from "../codex-store/build.mjs";

const root = fileURLToPath(new URL("../chatcut-desktop-codex-plugin/", import.meta.url));
const readJson = async (path) => JSON.parse(await readFile(new URL(`../${path}`, import.meta.url), "utf8"));
const desktop = await readJson("chatcut-desktop-codex-plugin/.codex-plugin/plugin.json");
const hosted = await readJson("codex/.codex-plugin/plugin.json");
const skillPath = "skills/connect-chatcut-desktop/SKILL.md";
const skill = await readFile(join(root, skillPath), "utf8");

async function tempDir(t) {
  const dir = await mkdtemp(join(tmpdir(), "chatcut-codex-store-"));
  t.after(() => rm(dir, { recursive: true, force: true }));
  return dir;
}

test("the store ZIP contains only the standalone English Desktop skill, listing and icon", async (t) => {
  const outDir = await tempDir(t);
  const stage = join(outDir, "chatcut-desktop");
  await mkdir(stage);
  // Simulate an existing build from before the Desktop migration.
  await writeFile(join(stage, ".mcp.json"), "stale hosted server");
  const build = () => execFileSync(process.execPath, [
    fileURLToPath(new URL("../codex-store/build.mjs", import.meta.url)), "--out", outDir,
  ]);
  build();
  const zip = join(outDir, `chatcut-desktop-${desktop.version}.zip`);
  const first = await readFile(zip);
  const entries = execFileSync("unzip", ["-Z1", zip], { encoding: "utf8" }).trim().split("\n");
  assert.deepEqual(entries, [
    ".codex-plugin/plugin.json", "assets/logo.png", skillPath,
    "skills/connect-chatcut-desktop/agents/openai.yaml",
  ]);
  for (const entry of entries) {
    const content = execFileSync("unzip", ["-p", zip, entry]);
    assert.deepEqual(content, await readFile(join(root, entry)), entry);
    if (entry.endsWith(".png")) continue;
    assert.doesNotMatch(content.toString(), /\p{Script=Han}|external-mcp|codex mcp (?:login|add)|web-plugin\/|mcp__chatcut__|npx /u);
  }
  await assert.rejects(readFile(join(stage, ".mcp.json")), { code: "ENOENT" });
  build();
  assert.deepEqual(await readFile(zip), first);
});

test("the directory keeps its identity, while the separate Git package still serves Web", async (t) => {
  const staged = await stageStorePackage({ outDir: await tempDir(t) });
  assert.deepEqual(staged.problems, []);
  assert.deepEqual(staged.manifest, desktop);
  assert.equal(staged.listing.pluginName, "chatcut-desktop");
  assert.equal(desktop.name, staged.listing.pluginName);
  assert.equal(desktop.requires_local_executor, true);
  assert.equal(desktop.mcpServers, undefined);
  assert.equal(hosted.name, "chatcut");
  assert.equal(hosted.mcpServers, "./.mcp.json");
  const web = (await readJson("codex/.mcp.json")).mcpServers.chatcut;
  assert.equal(web.url, "https://api.chatcut.io/api/external-mcp/mcp");
  assert.equal(web.oauth_resource, web.url);
});

test("Set up and all three original creative starters use the same local onboarding skill", () => {
  assert.equal(desktop.extensions["com.openai"].onboardingSkill, `./${skillPath}`);
  assert.deepEqual(desktop.interface.defaultPrompt, hosted.interface.defaultPrompt);
  const offers = Array.from(skill.matchAll(/^\d\. (.+)$/gm), (match) => match[1]);
  assert.deepEqual(offers, desktop.interface.defaultPrompt);
  assert.match(desktop.interface.longDescription, /ChatCut Desktop/);
  assert.match(desktop.interface.longDescription, /Web projects stay/);
  for (const name of ["chatcut-talking-head-guide", "chatcut-create-motion-graphics", "chatcut-audio"]) {
    assert.ok(skill.includes(name), name);
  }
  assert.match(skill, /name: connect-chatcut-desktop/);
  assert.match(skill, /chatcut_desktop/);
  assert.match(skill, /get_active_project/);
  assert.match(skill, /surface: "desktop"/);
  assert.match(skill, /signedIn: false/);
  assert.match(skill, /Default to Desktop/);
  assert.match(skill, /without a separate confirmation round/);
  assert.match(skill, /approval to run this specific command outside the sandbox/);
  assert.match(skill, /Retry the local read in this chat/);
  assert.match(skill, /original request verbatim/);
  assert.match(skill, /https:\/\/chatcut.io\/install.sh \| CHATCUT_INSTALL_SOURCE=openai_directory sh/);
  assert.match(skill, /CHATCUT_INSTALL_SOURCE='openai_directory'.*https:\/\/chatcut.io\/install.ps1/);
});

test("an existing Web session can finish an edit only after both checks, before any install offer", () => {
  const [routing, rest] = skill.split("### When this chat already has ChatCut Web");
  const [web, recovery] = rest.split("### Desktop setup and recovery");
  assert.match(routing, /explicit Desktop request.*local-only work.*skip the Web check/);
  assert.match(routing, /check for the app on the intended computer/);
  assert.match(routing, /denied access cannot establish absence/);
  assert.match(web, /only when Desktop is confirmed absent.*already exposes hosted/);
  assert.match(web, /`chatcut\.list_projects` with `\{\}` once/);
  assert.match(web, /successful authenticated read, including an empty list/);
  assert.match(web, /Never add a hosted server, start Web authorization/);
  assert.match(web, /consent before uploading.*approval before paid work/);
  assert.match(web, /finish this task there[\s\S]+Give the verified result and editor link first.*Unless the user declined.*install and connect ChatCut Desktop/);
  assert.match(web, /Wait for the user's answer.*If they accept.*Web connection warning/);
  assert.match(web, /Leave the completed Web edit in place.*decline, do not ask again/);
  assert.doesNotMatch(web, /https?:\/\/|install\.(sh|ps1)|chatcut_desktop\./);
  assert.match(recovery, /Never switch to Web silently.*user wants to use an existing Web connection/);
  assert.doesNotMatch(skill, /Never fall back to Web on an error, missing tools/);
});

test("default setup runs the official command and keeps the installation page for handoff", () => {
  const [before, rest] = skill.split("### Manual handoff");
  const [manual, after] = rest.split("### Check the connection");
  const prose = before.replace(/```(?:sh|powershell)\n[\s\S]*?\n```/g, "");
  assert.match(before, /run the official installer yourself/i);
  assert.doesNotMatch(prose + after, /chatcut\.io\/desktop|install\.(sh|ps1)/);
  assert.doesNotMatch(skill, /https?:\/\/\S*\.(?:exe|dmg|appimage)\b/i);
  assert.match(manual, /user prefers it.*cannot run setup.*download or installation fails/);
  assert.match(manual, /\[.+?\]\(https:\/\/chatcut\.io\/desktop\?source=openai_directory\)/);
  assert.match(manual, /Windows Installer.*Apple Silicon.*Intel Mac.*Linux AppImage/);
  assert.match(manual, /online installer.*Download full installer/);
  assert.match(manual, /same blocker.*leave out the link/);
  assert.match(manual, /install and open ChatCut.*check the connection and continue/);
  assert.match(manual, /local Codex or ChatGPT chat.*on that computer.*copyable continuation/);
  assert.match(after, /manual install.*check the connection before considering another download/);
  assert.match(after, /after a completed Web edit, request only a connection check/);
});

test("recover at the failed step without retry loops or working around user and safety decisions", () => {
  assert.match(skill, /declines installation.*stop setup and omit download offers/);
  assert.match(skill, /manual handoff below without running the installer/);
  assert.match(skill, /timeout or a partial install.*check the process and app/);
  assert.match(skill, /transient failure.*retry the official installer.*already retried.*manual installation/);
  assert.match(skill, /Respect denied permissions and device policy/);
  assert.match(skill, /signature, integrity or security check fails, stop/);
  assert.match(skill, /Skip this offer for a refusal, a security failure or a connection-only issue/);
  assert.match(skill, /Do not delete files or force quit/);
});

test("warn before opening an installed app and preserve the task across setup interruptions", () => {
  const [setup] = skill.split("## Continue the task");
  const warning = setup.indexOf("before opening, installing or reconnecting Desktop");
  assert.ok(warning >= 0 && warning < setup.indexOf("If installed but closed"));
  assert.match(setup, /keep Web unchanged, stop before switching/);
  assert.match(setup, /byte count is increasing, let the installer finish/);
  assert.match(setup, /Do not substitute a cached installer/);
  assert.match(setup, /omit `signedIn`.*check account status in Desktop/);
  assert.match(setup, /open ChatCut from the Start menu[\s\S]+install\.ps1/);
  assert.match(setup, /After launch, even if setup timed out or skipped registration, try `chatcut_desktop.get_active_project`/);
  assert.match(setup, /A new chat cannot fix a missing registration/);
  const [retry, handoff] = setup.split("If registration succeeded (`codex: connected`)");
  assert.match(retry, /Retry the local read in this chat/);
  assert.match(handoff, /ask the user.*start a new chat on this computer in Codex or ChatGPT/);
  assert.match(handoff, /original request verbatim/);
  assert.match(handoff, /Omit credentials and sign-in links/);
});

test("a stale launcher and editing skills cannot make npm a prerequisite for Desktop setup", () => {
  const [setup, editing] = skill.split("## Continue the task");
  assert.match(setup, /Verify Desktop before loading any local editing skill/);
  assert.match(setup, /old launcher alone does not prove it is installed/);
  assert.match(setup, /Do not use npm, `npx` or a package registry/);
  assert.doesNotMatch(setup, /@chatcut\/cli|npm (?:login|exec|install)|chatcut-(?:talking-head-guide|create-motion-graphics|audio)/);
  assert.match(editing, /continue after the verified read/i);
});

test("reject hosted or mixed manifests, missing setup, invalid fields and unsafe asset paths", async () => {
  const invalid = {
    ...desktop,
    name: "chatcut",
    requires_local_executor: false,
    apps: "./.app.json",
    hooks: "./hooks.json",
    mcpServers: "./.mcp.json",
    extensions: { "com.openai": { onboardingSkill: "../some/SKILL.md", review: {} } },
    keywords: Array(26).fill("video"),
    interface: {
      ...desktop.interface,
      shortDescription: "Install and connect ChatCut Desktop",
      brandColor: "#ffFFFF",
      screenshots: ["./assets/missing.png"],
      privacyPolicyURL: "http://chatcut.io/privacy",
      composerIcon: "./assets/../../logo.png",
      logo: "./assets/missing.png",
      defaultPrompt: ["Help me connect to ChatCut Web", "", "@".repeat(129)],
    },
  };
  const problems = await validateStorePackage({ manifest: invalid, root });
  for (const expected of [
    "contrast", "screenshots", "identity", "requires_local_executor", "apps", "hooks", "mcpServers", "omit MCP review",
    "onboardingSkill", "25 keywords", "shortDescription exceeds 30", "privacyPolicyURL must be HTTPS",
    "composerIcon must be a path", "missing.png is missing", "creative task", "non-empty",
    "exceeds 128", "must not @mention",
  ]) {
    assert.ok(problems.some((problem) => problem.includes(expected)), expected);
  }
  for (const defaultPrompt of [[], ["one", "one", "three"]]) {
    const manifest = { ...desktop, interface: { ...desktop.interface, defaultPrompt } };
    const issues = await validateStorePackage({ manifest, root });
    assert.match(issues.join(" "), /defaultPrompt/);
  }
});
