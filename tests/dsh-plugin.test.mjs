import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { chmod, mkdtemp, readFile, rm, stat, symlink, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const pkg = JSON.parse(await readFile(path.join(root, "package.json"), "utf8"));
const patchYml = await readFile(path.join(root, "cordis.patch.yml"), "utf8");
const dshSkill = await readFile(path.join(root, "dsh/skills/chatcut-desktop/SKILL.md"), "utf8");
const launcherPath = path.join(root, "dsh/scripts/mcp-launch.mjs");

function runJsonRpc(scriptPath, requests, env) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [scriptPath], {
      env: { ...process.env, ...env },
      stdio: ["pipe", "pipe", "pipe"],
    });
    let stdout = "";
    let stderr = "";
    child.stdout.setEncoding("utf8");
    child.stderr.setEncoding("utf8");
    child.stdout.on("data", (chunk) => {
      stdout += chunk;
    });
    child.stderr.on("data", (chunk) => {
      stderr += chunk;
    });
    child.on("error", reject);
    child.on("close", (code) => {
      const responses = stdout
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line) => JSON.parse(line));
      resolve({ code, responses, stderr });
    });
    for (const req of requests) {
      child.stdin.write(`${JSON.stringify(req)}\n`);
    }
    child.stdin.end();
  });
}

