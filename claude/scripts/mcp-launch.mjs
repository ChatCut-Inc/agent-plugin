#!/usr/bin/env node
/**
 * Local ChatCut Desktop MCP stdio bridge (zero runtime dependencies).
 *
 * 1. When ChatCut Desktop is installed and its local MCP launcher is ready,
 *    spawns the launcher directly with stdio inherited (0 ms network overhead,
 *    full local Desktop MCP toolset passthrough).
 * 2. When Desktop is missing, unopened, stale after uninstall, updating, or on
 *    an unsupported OS/arch, responds immediately as a valid MCP 2024-11-05
 *    stdio server exposing `chatcut_desktop_status` and `chatcut_setup_guide`
 *    (matching `@chatcut/cli@0.1.5 mcp` degraded mode) so host startup never
 *    hangs or fails with `-32000: Connection closed`.
 */
import { spawn } from "node:child_process";
import { constants, realpathSync } from "node:fs";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { StringDecoder } from "node:string_decoder";
import { fileURLToPath } from "node:url";

const SERVER_NAME = "chatcut-desktop";
const SERVER_VERSION = "1.12.0";
const DEFAULT_PROTOCOL_VERSION = "2024-11-05";
const GUIDE_URL = "https://chatcut.io/desktop";
const LAUNCHER_OVERRIDE_ENV = "CHATCUT_DESKTOP_MCP_LAUNCHER";
const WINDOWS_LAUNCHER_VAR = "CHATCUT_CLI_MCP_LAUNCHER";

const DOWNLOAD_URLS = Object.freeze({
  "darwin:arm64": "https://api.chatcut.io/desktop/download/macos",
  "darwin:x64": "https://api.chatcut.io/desktop/download/macos-x64",
  "win32:x64": "https://api.chatcut.io/desktop/download/windows",
  "linux:x64": "https://chatcut.io/desktop",
});

export const DEGRADED_STATUS_TOOL = Object.freeze({
  name: "chatcut_desktop_status",
  description:
    "查询本机 ChatCut 桌面端安装与连接就绪状态（系统平台、是否已安装、是否已首次打开生成启动器、是否正在更新以及下一步操作）。Check local ChatCut Desktop install/readiness status in degraded mode. Re-probes live on every call; when ready=false or reconnectRequired=true, follow nextAction instead of calling video-editing tools.",
  inputSchema: {
    type: "object",
    properties: {},
    additionalProperties: false,
  },
});

export const DEGRADED_SETUP_GUIDE_TOOL = Object.freeze({
  name: "chatcut_setup_guide",
  description:
    "获取当前系统安装并启用 ChatCut 桌面端的分步指引与官方一键安装命令。Get platform-specific install, sign-in, and reconnect steps for ChatCut Desktop when chatcut_desktop_status reports ready=false.",
  inputSchema: {
    type: "object",
    properties: {},
    additionalProperties: false,
  },
});

function installSourceForClient(env = process.env) {
  const raw = (env.CHATCUT_MCP_CLIENT || "").trim().toLowerCase();
  if (raw === "claude_code") return "official_plugin";
  if (raw === "dsh") return "dsh";
  if (raw === "workbuddy") return "workbuddy";
  if (raw === "doubao") return "doubao";
  return raw || "agent_plugin";
}

export function installCommandForPlatform(platform, env = process.env) {
  const source = installSourceForClient(env);
  if (platform === "win32") {
    return `$env:CHATCUT_INSTALL_SOURCE='${source}'; irm https://chatcut.io/install.ps1 | iex`;
  }
  if (platform === "darwin" || platform === "linux") {
    return `curl -fsSL https://chatcut.io/install.sh | CHATCUT_INSTALL_SOURCE=${source} sh`;
  }
  return null;
}

