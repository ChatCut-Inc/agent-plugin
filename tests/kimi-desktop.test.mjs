import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const read = path => readFile(new URL(`../${path}`, import.meta.url), "utf8");
const json = async path => JSON.parse(await read(path));

test("Kimi Work uses the same attributed local command in both plugin formats", async () => {
  const plugin = await json("kimi/kimi.plugin.json");
  const config = await json("kimi/.mcp.json");
  assert.deepEqual(config.mcpServers, {
    chatcut_desktop: {
      command: "npx",
      args: ["-y", "@chatcut/cli@0.1.6", "mcp"],
      env: { CHATCUT_MCP_CLIENT: "kimi_work" },
      startupTimeoutMs: 90_000,
    },
  });
  assert.deepEqual(plugin.mcpServers, config.mcpServers);
  assert.equal(plugin.interface.hostKind, "local");
  assert.ok(!("capabilities" in plugin.interface));
  assert.deepEqual(plugin.interface.platforms, ["macos", "windows"]);
  assert.ok(`mcp__plugin-${plugin.name}_chatcut_desktop__get_active_project`.length <= 64);
});

test("Kimi Personal names both the local server and its skill in English and Chinese", async () => {
  const plugin = await json("kimi/kimi.plugin.json");
  const ui = plugin.interface;
  assert.equal(ui.defaultLocale, "en-US");
  assert.equal(ui.locales, "./locales/");
  const zh = await json("kimi/locales/zh-CN.json");
  for (const locale of [ui, zh]) {
    assert.ok(locale.tryPrompts[0].trim());
    assert.deepEqual(Object.keys(locale.mcpOverrides), Object.keys(plugin.mcpServers));
    for (const item of [
      locale.mcpOverrides.chatcut_desktop,
      locale.skillOverrides["connect-chatcut-desktop-kimi"],
    ]) {
      assert.ok(item.displayName.trim());
      assert.ok(item.description.trim());
    }
  }
});

test("Kimi exposes a distinct hosted plugin for existing Web projects", async () => {
  const local = await json("kimi/kimi.plugin.json");
  const web = await json("kimi-web/kimi.plugin.json");
  assert.notEqual(local.name, web.name);
  assert.notEqual(local.interface.displayName, web.interface.displayName);
  assert.equal(web.name, "chatcut-kimi-work");
  assert.equal(web.interface.hostKind, "hosted");
  const server = web.mcpServers.chatcut;
  assert.equal(server.auth, "oauth");
  assert.equal(server.url, "https://api.chatcut.io/api/external-mcp/mcp");
  assert.equal(server.headers["x-chatcut-mcp-client"], "kimi_work");
  const source = (await json("kimi-web/.mcp.json")).mcpServers.chatcut;
  assert.equal(source.url, server.url);
  assert.deepEqual(source.http_headers, server.headers);
});

test("Kimi Personal setup covers slow npm downloads, per-call approval and a native project read", async () => {
  const guide = await read("kimi/README.md");
  assert.match(guide, /npx -y @chatcut\/cli@0\.1\.6 --version/);
  assert.match(guide, /30 seconds/);
  assert.match(guide, /手动批准/);
  assert.match(guide, /new task/i);
  assert.ok(guide.includes("`/`"));
  assert.match(guide, /\.\.\/kimi-web\/README.md/);
  const plugin = await json("kimi/kimi.plugin.json");
  assert.equal(plugin.skills, "./skills/");
  const entry = "connect-chatcut-desktop-kimi";
  assert.ok(plugin.skillInstructions.includes(entry));
  const web = await json("kimi-web/kimi.plugin.json");
  assert.ok(!web.skillInstructions.includes(entry));
  const skill = await read(`kimi/skills/${entry}/SKILL.md`);
  assert.ok(skill.startsWith(`---\nname: ${entry}\n`));
  assert.match(skill, /get_active_project/);
  assert.match(skill, /surface: "desktop"/);
  assert.match(skill, /projectId: null/);
  assert.doesNotMatch(skill, /get_editor_url|chatcut-editor-handoff|serve-local-media|submit_shader|submit_video_translation/);
});