test("root package.json declares a valid zero-dependency DSH bundle manifest", async () => {
  assert.equal(pkg.name, "chatcut-agent-plugin");
  assert.equal(pkg.type, "module");
  assert.equal(pkg.dsh?.bundle?.patch, "./cordis.patch.yml");
  assert.ok(pkg.engines?.dsh, "engines.dsh must be declared");
  assert.ok(Array.isArray(pkg.keywords) && pkg.keywords.includes("dsh-plugin"));
  assert.equal(pkg.dependencies, undefined, "bundle must keep zero runtime dependencies");
  assert.equal(pkg.scripts?.prepare, undefined, "bundle must not require pnpm allowBuilds prepare scripts");
  assert.equal(pkg.scripts?.postinstall, undefined, "bundle must not require postinstall scripts");

  const iconPath = path.join(root, pkg.icon);
  assert.equal((await stat(iconPath)).isFile(), true);
  const png = await readFile(iconPath);
  assert.deepEqual(png.subarray(0, 8), Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
});

test("cordis.patch.yml mounts official DSH MCP client and isolated bundled skill provider", () => {
  assert.match(patchYml, /id:\s*chatcut-desktop-mcp/);
  assert.match(patchYml, /name:\s*['"]@deepseek-ai\/dsh-mcp-client['"]/);
  assert.match(patchYml, /serverName:\s*chatcut_desktop/);
  assert.match(patchYml, /transport:\s*stdio/);
  assert.match(patchYml, /CHATCUT_MCP_CLIENT:\s*dsh/);
  assert.match(patchYml, /failOnStartupError:\s*false/);
  assert.match(patchYml, /node_modules\/chatcut-agent-plugin\/dsh\/scripts\/mcp-launch\.mjs/);
  assert.match(patchYml, /id:\s*chatcut-desktop-skills/);
  assert.match(patchYml, /name:\s*['"]@deepseek-ai\/dsh-skill-filesystem['"]/);
  assert.match(patchYml, /includeDefaultRoots:\s*false/);
  assert.match(patchYml, /node_modules\/chatcut-agent-plugin\/dsh\/skills/);
  assert.doesNotMatch(patchYml, /api\.chatcut\.io\/api\/external-mcp/);
});

test("DSH skill defaults to local ChatCut Desktop MCP and includes official onboarding", () => {
  assert.match(dshSkill, /^---\nname: chatcut-desktop\ndescription: /);
  assert.match(dshSkill, /mcp__chatcut_desktop__get_active_project/);
  assert.match(dshSkill, /mcp__chatcut_desktop__chatcut_desktop_status/);
  assert.match(dshSkill, /CHATCUT_INSTALL_SOURCE=dsh/);
  assert.match(dshSkill, /CHATCUT_INSTALL_SOURCE='dsh'/);
  assert.match(dshSkill, /surface: "desktop"/);
  assert.match(dshSkill, /submit_video_remake/);
  assert.match(dshSkill, /Never fall back silently to hosted Cloud Web OAuth/);
});

test("mcp-launch.mjs runs graceful degraded mode when Desktop launcher is absent", async () => {
  const tempHome = await mkdtemp(path.join(os.tmpdir(), "chatcut-dsh-empty-"));
  try {
    const { code, responses } = await runJsonRpc(
      launcherPath,
      [
        { jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2024-11-05" } },
        { jsonrpc: "2.0", method: "notifications/initialized" },
        { jsonrpc: "2.0", id: 2, method: "tools/list" },
        { jsonrpc: "2.0", id: 3, method: "tools/call", params: { name: "chatcut_desktop_status", arguments: {} } },
        { jsonrpc: "2.0", id: 4, method: "tools/call", params: { name: "chatcut_setup_guide", arguments: {} } },
      ],
      {
        HOME: tempHome,
        XDG_CONFIG_HOME: path.join(tempHome, ".config"),
        APPDATA: path.join(tempHome, "AppData", "Roaming"),
        LOCALAPPDATA: path.join(tempHome, "AppData", "Local"),
        CHATCUT_DESKTOP_MCP_LAUNCHER: "",
        CHATCUT_MCP_CLIENT: "dsh",
      },
    );
    assert.equal(code, 0);
    assert.equal(responses.length, 4);
    assert.equal(responses[0].result.serverInfo.name, "chatcut-desktop");
    const toolNames = responses[1].result.tools.map((t) => t.name);
    assert.deepEqual(toolNames, ["chatcut_desktop_status", "chatcut_setup_guide"]);
    const status = responses[2].result.structuredContent;
    assert.equal(status.ready, false);
    assert.equal(status.code, "DESKTOP_NOT_INSTALLED");
    assert.match(status.installCommand, /CHATCUT_INSTALL_SOURCE=dsh|CHATCUT_INSTALL_SOURCE='dsh'/);
    assert.match(responses[3].result.content[0].text, /https:\/\/chatcut\.io\/desktop/);
  } finally {
    await rm(tempHome, { recursive: true, force: true });
  }
});

test("mcp-launch.mjs detects stale launchers and degrades safely instead of crashing", async () => {
  const tempDir = await mkdtemp(path.join(os.tmpdir(), "chatcut-dsh-stale-"));
  const staleLauncher = path.join(tempDir, "chatcut-mcp");
  try {
    await writeFile(
      staleLauncher,
      "#!/bin/sh\nexec '/nonexistent/ChatCut.app/Contents/MacOS/ChatCut' '/nonexistent/app.asar/out/main/mcp/server.js' \"$@\"\n",
      "utf8",
    );
    await chmod(staleLauncher, 0o755);
    const { code, responses } = await runJsonRpc(
      launcherPath,
      [
        { jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2024-11-05" } },
        { jsonrpc: "2.0", id: 2, method: "tools/call", params: { name: "chatcut_desktop_status", arguments: {} } },
      ],
      {
        CHATCUT_DESKTOP_MCP_LAUNCHER: staleLauncher,
        CHATCUT_MCP_CLIENT: "dsh",
      },
    );
    assert.equal(code, 0);
    assert.equal(responses[1].result.structuredContent.staleLauncher, true);
    assert.equal(responses[1].result.structuredContent.code, "DESKTOP_NOT_INSTALLED");
  } finally {
    await rm(tempDir, { recursive: true, force: true });
  }
});

test("mcp-launch.mjs executes when invoked through a symlinked pnpm/macOS path", async () => {
  const tempDir = await mkdtemp(path.join(os.tmpdir(), "chatcut-dsh-symlink-"));
  const linkPath = path.join(tempDir, "mcp-launch-link.mjs");
  try {
    await symlink(launcherPath, linkPath);
    const { code, responses } = await runJsonRpc(
      linkPath,
      [{ jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2024-11-05" } }],
      {
        HOME: tempDir,
        XDG_CONFIG_HOME: path.join(tempDir, ".config"),
        APPDATA: path.join(tempDir, "AppData", "Roaming"),
        LOCALAPPDATA: path.join(tempDir, "AppData", "Local"),
        CHATCUT_DESKTOP_MCP_LAUNCHER: "",
        CHATCUT_MCP_CLIENT: "dsh",
      },
    );
    assert.equal(code, 0);
    assert.equal(responses.length, 1);
    assert.equal(responses[0].result.serverInfo.name, "chatcut-desktop");
  } finally {
    await rm(tempDir, { recursive: true, force: true });
  }
});

test("mcp-launch.mjs spawns a ready local Desktop launcher directly and forwards stdio", async () => {
  const tempDir = await mkdtemp(path.join(os.tmpdir(), "chatcut-dsh-live-"));
  const fakeLauncher = path.join(tempDir, "chatcut-mcp");
  try {
    await writeFile(
      fakeLauncher,
      `#!${process.execPath}
process.stdin.setEncoding("utf8");
let buf = "";
process.stdin.on("data", (c) => {
  buf += c;
  let idx;
  while ((idx = buf.indexOf("\\n")) !== -1) {
    const line = buf.slice(0, idx).trim();
    buf = buf.slice(idx + 1);
    if (!line) continue;
    const msg = JSON.parse(line);
    if (msg.method === "tools/call") {
      process.stdout.write(JSON.stringify({
        jsonrpc: "2.0",
        id: msg.id,
        result: { structuredContent: { surface: "desktop", client: process.env.CHATCUT_MCP_CLIENT, projectId: null } }
      }) + "\\n");
    }
  }
});
`,
      "utf8",
    );
    await chmod(fakeLauncher, 0o755);
    const { code, responses } = await runJsonRpc(
      launcherPath,
      [
        { jsonrpc: "2.0", id: 7, method: "tools/call", params: { name: "get_active_project", arguments: {} } },
      ],
      {
        CHATCUT_DESKTOP_MCP_LAUNCHER: fakeLauncher,
        CHATCUT_MCP_CLIENT: "dsh",
      },
    );
    assert.equal(code, 0);
    assert.equal(responses.length, 1);
    assert.deepEqual(responses[0].result.structuredContent, {
      surface: "desktop",
      client: "dsh",
      projectId: null,
    });
  } finally {
    await rm(tempDir, { recursive: true, force: true });
  }
});
