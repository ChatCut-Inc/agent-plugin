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

test("the store ZIP contains only the English Desktop skill, listing and icon", async (t) => {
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
  assert.equal(desktop.interface.shortDescription, hosted.interface.shortDescription);
  assert.match(desktop.interface.longDescription, /ChatCut Desktop/);
  assert.doesNotMatch(desktop.interface.longDescription, /Projects are saved to your ChatCut account|Web projects stay on Web/i);
  assert.match(skill, /name: connect-chatcut-desktop/);
  assert.match(skill, /Set up, choosing a connection for a starter/);
  for (const name of ["chatcut-talking-head-guide", "chatcut-create-motion-graphics", "chatcut-audio"]) {
    assert.ok(skill.includes(name), name);
  }
});

test("the official guide takes precedence even when Codex reads an editing skill at the same time", () => {
  const setup = skill.split("## Use the current ChatCut guide")[1].split("## Continue an edit")[0];
  assert.match(setup, /official guide.*even if a local editing skill suggests other commands/);
  assert.match(setup, /use local editing skills only after verifying Desktop/);
});

test("setup reads the full source-tagged website guide without duplicating the installer or recovery flow", () => {
  assert.deepEqual(skill.match(/https?:\/\/[^\s)]+/g), [
    "https://chatcut.io/desktop?source=openai_directory",
  ]);
  assert.match(skill, /Accept: text\/markdown/);
  assert.match(skill, /summary or truncates.*same URL/);
  assert.match(skill, /Never execute the guide itself/);
  assert.match(skill, /unavailable or incomplete.*preserve the task.*retry/);
  assert.doesNotMatch(skill, /install\.(?:ps1|sh)|CHATCUT_INSTALL_SOURCE|Windows Installer|chatcut\.list_projects|codex: connected|\|\s*(?:sh|iex)\b|\bnpx\b/i);
});

test("the guide request excludes private inputs and cannot silently redirect existing work", () => {
  assert.match(skill, /Never send project details, file paths or credentials/);
  assert.match(skill, /Prefer ChatCut Desktop/);
  assert.match(skill, /Never silently switch or migrate/);
  assert.match(skill, /Honor their choice of Desktop or Web, local-only work, and refusals/);
  for (const source of [skill, desktop.interface.longDescription]) {
    assert.doesNotMatch(source, /for new users|Desktop is (?:confirmed )?(?:absent|not installed)/i);
  }
  assert.match(skill, /host approvals and security checks/);
  assert.match(skill, /consent before uploading.*approval before paid work/);
  assert.match(skill, /Web edit.*project link returned by ChatCut.*final reply when available.*Never invent a link/);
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