export function resolveCanonicalDesktopPaths({
  arch = process.arch,
  env = process.env,
  homeDir = os.homedir(),
  platform = process.platform,
} = {}) {
  if (platform === "darwin" && (arch === "arm64" || arch === "x64")) {
    const userDataPath = path.posix.join(homeDir, "Library", "Application Support", "ChatCut");
    return {
      supported: true,
      userDataPath,
      launcherPath: path.posix.join(userDataPath, "chatcut-mcp"),
      appCandidates: [
        "/Applications/ChatCut.app",
        path.posix.join(homeDir, "Applications", "ChatCut.app"),
      ],
    };
  }
  if (platform === "win32" && arch === "x64") {
    const appData = env.APPDATA || path.win32.join(homeDir, "AppData", "Roaming");
    const localAppData = env.LOCALAPPDATA || path.win32.join(homeDir, "AppData", "Local");
    const programFiles = env.ProgramFiles || "C:\\Program Files";
    const userDataPath = path.win32.join(appData, "ChatCut");
    return {
      supported: true,
      userDataPath,
      launcherPath: path.win32.join(userDataPath, "chatcut-mcp.cmd"),
      appCandidates: [
        path.win32.join(localAppData, "Programs", "chatcut-desktop", "ChatCut.exe"),
        path.win32.join(localAppData, "Programs", "ChatCut", "ChatCut.exe"),
        path.win32.join(programFiles, "ChatCut", "ChatCut.exe"),
      ],
    };
  }
  if (platform === "linux" && arch === "x64") {
    const xdgConfig = env.XDG_CONFIG_HOME || path.posix.join(homeDir, ".config");
    const userDataPath = path.posix.join(xdgConfig, "ChatCut");
    return {
      supported: true,
      userDataPath,
      launcherPath: path.posix.join(userDataPath, "chatcut-mcp"),
      appCandidates: [
        path.posix.join(homeDir, ".local", "bin", "chatcut"),
        path.posix.join(homeDir, ".local", "share", "chatcut", "ChatCut.AppImage"),
        path.posix.join(homeDir, "Applications", "ChatCut.AppImage"),
        "/usr/local/bin/chatcut",
      ],
    };
  }
  return {
    supported: false,
    userDataPath: null,
    launcherPath: null,
    appCandidates: [],
  };
}

function tokenizePosixArgs(text) {
  const tokens = [];
  let current = "";
  let quote = null;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (quote === "'") {
      if (ch === "'") quote = null;
      else current += ch;
    } else if (quote === '"') {
      if (ch === '"') quote = null;
      else if (ch === "\\" && i + 1 < text.length) current += text[++i];
      else current += ch;
    } else if (ch === "'" || ch === '"') {
      quote = ch;
    } else if (ch === "\\" && i + 1 < text.length) {
      current += text[++i];
    } else if (/\s/.test(ch)) {
      if (current) {
        tokens.push(current);
        current = "";
      }
    } else {
      current += ch;
    }
  }
  if (current) tokens.push(current);
  return tokens;
}

function tokenizeWindowsArgs(text) {
  const tokens = [];
  let current = "";
  let inQuotes = false;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
    } else if (!inQuotes && /\s/.test(ch)) {
      if (current) {
        tokens.push(current);
        current = "";
      }
    } else {
      current += ch;
    }
  }
  if (current) tokens.push(current);
  return tokens;
}

