import assert from "node:assert/strict";
import { readFile, stat } from "node:fs/promises";
import test from "node:test";

const root = new URL("../", import.meta.url);
const text = path => readFile(new URL(path, root), "utf8");
const json = async path => JSON.parse(await text(path));

async function checkDesktop(config, client, entry, extras = {}) {
  assert.deepEqual(config.mcpServers, {
    chatcut_desktop: {
      command: "npx",
      args: ["-y", "@chatcut/cli@0.1.6", "mcp"],
      env: { CHATCUT_MCP_CLIENT: client },
      ...extras,
    },
  });
  const guide = await text(entry);
  assert.match(guide, /get_active_project/);
  assert.match(guide, /surface: "desktop"/);
  assert.match(guide, /DESKTOP_RECONNECT_REQUIRED/);
  assert.ok(guide.includes(`CHATCUT_MCP_CLIENT=${client}`));
  assert.match(guide, /@chatcut\/cli@0\.1\.6 connect --no-install/);
  assert.doesNotMatch(guide, /browserHandoff|upload-media|api\/external-mcp/);
}

test("Gemini CLI loads the Desktop context and uses attributed stdio", async () => {
  const manifest = await json("gemini-extension.json");
  assert.equal(manifest.name, "chatcut");
  await checkDesktop(manifest, "gemini_cli", manifest.contextFileName);
  assert.match(await text("README.md"), /gemini extensions install .*agent-plugin --ref main/);
});

test("Grok Desktop uses local tools while phones retain the existing hosted server", async () => {
  const desktop = await json("grok-desktop/.cursor-plugin/plugin.json");
  const hosted = await json("grok/.cursor-plugin/plugin.json");
  assert.equal(desktop.minClientVersions.sandMobile, "never");
  assert.equal(hosted.minClientVersions.sandMobile, undefined);
  assert.notEqual(desktop.displayName, hosted.displayName);
  assert.equal(hosted.name, "chatcut");
  assert.equal(hosted.minClientVersions.sand, undefined);
  assert.ok((await stat(new URL(`grok-desktop/${desktop.logo}`, root))).isFile());
  await checkDesktop(
    await json(`grok-desktop/${desktop.mcpServers}`),
    "grok",
    `grok-desktop/${desktop.skills}connect-chatcut-desktop/SKILL.md`,
    { type: "stdio" },
  );
  const { mcpServers } = await json(`grok/${hosted.mcpServers}`);
  assert.deepEqual(Object.keys(mcpServers), ["chatcut"]);
  assert.equal(mcpServers.chatcut.command, undefined);
  assert.equal(mcpServers.chatcut.headers["x-chatcut-mcp-client"], "grok");
  assert.equal(mcpServers.chatcut.headers["x-chatcut-mcp-surface"], "embedded-preview");
  assert.match(await text("grok/README.md"), /phones and for Bots working on cloud computers/);
});

test("Qwen Work keeps its kit ID and can use command-based stdio without an explicit type", async () => {
  const manifest = await json("qwen/.qoder-plugin/plugin.json");
  assert.equal(manifest.name, "chatcut-video-editor-web");
  assert.ok(manifest.tags.includes("desktop"));
  // Qwen Work 2.9.4's custom connector validator only accepts type for HTTP/SSE.
  await checkDesktop(
    await json("qwen/.mcp.json"),
    "qwen_work",
    "qwen/skills/chatcut-plugin-basics/SKILL.md",
    { timeout: 300 },
  );
  const setup = await text("qwen/references/connector-readiness.md");
  assert.match(setup, /tools call get_active_project --json/);
  for (const path of [
    "CONNECTORS.md", "references/connector-readiness.md", "README.md", "README_ZH.md", "README_EN.md",
    ...manifest.skills.filter(dir => dir !== "./skills/video-remake").map(dir => `${dir}/SKILL.md`),
  ]) {
    const content = await text(`qwen/${path}`);
    assert.doesNotMatch(content, /api\/external-mcp|hosted ChatCut plugin sessions only|No ChatCut Desktop|无需.*桌面端|upload-media\.mjs|submit_export|track_export|create_motion_graphic_from_code/i, path);
    if (path.startsWith("./skills/")) assert.ok(content.includes(`version: "${manifest.version}"`), path);
  }
  assert.match(await text("qwen/skills/asset-import/SKILL.md"), /push_asset/);
  assert.match(await text("qwen/skills/export/SKILL.md"), /track_progress.*target: "export"/);
  await assert.rejects(stat(new URL("qwen/skills/asset-import/scripts/upload-media.mjs", root)), { code: "ENOENT" });
});
