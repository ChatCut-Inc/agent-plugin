import assert from "node:assert/strict";
import { readdir, readFile, readlink, stat } from "node:fs/promises";
import test from "node:test";

const root = new URL("../", import.meta.url);
const readJson = async (path) => JSON.parse(await readFile(new URL(path, root), "utf8"));

// Grok Bot and Cursor load the same Cursor-format packages, and Grok Bot's
// remote MCP User-Agent matches the Cursor CLI. Each listing therefore declares
// its own host via the transport and hides itself from the other host. Grok Bot 0.78
// parses only cursor/sand/sandMobile here; grokbot is the current schema name.
const listings = [
  { source: "grok", name: "chatcut", client: "grok", hiddenFrom: { cursor: "never" } },
  {
    source: "grok-desktop",
    name: "chatcut-grok-desktop",
    client: "grok",
    hiddenFrom: { cursor: "never", sandMobile: "never" },
  },
  {
    source: "cursor",
    name: "chatcut-cursor",
    client: "cursor",
    hiddenFrom: { grokbot: "never", sand: "never", sandMobile: "never" },
  },
];

const marketplace = await readJson(".cursor-plugin/marketplace.json");

for (const { source, name, client, hiddenFrom } of listings) {
  test(`${source} listing declares ${client} and is hidden from the other host`, async () => {
    const entry = marketplace.plugins.find((plugin) => plugin.source === source);
    assert.ok(entry, `marketplace lists ${source}`);
    assert.equal(entry.name, name);
    assert.deepEqual(entry.minClientVersions, hiddenFrom);

    const manifest = await readJson(`${source}/.cursor-plugin/plugin.json`);
    assert.equal(manifest.name, name);
    assert.deepEqual(manifest.minClientVersions, hiddenFrom);

    const { mcpServers } = await readJson(`${source}/mcp.json`);
    if (source === "grok") {
      assert.equal(mcpServers.chatcut.headers["x-chatcut-mcp-client"], client);
      assert.equal(mcpServers.chatcut.url, "https://api.chatcut.io/api/external-mcp/mcp");
    } else {
      assert.equal(mcpServers.chatcut_desktop.env.CHATCUT_MCP_CLIENT, client);
    }
  });
}

test("marketplace lists exactly the Grok Bot and Cursor packages", () => {
  assert.deepEqual(
    marketplace.plugins.map((plugin) => plugin.source).sort(),
    listings.map((listing) => listing.source).sort(),
  );
});

const listFiles = async (dir) => {
  const files = [];
  const walk = async (relative) => {
    for (const name of await readdir(new URL(`${dir}${relative}`, root))) {
      const path = `${relative}${name}`;
      if ((await stat(new URL(`${dir}${path}`, root))).isDirectory()) await walk(`${path}/`);
      else files.push(path);
    }
  };
  await walk("");
  return files.sort();
};

const sameFiles = async (a, b) => {
  const files = await listFiles(a);
  assert.deepEqual(await listFiles(b), files);
  for (const file of files) {
    assert.ok(
      (await readFile(new URL(`${a}${file}`, root))).equals(await readFile(new URL(`${b}${file}`, root))),
      `${b}${file} differs from ${a}${file}`,
    );
  }
};

// Art is shared. The two transports need separate instructions.
test("cursor/assets/ mirrors grok/assets/", async () => {
  assert.equal(await readlink(new URL("cursor/assets", root)), "../grok/assets");
  await sameFiles("grok/assets/", "cursor/assets/");
});

test("Cursor loads its own Desktop guidance and Grok retains hosted export", async () => {
  const cursor = await readFile(new URL("cursor/skills/chatcut-plugin-basics/SKILL.md", root), "utf8");
  assert.deepEqual(await readdir(new URL("cursor/skills/", root)), ["chatcut-plugin-basics"]);
  assert.match(cursor, /已连上 ChatCut 桌面端/);
  assert.match(cursor, /editable project and timeline/);
  assert.doesNotMatch(cursor, /Grok Bot|browserHandoff|upload-media/);
  const grokExport = await readFile(new URL("grok/skills/export/SKILL.md", root), "utf8");
  assert.match(grokExport, /Video and audio can render in the cloud or locally/);
});