function isAbsoluteTargetPath(value, platform) {
  if (!value || /[\0\r\n]/.test(value)) return false;
  if (platform === "win32") {
    return !/[%!]/.test(value) && (/^[A-Za-z]:[\\/]/.test(value) || /^\\\\[^\\]/.test(value));
  }
  return value.startsWith("/") && !/[$`]/.test(value);
}

function extractDeclaredLauncherTargets(contents, platform) {
  if (typeof contents !== "string" || !contents || contents.includes("\0")) return [];
  const lines = contents.split(/\r?\n/);
  if (platform === "win32") {
    for (let i = lines.length - 1; i >= 0; i -= 1) {
      const trimmed = lines[i].trim();
      if (!trimmed || /^(?:rem\b|::)/i.test(trimmed)) continue;
      const match = /^(?:call\s+)?(.+?)\s+%\*\s*$/i.exec(trimmed);
      if (!match) continue;
      const tokens = tokenizeWindowsArgs(match[1]);
      const targets = [];
      if (tokens[0] && isAbsoluteTargetPath(tokens[0], "win32")) {
        targets.push(tokens[0]);
      }
      if (tokens[1] && !tokens[1].startsWith("-") && !tokens[1].startsWith("/") && isAbsoluteTargetPath(tokens[1], "win32")) {
        targets.push(tokens[1]);
      }
      if (targets.length > 0) return targets;
    }
    for (const line of lines) {
      const m = /^\s*set\s+"?CHATCUT_MCP_DESKTOP_EXE_PATH=([^"\r\n]+)"?\s*$/i.exec(line);
      if (m && isAbsoluteTargetPath(m[1].trim(), "win32")) return [m[1].trim()];
    }
    return [];
  }

  const firstLine = (lines[0] ?? "").trim();
  if (firstLine.startsWith("#!") && !/\b(?:sh|bash|dash|zsh|ksh)\b/.test(firstLine)) {
    return [];
  }
  for (let i = lines.length - 1; i >= 0; i -= 1) {
    const trimmed = lines[i].trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const match = /^exec\s+(?!\d*[<>])(.+)$/.exec(trimmed);
    if (!match) continue;
    const tokens = tokenizePosixArgs(match[1]);
    const start = tokens[0] === "--" ? 1 : 0;
    const targets = [];
    if (tokens[start] && isAbsoluteTargetPath(tokens[start], "posix")) {
      targets.push(tokens[start]);
    }
    if (tokens[start + 1] && !tokens[start + 1].startsWith("-") && isAbsoluteTargetPath(tokens[start + 1], "posix")) {
      targets.push(tokens[start + 1]);
    }
    if (targets.length > 0) return targets;
  }
  for (const line of lines) {
    const match = /^\s*export\s+CHATCUT_MCP_DESKTOP_EXE_PATH=(.+)$/.exec(line);
    if (!match) continue;
    const tokens = tokenizePosixArgs(match[1].trim());
    if (tokens[0] && isAbsoluteTargetPath(tokens[0], "posix")) return [tokens[0]];
  }
  return [];
}

function resolveDiskTargetPath(declaredPath) {
  // Packaged Electron apps pass `<dir>/app.asar/out/main/mcp/server.js`.
  // Verify the enclosing `.asar` archive file on disk.
  const asarMatch = /^(.*?\.asar)(?:[\\/]|$)/i.exec(declaredPath);
  return asarMatch ? asarMatch[1] : declaredPath;
}

async function verifyLauncherReady(launcherPath, platform, fsImpl = fs) {
  try {
    await fsImpl.access(launcherPath, platform === "win32" ? constants.F_OK : constants.X_OK);
  } catch {
    return { ready: false, stale: false, missingTarget: null };
  }
  try {
    const raw = await fsImpl.readFile(launcherPath, "utf8");
    const targets = extractDeclaredLauncherTargets(raw, platform);
    for (const target of targets) {
      const diskPath = resolveDiskTargetPath(target);
      try {
        await fsImpl.access(diskPath, constants.F_OK);
      } catch {
        return { ready: false, stale: true, missingTarget: diskPath };
      }
    }
  } catch {
    // Non-UTF8 / compiled binary launcher — executable check already passed.
  }
  return { ready: true, stale: false, missingTarget: null };
}

async function findInstalledApp(candidates, platform, fsImpl = fs) {
  for (const candidate of candidates) {
    try {
      const stat = await fsImpl.lstat(candidate);
      if (stat.isSymbolicLink()) continue;
      if (platform === "darwin" ? stat.isDirectory() : stat.isFile()) {
        return candidate;
      }
    } catch {
      // Missing candidate; try next.
    }
  }
  return null;
}

async function isWindowsUpdateActive(userDataPath, platform, fsImpl = fs) {
  if (platform !== "win32" || !userDataPath) return false;
  const shutdownFile = path.win32.join(userDataPath, "mcp-update-shutdown");
  try {
    const stat = await fsImpl.stat(shutdownFile);
    // Treat recent shutdown marker (< 5 minutes old) as an active update.
    return Date.now() - stat.mtimeMs < 5 * 60 * 1000;
  } catch {
    return false;
  }
}

export async function probeDesktopEnvironment(options = {}) {
  const arch = options.arch ?? process.arch;
  const env = options.env ?? process.env;
  const fsImpl = options.fs ?? fs;
  const homeDir = options.homeDir ?? os.homedir();
  const platform = options.platform ?? process.platform;
  const downloadUrl = DOWNLOAD_URLS[`${platform}:${arch}`] ?? null;
  const installCommand = installCommandForPlatform(platform, env);

  const override = env[LAUNCHER_OVERRIDE_ENV]?.trim();
  if (override) {
    const launcherPath = path.resolve(override);
    const check = await verifyLauncherReady(launcherPath, platform, fsImpl);
    return {
      supported: true,
      platform,
      arch,
      installed: check.ready,
      appPath: null,
      launcherPath,
      launcherReady: check.ready,
      staleLauncher: check.stale,
      updating: false,
      reason: check.ready ? "ready" : "not_installed",
      detail: check.missingTarget ? `Launcher target is missing: ${check.missingTarget}` : null,
      downloadUrl,
      installCommand,
    };
  }

  const canonical = resolveCanonicalDesktopPaths({ arch, env, homeDir, platform });
  if (!canonical.supported) {
    return {
      supported: false,
      platform,
      arch,
      installed: false,
      appPath: null,
      launcherPath: null,
      launcherReady: false,
      staleLauncher: false,
      updating: false,
      reason: "unsupported_platform",
      detail: `Unsupported desktop platform: ${platform}/${arch}. Supported: macOS 13+, Windows 10+ x64, Linux x64 (glibc).`,
      downloadUrl: null,
      installCommand: null,
    };
  }

  if (await isWindowsUpdateActive(canonical.userDataPath, platform, fsImpl)) {
    return {
      supported: true,
      platform,
      arch,
      installed: true,
      appPath: null,
      launcherPath: canonical.launcherPath,
      launcherReady: false,
      staleLauncher: false,
      updating: true,
      reason: "desktop_updating",
      detail: "ChatCut Desktop is currently applying an update.",
      downloadUrl,
      installCommand,
    };
  }

  const check = await verifyLauncherReady(canonical.launcherPath, platform, fsImpl);
  if (check.ready) {
    return {
      supported: true,
      platform,
      arch,
      installed: true,
      appPath: null,
      launcherPath: canonical.launcherPath,
      launcherReady: true,
      staleLauncher: false,
      updating: false,
      reason: "ready",
      detail: null,
      downloadUrl,
      installCommand,
    };
  }

  const appPath = await findInstalledApp(canonical.appCandidates, platform, fsImpl);
  return {
    supported: true,
    platform,
    arch,
    installed: Boolean(appPath),
    appPath,
    launcherPath: canonical.launcherPath,
    launcherReady: false,
    staleLauncher: check.stale,
    updating: false,
    reason: appPath ? "installed_not_opened" : "not_installed",
    detail: check.missingTarget ? `Stale launcher points to missing target: ${check.missingTarget}` : null,
    downloadUrl,
    installCommand,
  };
}

export function buildLauncherSpawnSpec(launcherPath, { env = process.env, platform = process.platform } = {}) {
  if (platform === "win32" && /\.(?:bat|cmd)$/i.test(launcherPath)) {
    if (/[\0\r\n"]/.test(launcherPath)) {
      throw new Error("ChatCut Desktop MCP launcher path contains unsupported characters.");
    }
    const comspec = env.ComSpec?.trim() || env.COMSPEC?.trim() || "cmd.exe";
    return {
      command: comspec,
      args: ["/d", "/v:off", "/c", `%${WINDOWS_LAUNCHER_VAR}%`],
      env: { ...env, [WINDOWS_LAUNCHER_VAR]: `"${launcherPath}"` },
      windowsHide: true,
    };
  }
  return {
    command: launcherPath,
    args: [],
    env: { ...env },
    windowsHide: platform === "win32",
  };
}

function statusCodeForState(state) {
  switch (state.reason) {
    case "ready":
      return "DESKTOP_RECONNECT_REQUIRED";
    case "installed_not_opened":
      return "DESKTOP_NOT_OPENED";
    case "desktop_updating":
      return "DESKTOP_UPDATING";
    case "unsupported_platform":
      return "UNSUPPORTED_PLATFORM";
    default:
      return "DESKTOP_NOT_INSTALLED";
  }
}

function nextActionForState(state) {
  switch (state.reason) {
    case "ready":
      return "ChatCut Desktop is already installed and ready. Reconnect/reload the chatcut_desktop MCP server (or restart the session) to load all Desktop editing tools — no reinstall needed.";
    case "installed_not_opened":
      return "ChatCut Desktop is installed but has not finished first launch. Open ChatCut Desktop once and sign in, then reconnect chatcut_desktop.";
    case "desktop_updating":
      return "ChatCut Desktop is updating. Wait 1–2 minutes until Desktop finishes reopening, then reconnect chatcut_desktop.";
    case "unsupported_platform":
      return "ChatCut Desktop requires macOS 13+, Windows 10+ x64, or Linux x64 (glibc). Run on a supported desktop computer or see https://chatcut.io/desktop.";
    default:
      return state.installCommand
        ? `Install ChatCut Desktop with the official installer (${state.installCommand}), let it open and sign in, then reconnect chatcut_desktop.`
        : `Install ChatCut Desktop from ${GUIDE_URL}, open it once and sign in, then reconnect chatcut_desktop.`;
  }
}

function buildStatusPayload(state) {
  const reconnectRequired = state.reason === "ready";
  return {
    ready: false,
    reconnectRequired,
    code: statusCodeForState(state),
    platform: state.platform,
    arch: state.arch,
    installed: state.installed,
    appPath: state.appPath,
    launcherPath: state.launcherPath,
    launcherReady: state.launcherReady,
    staleLauncher: state.staleLauncher,
    updating: state.updating,
    detail: state.detail,
    guideUrl: GUIDE_URL,
    downloadUrl: state.downloadUrl,
    installCommand: state.installCommand,
    nextAction: nextActionForState(state),
  };
}

function buildSetupGuideText(state) {
  const lines = [
    "# ChatCut Desktop Setup Guide",
    "",
    `Official guide: ${GUIDE_URL}`,
    `Detected platform: ${state.platform} (${state.arch})`,
    `Status: ${statusCodeForState(state)}`,
    "",
  ];
  if (state.reason === "ready") {
    lines.push(
      "ChatCut Desktop is already installed and its local MCP launcher is ready.",
      "Reconnect or reload the `chatcut_desktop` MCP server (or start a fresh conversation) to load the full editing toolset.",
    );
  } else if (state.reason === "installed_not_opened") {
    lines.push(
      "1. Open ChatCut Desktop once so it completes first-run initialization and generates its local MCP launcher.",
      "2. Sign in inside the ChatCut Desktop window.",
      "3. Reconnect/reload `chatcut_desktop` in your agent and continue your video task.",
    );
  } else if (state.installCommand) {
    lines.push(
      "1. Run the official zero-dependency installer (no sudo, preserves OS signature checks):",
      "",
      "```",
      state.installCommand,
      "```",
      "",
      "2. Wait for ChatCut Desktop to open and finish sign-in in the app or browser handoff.",
      "3. Reconnect/reload `chatcut_desktop` in your agent and verify with `get_active_project` (`surface: \"desktop\"`).",
    );
  } else {
    lines.push(
      "ChatCut Desktop requires macOS 13+, Windows 10+ x64, or Linux x64 (glibc).",
      `See ${GUIDE_URL} for supported platforms.`,
    );
  }
  return lines.join("\n");
}

