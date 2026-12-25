import assert from "node:assert/strict";
import { lstat, readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const manifest = JSON.parse(await readFile(path.join(root, "claude/.claude-plugin/plugin.json"), "utf8"));
const basics = await readFile(path.join(root, "claude/skills/chatcut-plugin-basics-claude/SKILL.md"), "utf8");

test("claude plugin defaults to local ChatCut Desktop stdio MCP instead of hosted cloud HTTP", () => {
  assert.equal(manifest.name, "chatcut");
  assert.equal(manifest.version, "1.12.0");
  assert.deepEqual(Object.keys(manifest.mcpServers), ["chatcut_desktop"]);
  assert.equal(manifest.mcpServers.chatcut, undefined);
  assert.deepEqual(manifest.mcpServers.chatcut_desktop, {
    type: "stdio",
    command: "node",
    args: ["${CLAUDE_PLUGIN_ROOT}/scripts/mcp-launch.mjs"],
    env: {
      CHATCUT_MCP_CLIENT: "claude_code",
    },
  });
  assert.doesNotMatch(JSON.stringify(manifest.mcpServers), /api\.chatcut\.io\/api\/external-mcp/);
});

test("claude/scripts/mcp-launch.mjs is a regular file byte-identical to dsh/scripts/mcp-launch.mjs", async () => {
  const claudeLauncher = path.join(root, "claude/scripts/mcp-launch.mjs");
  const dshLauncher = path.join(root, "dsh/scripts/mcp-launch.mjs");
  const info = await lstat(claudeLauncher);
  assert.equal(info.isSymbolicLink(), false, "claude launcher must be a regular file for plugin cache portability");
  const [a, b] = await Promise.all([readFile(claudeLauncher), readFile(dshLauncher)]);
  assert.ok(a.equals(b), "claude/scripts/mcp-launch.mjs must match dsh/scripts/mcp-launch.mjs");
});

test("claude basics skill leads with local Desktop MCP and onboarding while keeping opt-in Web path", () => {
  assert.match(basics, /Default every local Claude Code session to ChatCut Desktop/);
  assert.match(basics, /get_active_project/);
  assert.match(basics, /surface: "desktop"/);
  assert.match(basics, /chatcut_desktop_status/);
  assert.match(basics, /DESKTOP_RECONNECT_REQUIRED/);
  assert.match(basics, /Never fall back silently to Cloud Web OAuth/);
  assert.match(basics, /CHATCUT_INSTALL_SOURCE=official_plugin/);
});
