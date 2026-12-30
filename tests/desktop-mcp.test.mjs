import assert from "node:assert/strict";
import { lstat, readFile } from "node:fs/promises";
import test from "node:test";

const root = new URL("../", import.meta.url);
const read = async path => JSON.parse(await readFile(new URL(path, root), "utf8"));

for (const [host, manifest, config, client, entry] of [
  ["cursor", ".cursor-plugin/plugin.json", "mcp.json", "cursor", "skills/chatcut-plugin-basics/SKILL.md"],
  ["codex", ".codex-plugin/plugin.json", ".mcp.json", "codex_app", "skills/connect-chatcut-local/SKILL.md"],
  ["workbuddy", ".codebuddy-plugin/plugin.json", ".mcp.json", "workbuddy", "agents/chatcut-video-editor.md"],
]) {
  test(`${host} loads a single attributed Desktop bridge and local setup instructions`, async () => {
    const metadata = await read(`${host}/${manifest}`);
    const ref = metadata.mcpServers ?? metadata.dependencies.mcpServers;
    assert.equal(ref.replace(/^\.\//, ""), config);
    const { mcpServers } = await read(`${host}/${config}`);
    assert.deepEqual(Object.keys(mcpServers), ["chatcut_desktop"]);
    assert.deepEqual(mcpServers.chatcut_desktop, {
      ...(host === "codex" ? {} : { type: "stdio" }),
      command: "npx",
      args: ["-y", "@chatcut/cli@0.1.6", "mcp"],
      env: { CHATCUT_MCP_CLIENT: client },
      ...(host === "workbuddy" ? { timeout: 30000 } : {}),
    });
    const guide = await readFile(new URL(`${host}/${entry}`, root), "utf8");
    assert.match(guide, /get_active_project/);
    assert.match(guide, /surface: "desktop"/);
    assert.match(guide, /DESKTOP_RECONNECT_REQUIRED/);
    assert.ok(guide.includes(`CHATCUT_MCP_CLIENT=${client}`));
    assert.match(guide, /@chatcut\/cli@0\.1\.6 connect --no-install/);
    assert.doesNotMatch(guide, /browserHandoff|upload-media|api\/external-mcp/);
  });
}

test("Codex Git installs keep Web OAuth and local tools in separate packages", async () => {
  const { plugins } = await read(".agents/plugins/marketplace.json");
  for (const [name, directory, server] of [
    ["chatcut", "codex-web", "chatcut"],
    ["chatcut-local", "codex", "chatcut_desktop"],
  ]) {
    const listing = plugins.find(plugin => plugin.name === name);
    assert.deepEqual(listing.source, { source: "local", path: `./${directory}` });
    const manifest = await read(`${directory}/.codex-plugin/plugin.json`);
    assert.equal(manifest.name, name);
    const config = await read(`${directory}/${manifest.mcpServers}`);
    assert.deepEqual(Object.keys(config.mcpServers), [server]);
    for (const file of [manifest.interface.logo, manifest.extensions["com.openai"].onboardingSkill]) {
      assert.ok((await lstat(new URL(`${directory}/${file}`, root))).isFile());
    }
  }
  const web = (await read("codex-web/.mcp.json")).mcpServers.chatcut;
  assert.equal(web.url, "https://api.chatcut.io/api/external-mcp/mcp");
  assert.equal(web.oauth_resource, web.url);
  assert.equal((await read("codex/.codex-plugin/plugin.json")).requires_local_executor, true);
});