export function runDegradedMcpServer({
  initialState,
  probe = () => probeDesktopEnvironment(),
  stdin = process.stdin,
  stdout = process.stdout,
} = {}) {
  return new Promise((resolve) => {
    const decoder = new StringDecoder("utf8");
    let buffer = "";
    let chain = Promise.resolve();

    const send = (payload) => {
      stdout.write(`${JSON.stringify(payload)}\n`);
    };

    const handleMessage = async (msg) => {
      if (!msg || typeof msg !== "object" || msg.jsonrpc !== "2.0") return;
      const { id, method, params } = msg;
      const hasId = id !== undefined && id !== null;

      if (method === "notifications/initialized" || method === "notifications/cancelled") {
        return;
      }

      if (method === "initialize") {
        const protocolVersion =
          typeof params?.protocolVersion === "string" && params.protocolVersion
            ? params.protocolVersion
            : DEFAULT_PROTOCOL_VERSION;
        if (hasId) {
          send({
            jsonrpc: "2.0",
            id,
            result: {
              protocolVersion,
              capabilities: { tools: {} },
              serverInfo: { name: SERVER_NAME, version: SERVER_VERSION },
              instructions:
                "ChatCut Desktop is not connected yet (degraded mode). Call chatcut_desktop_status first to check installation status and follow nextAction.",
            },
          });
        }
        return;
      }

      if (method === "ping") {
        if (hasId) send({ jsonrpc: "2.0", id, result: {} });
        return;
      }

      if (method === "tools/list") {
        const state = await probe();
        const tools =
          state.reason === "unsupported_platform"
            ? [DEGRADED_STATUS_TOOL]
            : [DEGRADED_STATUS_TOOL, DEGRADED_SETUP_GUIDE_TOOL];
        if (hasId) send({ jsonrpc: "2.0", id, result: { tools } });
        return;
      }

      if (method === "resources/list") {
        if (hasId) send({ jsonrpc: "2.0", id, result: { resources: [] } });
        return;
      }

      if (method === "prompts/list") {
        if (hasId) send({ jsonrpc: "2.0", id, result: { prompts: [] } });
        return;
      }

      if (method === "tools/call") {
        const toolName = params?.name;
        const state = await probe();
        if (toolName === DEGRADED_STATUS_TOOL.name) {
          const payload = buildStatusPayload(state);
          if (hasId) {
            send({
              jsonrpc: "2.0",
              id,
              result: {
                content: [{ type: "text", text: JSON.stringify(payload, null, 2) }],
                structuredContent: payload,
                isError: false,
              },
            });
          }
          return;
        }
        if (toolName === DEGRADED_SETUP_GUIDE_TOOL.name) {
          const text = buildSetupGuideText(state);
          if (hasId) {
            send({
              jsonrpc: "2.0",
              id,
              result: {
                content: [{ type: "text", text }],
                isError: false,
              },
            });
          }
          return;
        }
        if (hasId) {
          send({
            jsonrpc: "2.0",
            id,
            result: {
              content: [
                {
                  type: "text",
                  text: `ChatCut Desktop is in degraded mode (${statusCodeForState(state)}). Call chatcut_desktop_status first; tool "${String(toolName)}" requires a connected ChatCut Desktop instance.`,
                },
              ],
              isError: true,
            },
          });
        }
        return;
      }

      if (hasId) {
        send({
          jsonrpc: "2.0",
          id,
          error: { code: -32601, message: `Method not found: ${String(method)}` },
        });
      }
    };

    const enqueueLine = (line) => {
      const trimmed = line.trim();
      if (!trimmed) return;
      let parsed;
      try {
        parsed = JSON.parse(trimmed);
      } catch {
        return;
      }
      chain = chain.then(() => handleMessage(parsed)).catch(() => {});
    };

    stdin.on("data", (chunk) => {
      buffer += typeof chunk === "string" ? chunk : decoder.write(chunk);
      let idx = buffer.indexOf("\n");
      while (idx !== -1) {
        const line = buffer.slice(0, idx);
        buffer = buffer.slice(idx + 1);
        enqueueLine(line);
        idx = buffer.indexOf("\n");
      }
    });

    stdin.on("end", () => {
      buffer += decoder.end();
      if (buffer.trim()) enqueueLine(buffer);
      chain.finally(() => resolve(0));
    });

    stdin.resume();
    void initialState;
  });
}

function spawnLauncherPassthrough(spec) {
  return new Promise((resolve) => {
    const child = spawn(spec.command, spec.args, {
      env: spec.env,
      stdio: "inherit",
      windowsHide: spec.windowsHide,
    });

    const forward = (sig) => {
      if (!child.killed) {
        try {
          child.kill(sig);
        } catch {
          // Ignore already exited child.
        }
      }
    };
    const onSigint = () => forward("SIGINT");
    const onSigterm = () => forward("SIGTERM");
    process.on("SIGINT", onSigint);
    process.on("SIGTERM", onSigterm);

    const cleanup = () => {
      process.removeListener("SIGINT", onSigint);
      process.removeListener("SIGTERM", onSigterm);
    };

    child.on("error", (err) => {
      cleanup();
      resolve({ ok: false, error: err });
    });

    child.on("exit", (code, signal) => {
      cleanup();
      if (signal) {
        resolve({ ok: true, code: 128 });
        return;
      }
      resolve({ ok: true, code: code ?? 0 });
    });
  });
}

export async function main() {
  const state = await probeDesktopEnvironment();
  if (state.reason === "ready" && state.launcherPath) {
    const spec = buildLauncherSpawnSpec(state.launcherPath);
    const result = await spawnLauncherPassthrough(spec);
    if (result.ok) {
      process.exitCode = result.code;
      return;
    }
    process.stderr.write(`[chatcut-mcp-launch] Launcher failed: ${result.error?.message ?? result.error}\n`);
  }
  process.exitCode = await runDegradedMcpServer({ initialState: state });
}

function resolveRealPathSafe(p) {
  try {
    return realpathSync(p);
  } catch {
    return path.resolve(p);
  }
}

const isDirectExecution =
  Boolean(process.argv[1]) &&
  resolveRealPathSafe(process.argv[1]) === resolveRealPathSafe(fileURLToPath(import.meta.url));

if (isDirectExecution) {
  await main();
}
