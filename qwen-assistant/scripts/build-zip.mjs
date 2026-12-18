#!/usr/bin/env node
import { createHash } from "node:crypto";
import { lstat, mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { basename, dirname, join, posix, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { deflateRawSync, crc32 as zlibCrc32 } from "node:zlib";

const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url));
export const QWEN_ASSISTANT_DIR = resolve(SCRIPT_DIR, "..");
export const DEFAULT_PACKAGE_DIR = resolve(QWEN_ASSISTANT_DIR, "chatcut-video-editor");
export const DEFAULT_OUT_DIR = resolve(QWEN_ASSISTANT_DIR, "dist");
export const DEFAULT_OUT_PATH = resolve(DEFAULT_OUT_DIR, "chatcut-video-editor.zip");
export const SKILL_SLUGS = [
  "chatcut-video-editor",
  "chatcut-talking-head-captions",
  "chatcut-motion-graphics-effects",
  "chatcut-ai-video-remake",
  "chatcut-audio-dubbing",
];

export const MAX_ZIP_BYTES = 200 * 1024 * 1024; // 200 MB Qianwen Open Platform limit
export const MAX_SKILL_LINES = 500;
export const MAX_DESCRIPTION_CHARS = 1024;
// Keep each Skill focused so Qianwen's auto-generated assets/tool_schema.json
// never overflows the model context window during read_file("<slug>/SKILL.md").
export const MAX_TOOLS_PER_SKILL = 35;
export const NAME_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
// Qianwen console assigns keys like APP_ChatCut_default@@mcp8QL96AUh (and simpler keys in tests).
export const MCP_KEY_PATTERN = /^[a-zA-Z0-9_-]+(?:@@[a-zA-Z0-9_-]+)?$/;

// Verified canonical hosted ChatCut external MCP tool names
// (from ChatCut apps/backend/src/external-mcp/{tool-names,tool-filter}.ts,
//  project-tools/mcp/tools/external/index.ts, and skill-tools/server.ts).
export const HOSTED_CHAT_MCP_TOOLS = new Set([
  // Adapter tools (cloud-safe hosted subset)
  "list_projects",
  "create_project",
  "target_project",
  "duplicate_project",
  "delete_project",
  "restore_project",
  "get_editor_url",
  "import_media",
  // Core project, timeline, asset, script, caption & library tools
  "read_project",
  "edit_project",
  "preview_timeline",
  "inspect_item",
  "browse_assets",
  "inspect_asset",
  "browse_library",
  "find_transcript",
  "manage_transcript",
  "trigger_transcript",
  "manage_design_style",
  "manage_template",
  "manage_skill",
  "edit_item",
  "split_item",
  "detach_audio",
  "smooth_audio",
  "multicam_sync",
  "edit_track",
  "edit_asset",
  "create_motion_graphic_from_code",
  "create_shader_from_code",
  "manage_media_pool",
  "manage_timelines",
  "clean_script",
  "read_captions",
  "edit_captions",
  "track_progress",
  "manage_markers",
  "read_script",
  "apply_script",
  "request_asset_download",
  "search_stock_media",
  "web_browser",
  "isolate_voice",
  // Skill / generation / export tools (hosted subset)
  "read_billing",
  "estimate_generation",
  "export_motion_graphic_prores",
  "manage_avatar",
  "manage_character",
  "manage_product",
  "manage_voice",
  "search_fonts",
  "submit_export",
  "submit_avatar_video",
  "submit_image",
  "submit_music",
  "submit_shader",
  "submit_sound",
  "submit_video",
  "video_translation",
  "submit_lipsync",
  "submit_video_remake",
  "detect_scene_cuts",
  "detect_people",
  "recover_video_remake",
  "submit_voice",
  "track_export",
]);

export const FORBIDDEN_PATTERNS = [
  { label: "Qwen Work Chinese brand", re: /千问办公/ },
  { label: "Qwen Work English brand", re: /\bQwen Work\b/i },
  { label: "WorkBuddy host reference", re: /\bWorkBuddy\b/i },
  { label: "Qwen Work internal query/action tool", re: /\b(?:qw_query|qw_action|qwenwork_mcp_tool)\w*\b/ },
  { label: "Local upload/media helper script", re: /upload-media(?:\.mjs)?|serve-local-media(?:\.mjs)?/ },
  { label: "Local media CLI dependency", re: /\b(?:ffmpeg|ffprobe)\b/i },
  { label: "Local runtime dependency", re: /\bNode\.js\b|\blibrosa\b|\$WORKSPACE_DIR\b|ai-working\// },
  { label: "Desktop-only / retired / hidden MCP tool", re: /\b(?:push_asset|import_local_file|get_active_project|submit_video_translation|get_guidelines|manage_fish_audio_voice|manage_custom_voice|request_asset_upload_url|finalize_uploaded_asset|submit_motion_graphic)\b/ },
  { label: "Out-of-scope Qianwen V1 account/diagnostic/connector tool", re: /\b(?:manage_memory|read_chat_history|read_diagnostic_evidence|report_user_friction|manage_user_files|list_connectors|manage_connectors|discover_connectors|connect_plugin|call_connector_tool|dropbox_list_files|dropbox_import_file|dropbox_upload_file|x_get_statistics|x_publish|x_delete_post)\b/ },
  { label: "Incompatible widget or foreign form UI", re: /<widget\b|<form-textarea\b|<form-visual\b|<choices\b|<clone-voice\b|\bwidget-forms\b|\bAskUserQuestion\b|\bask_followup_questions\b|visualize\.show_widget/ },
  { label: "Boot token or private handoff leak", re: /editor-boot-token|\bbrowserHandoff\b/ },
];

const JUNK_SEGMENT_RE = /^(?:\.DS_Store|Thumbs\.db|__MACOSX|\.env(?:\..*)?)$|\.zip$/i;

// Deterministic CRC-32 fallback for older Node versions without zlib.crc32.
const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

function computeCrc32(buf) {
  if (typeof zlibCrc32 === "function") {
    return zlibCrc32(buf) >>> 0;
  }
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    crc = CRC_TABLE[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function unquoteYamlScalar(raw) {
  const trimmed = raw.trim();
  if (trimmed.length >= 2 && trimmed.startsWith('"') && trimmed.endsWith('"')) {
    return trimmed
      .slice(1, -1)
      .replace(/\\"/g, '"')
      .replace(/\\n/g, "\n")
      .replace(/\\\\/g, "\\");
  }
  if (trimmed.length >= 2 && trimmed.startsWith("'") && trimmed.endsWith("'")) {
    return trimmed.slice(1, -1).replace(/''/g, "'");
  }
  return trimmed;
}

function isYamlStringScalar(raw) {
  const trimmed = raw.trim();
  if (trimmed.length === 0) return false;
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return true;
  }
  if (/^(?:true|false|null|~|-?\d+(?:\.\d+)?)$/i.test(trimmed)) {
    return false;
  }
  if (trimmed.startsWith("[") || trimmed.startsWith("{")) {
    return false;
  }
  return true;
}

export function parseFrontmatter(markdown) {
  const match = markdown.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
  if (!match) {
    throw new Error("Missing or malformed YAML frontmatter delimited by ---");
  }
  const rawYaml = match[1];
  const body = markdown.slice(match[0].length);
  const lines = rawYaml.split(/\r?\n/);

  const data = {};
  const rawMetaValues = {};
  let currentKey = null;
  let currentMode = null; // "list" | "map"

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim() || line.trim().startsWith("#")) continue;

    const indent = line.match(/^(\s*)/)[1].length;
    if (indent === 0) {
      currentKey = null;
      currentMode = null;
      const kv = line.match(/^([A-Za-z0-9_-]+):(.*)$/);
      if (!kv) {
        throw new Error(`Unsupported frontmatter line ${i + 1}: ${line}`);
      }
      const key = kv[1];
      const rest = kv[2].trim();
      if (rest === "") {
        currentKey = key;
        currentMode = null;
      } else if (rest.startsWith("[") && rest.endsWith("]")) {
        const inner = rest.slice(1, -1).trim();
        data[key] = inner
          ? inner.split(",").map((item) => unquoteYamlScalar(item))
          : [];
      } else {
        data[key] = unquoteYamlScalar(rest);
      }
    } else {
      if (!currentKey) {
        throw new Error(`Unexpected indented frontmatter line ${i + 1}: ${line}`);
      }
      const listMatch = line.match(/^\s+-\s+(.*)$/);
      if (listMatch) {
        if (currentMode === "map") {
          throw new Error(`Mixed map and list under "${currentKey}" at line ${i + 1}`);
        }
        currentMode = "list";
        if (!Array.isArray(data[currentKey])) data[currentKey] = [];
        data[currentKey].push(unquoteYamlScalar(listMatch[1]));
      } else {
        const mapMatch = line.match(/^\s+([A-Za-z0-9_-]+):\s*(.*)$/);
        if (!mapMatch) {
          throw new Error(`Unsupported nested frontmatter line ${i + 1}: ${line}`);
        }
        if (currentMode === "list") {
          throw new Error(`Mixed list and map under "${currentKey}" at line ${i + 1}`);
        }
        currentMode = "map";
        if (!data[currentKey] || typeof data[currentKey] !== "object" || Array.isArray(data[currentKey])) {
          data[currentKey] = {};
        }
        const subKey = mapMatch[1];
        const subRaw = mapMatch[2];
        data[currentKey][subKey] = unquoteYamlScalar(subRaw);
        if (currentKey === "metadata") {
          rawMetaValues[subKey] = subRaw;
        }
      }
    }
  }

  return { data, rawMetaValues, rawYaml, body, headerBlock: match[0] };
}

export function rewriteAllowedTools(markdown, mcpKey) {
  if (!mcpKey) return markdown;
  if (!MCP_KEY_PATTERN.test(mcpKey)) {
    throw new Error(`Invalid --mcp-key "${mcpKey}": must match ${MCP_KEY_PATTERN}`);
  }
  const match = markdown.match(/^(---\r?\n)([\s\S]*?)(\r?\n---(?:\r?\n|$))/);
  if (!match) {
    throw new Error("Cannot rewrite allowed-tools: missing YAML frontmatter");
  }
  const [, openDelim, rawYaml, closeDelim] = match;
  const body = markdown.slice(match[0].length);
  const lines = rawYaml.split(/\r?\n/);

  let inAllowedTools = false;
  let rewrittenCount = 0;
  const outLines = lines.map((line) => {
    const indent = line.match(/^(\s*)/)[1].length;
    if (indent === 0) {
      if (/^allowed-tools:\s*$/.test(line)) {
        inAllowedTools = true;
        return line;
      }
      inAllowedTools = false;
      const inlineMatch = line.match(/^allowed-tools:\s+(.+)$/);
      if (inlineMatch) {
        const tokens = inlineMatch[1]
          .trim()
          .split(/\s+/)
          .filter(Boolean)
          .map((token) => {
            rewrittenCount++;
            const clean = unquoteYamlScalar(token);
            return clean.startsWith(`${mcpKey}.`) ? clean : `${mcpKey}.${clean}`;
          });
        return `allowed-tools: ${tokens.join(" ")}`;
      }
      return line;
    }
    if (inAllowedTools) {
      const itemMatch = line.match(/^(\s+-\s+)(.+)$/);
      if (itemMatch) {
        const [, prefix, rawVal] = itemMatch;
        const clean = unquoteYamlScalar(rawVal);
        const prefixed = clean.startsWith(`${mcpKey}.`) ? clean : `${mcpKey}.${clean}`;
        rewrittenCount++;
        return `${prefix}${prefixed}`;
      }
    }
    return line;
  });

  if (rewrittenCount === 0) {
    throw new Error("Expected at least one allowed-tools entry to rewrite in SKILL.md");
  }

  return `${openDelim}${outLines.join("\n")}${closeDelim}${body}`;
}

const HOSTED_TOOL_ALTERNATION = [...HOSTED_CHAT_MCP_TOOLS]
  .sort((a, b) => b.length - a.length)
  .join("|");
const BACKTICK_TOOL_RE = new RegExp(`(\`)(${HOSTED_TOOL_ALTERNATION})(?=\`|\\(|\\s)`, "g");

// Rewrite backticked hosted MCP tool references inside packaged Markdown files
// (`list_projects`, `estimate_generation(...)`, `manage_voice action="list"`) to
// `<mcpKey>.<tool>` so Qianwen's generic tool dispatcher always receives the full
// registered tool name from assets/tool_schema.json (while leaving quoted argument
// values like `{ tool: "submit_video_remake" }` untouched).
export function rewriteMarkdownToolRefs(markdown, mcpKey, { isRootSkillMd = false } = {}) {
  if (!mcpKey) return markdown;
  if (!MCP_KEY_PATTERN.test(mcpKey)) {
    throw new Error(`Invalid --mcp-key "${mcpKey}": must match ${MCP_KEY_PATTERN}`);
  }
  let frontmatter = "";
  let body = markdown;
  if (isRootSkillMd) {
    const fm = markdown.match(/^---\r?\n[\s\S]*?\r?\n---(?:\r?\n|$)/);
    if (fm) {
      frontmatter = fm[0];
      body = markdown.slice(fm[0].length);
    }
  }
  let rewrittenBody = body.replace(BACKTICK_TOOL_RE, `$1${mcpKey}.$2`);
  if (isRootSkillMd) {
    const prefixRule = `> **工具调用前缀约束**：调用任何 ChatCut MCP 工具时，\`tool_name\` 必须始终使用完整前缀名（\`${mcpKey}.<tool_name>\`，例如 \`${mcpKey}.list_projects\`），严禁省略 \`${mcpKey}.\` 前缀。\n\n`;
    rewrittenBody = rewrittenBody.replace(/(^# [^\r\n]+\r?\n\r?\n)/m, `$1${prefixRule}`);
  }
  return `${frontmatter}${rewrittenBody}`;
}

function stripFencedCodeBlocks(markdown) {
  return markdown.replace(/```[\s\S]*?```/g, "");
}

function collectRelativeReferences(markdown) {
  const cleaned = stripFencedCodeBlocks(markdown);
  const refs = new Set();

  // Markdown links: [text](target)
  const linkRe = /!?\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;
  for (const m of cleaned.matchAll(linkRe)) {
    const target = m[1].trim();
    if (/^(?:https?:|mailto:|#)/i.test(target)) continue;
    const withoutFragment = target.split("#")[0].split("?")[0];
    if (withoutFragment) refs.add(withoutFragment);
  }

  // Backticked local references/ or examples/ paths
  const codeRefRe = /`((?:references|examples)\/[A-Za-z0-9._/-]+\.md)`/g;
  for (const m of cleaned.matchAll(codeRefRe)) {
    refs.add(m[1]);
  }

  return [...refs];
}

async function walkNoSymlinks(dir, rootDir, errors) {
  const files = [];
  const entries = (await readdir(dir)).sort();
  for (const name of entries) {
    if (JUNK_SEGMENT_RE.test(name) || name.startsWith(".")) {
      errors.push(`Disallowed hidden or junk file: ${relative(rootDir, join(dir, name))}`);
      continue;
    }
    const full = join(dir, name);
    const info = await lstat(full);
    if (info.isSymbolicLink()) {
      errors.push(`Symlink is forbidden in Qianwen package: ${relative(rootDir, full)}`);
      continue;
    }
    if (info.isDirectory()) {
      files.push(...(await walkNoSymlinks(full, rootDir, errors)));
    } else if (info.isFile()) {
      files.push(full);
    } else {
      errors.push(`Unsupported non-regular filesystem entry: ${relative(rootDir, full)}`);
    }
  }
  return files;
}

function validateDescription(desc, label, errors) {
  if (typeof desc !== "string" || desc.trim().length === 0) {
    errors.push(`${label}: missing or empty frontmatter description`);
    return;
  }
  if (desc.length > MAX_DESCRIPTION_CHARS) {
    errors.push(`${label}: description length ${desc.length} exceeds ${MAX_DESCRIPTION_CHARS} chars`);
  }
  if (/https?:\/\//i.test(desc)) {
    errors.push(`${label}: description must not contain URLs`);
  }
  if (/\.mjs\b|scripts\/|\/api\//i.test(desc)) {
    errors.push(`${label}: description must not contain internal script or API paths`);
  }
}

export async function validatePackage(packageDir = DEFAULT_PACKAGE_DIR, options = {}) {
  const errors = [];
  const resolvedDir = resolve(packageDir);
  const rootName = basename(resolvedDir);

  if (!NAME_PATTERN.test(rootName) || rootName.length > 64) {
    errors.push(`Root directory name "${rootName}" must be 1–64 lowercase kebab-case characters`);
  }

  const rootInfo = await lstat(resolvedDir).catch(() => null);
  if (!rootInfo || !rootInfo.isDirectory() || rootInfo.isSymbolicLink()) {
    throw new Error(`Package root does not exist or is not a regular directory: ${resolvedDir}`);
  }

  const allFiles = await walkNoSymlinks(resolvedDir, resolvedDir, errors);
  const regularFileSet = new Set(allFiles.map((f) => resolve(f)));

  // Check LICENSE
  const licensePath = join(resolvedDir, "LICENSE");
  if (!regularFileSet.has(licensePath)) {
    errors.push("Missing regular LICENSE file inside package root");
  }

  // Ensure strictly ONE SKILL.md (at package root): nested SKILL.md files trigger
  // Qianwen skill/importParse 60s gateway timeouts and are ignored by importConfirm.
  for (const filePath of allFiles) {
    const relPosix = relative(resolvedDir, filePath).split(/[\\/]/).join("/");
    if (relPosix !== "SKILL.md" && basename(filePath) === "SKILL.md") {
      errors.push(`Disallowed nested SKILL.md "${relPosix}" (use references/<guide>/guide.md instead)`);
    }
  }

  // Discover scenario guides under references/<guide>/guide.md
  const refsRoot = join(resolvedDir, "references");
  const guideDirs = [];
  const refsInfo = await lstat(refsRoot).catch(() => null);
  if (!refsInfo || !refsInfo.isDirectory() || refsInfo.isSymbolicLink()) {
    errors.push("Missing references/ directory containing cloud scenario guides");
  } else {
    for (const name of (await readdir(refsRoot)).sort()) {
      if (name.startsWith(".") || JUNK_SEGMENT_RE.test(name)) continue;
      const full = join(refsRoot, name);
      const info = await lstat(full);
      if (info.isDirectory() && !info.isSymbolicLink()) {
        guideDirs.push(name);
      }
    }
    if (guideDirs.length === 0) {
      errors.push("references/ must contain at least one scenario guide directory");
    }
  }

  const stats = {
    rootName,
    guides: [],
    totalFiles: allFiles.length,
    skillLines: 0,
    maxGuideLines: 0,
    toolCount: 0,
  };

  // Validate root SKILL.md
  const rootSkillPath = join(resolvedDir, "SKILL.md");
  if (!regularFileSet.has(rootSkillPath)) {
    errors.push("Missing SKILL.md at package root");
  } else {
    const skillText = await readFile(rootSkillPath, "utf8");
    const skillLines = skillText.split(/\r?\n/).length;
    stats.skillLines = skillLines;
    if (skillLines >= MAX_SKILL_LINES) {
      errors.push(`SKILL.md has ${skillLines} lines (must be strictly < ${MAX_SKILL_LINES})`);
    }
    try {
      const { data, rawMetaValues } = parseFrontmatter(skillText);
      if (data.name !== rootName) {
        errors.push(`SKILL.md name "${data.name}" must equal root directory "${rootName}"`);
      }
      if (!NAME_PATTERN.test(String(data.name ?? "")) || String(data.name ?? "").length > 64) {
        errors.push(`SKILL.md name "${data.name}" violates kebab-case 1–64 char rule`);
      }
      if (data.skill_type !== "mcp_interface") {
        errors.push(`SKILL.md skill_type must be "mcp_interface", got "${data.skill_type}"`);
      }
      if (typeof data.domain !== "string" || !data.domain.trim()) {
        errors.push("SKILL.md must define non-empty string domain");
      }
      if (typeof data.scope !== "string" || !data.scope.trim()) {
        errors.push("SKILL.md must define non-empty string scope");
      }
      if (typeof data.trigger !== "string" || !data.trigger.trim()) {
        errors.push("SKILL.md must define non-empty string trigger");
      }
      if (typeof data.not_trigger !== "string" || !data.not_trigger.trim()) {
        errors.push("SKILL.md must define non-empty string not_trigger");
      }
      validateDescription(data.description, "SKILL.md", errors);

      // metadata checks
      if (!data.metadata || typeof data.metadata !== "object" || Array.isArray(data.metadata)) {
        errors.push("SKILL.md must define metadata map");
      } else {
        for (const reqKey of ["author", "version", "homepage", "tags"]) {
          if (typeof data.metadata[reqKey] !== "string" || !data.metadata[reqKey].trim()) {
            errors.push(`SKILL.md metadata.${reqKey} must be a non-empty string`);
          }
        }
        for (const [k, rawVal] of Object.entries(rawMetaValues)) {
          if (!isYamlStringScalar(rawVal)) {
            errors.push(`SKILL.md metadata.${k} must be a YAML string value, got ${rawVal}`);
          }
        }
      }

      // allowed-tools must list real verified hosted ChatCut MCP tool names
      const tools = Array.isArray(data["allowed-tools"]) ? data["allowed-tools"] : [];
      stats.toolCount = tools.length;
      if (tools.length === 0) {
        errors.push("SKILL.md must declare at least one hosted MCP tool in allowed-tools");
      }
      if (tools.length > MAX_TOOLS_PER_SKILL) {
        errors.push(
          `SKILL.md declares ${tools.length} allowed-tools (max ${MAX_TOOLS_PER_SKILL} per Skill to prevent Qianwen tool_schema.json context overflow)`,
        );
      }
      const seenTools = new Set();
      for (const tool of tools) {
        if (seenTools.has(tool)) {
          errors.push(`SKILL.md allowed-tools has duplicate "${tool}"`);
        }
        seenTools.add(tool);
        if (!HOSTED_CHAT_MCP_TOOLS.has(tool)) {
          errors.push(`SKILL.md references unknown or non-hosted MCP tool "${tool}"`);
        }
      }

      // Every guide directory must be linked from SKILL.md
      for (const guide of guideDirs) {
        if (!skillText.includes(`(references/${guide}/guide.md)`)) {
          errors.push(`SKILL.md does not route to references/${guide}/guide.md`);
        }
      }
    } catch (err) {
      errors.push(`SKILL.md frontmatter error: ${err.message}`);
    }
  }

  // Validate every scenario guide under references/<guide>/guide.md
  for (const guideDir of guideDirs) {
    if (!NAME_PATTERN.test(guideDir) || guideDir.length > 64) {
      errors.push(`Guide directory "${guideDir}" must be 1–64 lowercase kebab-case characters`);
    }
    const guidePath = join(refsRoot, guideDir, "guide.md");
    if (!regularFileSet.has(guidePath)) {
      errors.push(`Guide "${guideDir}" is missing references/${guideDir}/guide.md`);
      continue;
    }
    const text = await readFile(guidePath, "utf8");
    const lines = text.split(/\r?\n/).length;
    stats.maxGuideLines = Math.max(stats.maxGuideLines, lines);
    if (lines >= MAX_SKILL_LINES) {
      errors.push(`references/${guideDir}/guide.md has ${lines} lines (must be strictly < ${MAX_SKILL_LINES})`);
    }
    stats.guides.push({ name: guideDir, lines });
  }

  // Validate relative references and forbidden content across ALL files
  for (const filePath of allFiles) {
    const relPath = relative(resolvedDir, filePath);
    if (/\.(png|jpg|jpeg|gif|webp|ico)$/i.test(filePath)) continue;
    const text = await readFile(filePath, "utf8");

    for (const { label, re } of FORBIDDEN_PATTERNS) {
      const hit = text.match(re);
      if (hit) {
        errors.push(`${relPath}: forbidden content (${label}): matched "${hit[0]}"`);
      }
    }

    if (filePath.endsWith(".md")) {
      const refs = collectRelativeReferences(text);
      for (const ref of refs) {
        const resolvedRef = resolve(dirname(filePath), ref);
        const relFromRoot = relative(resolvedDir, resolvedRef);
        if (relFromRoot.startsWith("..") || relFromRoot === "") {
          errors.push(`${relPath}: relative reference "${ref}" escapes package root`);
        } else if (!regularFileSet.has(resolvedRef)) {
          errors.push(`${relPath}: broken relative reference "${ref}"`);
        }
      }
    }
  }

  if (options.mcpKey !== undefined && options.mcpKey !== null && options.mcpKey !== "") {
    if (!MCP_KEY_PATTERN.test(options.mcpKey)) {
      errors.push(`Invalid --mcp-key "${options.mcpKey}": must match ${MCP_KEY_PATTERN}`);
    }
  }

  return {
    ok: errors.length === 0,
    errors,
    files: allFiles,
    guideDirs,
    stats,
  };
}

// Pure-Node deterministic ZIP archive writer (PKWARE 2.0, UTF-8 filenames, fixed DOS timestamp).
// Emits explicit directory entries alongside file entries to match Info-ZIP `zip -r` behavior
// for Java/Python/Go ZIP importers that inspect `entry.isDirectory()`.
export function createDeterministicZipBuffer(entries) {
  // Deterministic fixed timestamp: 2026-01-01 00:00:00
  const DOS_TIME = 0x0000;
  const DOS_DATE = ((2026 - 1980) << 9) | (1 << 5) | 1;
  const UTF8_FLAG = 0x0800;
  const VERSION_MADE_BY = (3 << 8) | 20; // Unix + 2.0
  const VERSION_NEEDED = 20;
  const EXT_ATTR_REGULAR_0644 = (0o100644 << 16) >>> 0;
  const EXT_ATTR_DIR_0755 = ((0o040755 << 16) | 0x10) >>> 0;

  // Derive unique directory prefixes from all file paths
  const dirSet = new Set();
  for (const entry of entries) {
    const parts = entry.name.split("/");
    for (let i = 1; i < parts.length; i++) {
      dirSet.add(`${parts.slice(0, i).join("/")}/`);
    }
  }

  const allEntries = [
    ...[...dirSet].map((dirName) => ({ name: dirName, isDirectory: true, data: Buffer.alloc(0) })),
    ...entries.map((e) => ({ name: e.name, isDirectory: false, data: e.data })),
  ].sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));

  const localParts = [];
  const centralParts = [];
  let offset = 0;

  for (const entry of allEntries) {
    const nameBuf = Buffer.from(entry.name, "utf8");
    const raw = entry.isDirectory
      ? Buffer.alloc(0)
      : Buffer.isBuffer(entry.data)
        ? entry.data
        : Buffer.from(entry.data, "utf8");
    const deflated = entry.isDirectory ? Buffer.alloc(0) : deflateRawSync(raw, { level: 9 });
    const useDeflate = !entry.isDirectory && deflated.length < raw.length;
    const method = useDeflate ? 8 : 0;
    const payload = useDeflate ? deflated : raw;
    const crc = entry.isDirectory ? 0 : computeCrc32(raw);
    const extAttr = entry.isDirectory ? EXT_ATTR_DIR_0755 : EXT_ATTR_REGULAR_0644;

    const localHeader = Buffer.alloc(30);
    localHeader.writeUInt32LE(0x04034b50, 0);
    localHeader.writeUInt16LE(VERSION_NEEDED, 4);
    localHeader.writeUInt16LE(UTF8_FLAG, 6);
    localHeader.writeUInt16LE(method, 8);
    localHeader.writeUInt16LE(DOS_TIME, 10);
    localHeader.writeUInt16LE(DOS_DATE, 12);
    localHeader.writeUInt32LE(crc, 14);
    localHeader.writeUInt32LE(payload.length, 18);
    localHeader.writeUInt32LE(raw.length, 22);
    localHeader.writeUInt16LE(nameBuf.length, 26);
    localHeader.writeUInt16LE(0, 28);

    localParts.push(localHeader, nameBuf, payload);

    const centralHeader = Buffer.alloc(46);
    centralHeader.writeUInt32LE(0x02014b50, 0);
    centralHeader.writeUInt16LE(VERSION_MADE_BY, 4);
    centralHeader.writeUInt16LE(VERSION_NEEDED, 6);
    centralHeader.writeUInt16LE(UTF8_FLAG, 8);
    centralHeader.writeUInt16LE(method, 10);
    centralHeader.writeUInt16LE(DOS_TIME, 12);
    centralHeader.writeUInt16LE(DOS_DATE, 14);
    centralHeader.writeUInt32LE(crc, 16);
    centralHeader.writeUInt32LE(payload.length, 20);
    centralHeader.writeUInt32LE(raw.length, 24);
    centralHeader.writeUInt16LE(nameBuf.length, 28);
    centralHeader.writeUInt16LE(0, 30);
    centralHeader.writeUInt16LE(0, 32);
    centralHeader.writeUInt16LE(0, 34);
    centralHeader.writeUInt16LE(0, 36);
    centralHeader.writeUInt32LE(extAttr, 38);
    centralHeader.writeUInt32LE(offset, 42);

    centralParts.push(centralHeader, nameBuf);
    offset += localHeader.length + nameBuf.length + payload.length;
  }

  const centralDir = Buffer.concat(centralParts);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(0, 4);
  eocd.writeUInt16LE(0, 6);
  eocd.writeUInt16LE(allEntries.length, 8);
  eocd.writeUInt16LE(allEntries.length, 10);
  eocd.writeUInt32LE(centralDir.length, 12);
  eocd.writeUInt32LE(offset, 16);
  eocd.writeUInt16LE(0, 20);

  return Buffer.concat([...localParts, centralDir, eocd]);
}

export async function buildZip({
  packageDir = DEFAULT_PACKAGE_DIR,
  outPath = DEFAULT_OUT_PATH,
  mcpKey = "",
  validateOnly = false,
} = {}) {
  const validation = await validatePackage(packageDir, { mcpKey });
  if (!validation.ok) {
    const err = new Error(
      `Qianwen Assistant package validation failed (${validation.errors.length} error(s)):\n- ${validation.errors.join("\n- ")}`,
    );
    err.validationErrors = validation.errors;
    throw err;
  }

  const resolvedDir = resolve(packageDir);
  const rootName = basename(resolvedDir);
  const zipEntries = [];

  for (const filePath of validation.files) {
    const relPosix = relative(resolvedDir, filePath).split(/[\\/]/).join("/");
    const zipEntryName = posix.join(rootName, relPosix);
    const isRootSkillMd = relPosix === "SKILL.md";

    let data = await readFile(filePath);
    if (isRootSkillMd && mcpKey) {
      const withFrontmatter = rewriteAllowedTools(data.toString("utf8"), mcpKey);
      const rewritten = rewriteMarkdownToolRefs(withFrontmatter, mcpKey, { isRootSkillMd: true });
      // Verify rewritten frontmatter parses cleanly and every tool is properly prefixed.
      const parsed = parseFrontmatter(rewritten);
      const tools = parsed.data["allowed-tools"] ?? [];
      for (const t of tools) {
        if (!t.startsWith(`${mcpKey}.`)) {
          throw new Error(`Post-rewrite check failed in ${relPosix}: "${t}" missing prefix "${mcpKey}."`);
        }
      }
      data = Buffer.from(rewritten, "utf8");
    } else if (mcpKey && relPosix.endsWith(".md")) {
      const rewritten = rewriteMarkdownToolRefs(data.toString("utf8"), mcpKey, { isRootSkillMd: false });
      data = Buffer.from(rewritten, "utf8");
    }

    zipEntries.push({ name: zipEntryName, data });
  }

  if (validateOnly) {
    return {
      ok: true,
      validateOnly: true,
      stats: validation.stats,
      entryCount: zipEntries.length,
    };
  }

  const zipBuffer = createDeterministicZipBuffer(zipEntries);
  if (zipBuffer.length === 0 || zipBuffer.length > MAX_ZIP_BYTES) {
    throw new Error(`ZIP size ${zipBuffer.length} bytes out of valid range (1..${MAX_ZIP_BYTES})`);
  }

  const resolvedOut = resolve(outPath);
  await mkdir(dirname(resolvedOut), { recursive: true });
  await writeFile(resolvedOut, zipBuffer);

  const sha256 = createHash("sha256").update(zipBuffer).digest("hex");
  return {
    ok: true,
    outPath: resolvedOut,
    bytes: zipBuffer.length,
    sha256,
    mcpKey: mcpKey || null,
    entryCount: zipEntries.length,
    stats: validation.stats,
  };
}

export async function buildAllZips({
  skills = SKILL_SLUGS,
  outDir = DEFAULT_OUT_DIR,
  mcpKey = "",
  validateOnly = false,
} = {}) {
  const results = [];
  for (const slug of skills) {
    const packageDir = resolve(QWEN_ASSISTANT_DIR, slug);
    const outPath = resolve(outDir, `${slug}.zip`);
    results.push(await buildZip({ packageDir, outPath, mcpKey, validateOnly }));
  }
  return {
    ok: true,
    validateOnly,
    mcpKey: mcpKey || null,
    skillCount: results.length,
    skills: results,
  };
}

function parseCliArgs(argv) {
  const args = {
    all: false,
    skill: "",
    packageDir: "",
    outPath: "",
    outDir: DEFAULT_OUT_DIR,
    mcpKey: "",
    validateOnly: false,
  };

  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (token === "--all") {
      args.all = true;
    } else if (token === "--skill") {
      const val = argv[++i];
      if (!val) throw new Error("--skill requires a value");
      args.skill = val;
    } else if (token.startsWith("--skill=")) {
      args.skill = token.slice("--skill=".length);
    } else if (token === "--mcp-key") {
      const val = argv[++i];
      if (!val) throw new Error("--mcp-key requires a value");
      args.mcpKey = val;
    } else if (token.startsWith("--mcp-key=")) {
      args.mcpKey = token.slice("--mcp-key=".length);
    } else if (token === "--out") {
      const val = argv[++i];
      if (!val) throw new Error("--out requires a path");
      args.outPath = val;
    } else if (token.startsWith("--out=")) {
      args.outPath = token.slice("--out=".length);
    } else if (token === "--out-dir") {
      const val = argv[++i];
      if (!val) throw new Error("--out-dir requires a path");
      args.outDir = val;
    } else if (token.startsWith("--out-dir=")) {
      args.outDir = token.slice("--out-dir=".length);
    } else if (token === "--package-dir") {
      const val = argv[++i];
      if (!val) throw new Error("--package-dir requires a path");
      args.packageDir = val;
    } else if (token === "--validate-only") {
      args.validateOnly = true;
    } else if (token === "-h" || token === "--help") {
      console.log(
        [
          "Usage: node qwen-assistant/scripts/build-zip.mjs [options]",
          "",
          "Options:",
          "  --all                Validate/build all 5 ChatCut Connector Skills into --out-dir",
          "  --skill <slug>       Build one named Skill (chatcut-video-editor, etc.)",
          "  --mcp-key <key>      Prefix SKILL.md allowed-tools with <key>.<tool> (supports @@ keys)",
          "  --out <path>         Output ZIP path for single-Skill build",
          "  --out-dir <dir>      Output directory for --all builds (default: qwen-assistant/dist)",
          "  --package-dir <dir>  Override source Skill directory",
          "  --validate-only      Run Qianwen Open Platform spec checks without writing a ZIP",
        ].join("\n"),
      );
      process.exit(0);
    } else {
      throw new Error(`Unknown option: ${token}`);
    }
  }
  return args;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const opts = parseCliArgs(process.argv.slice(2));
    if (opts.all) {
      const result = await buildAllZips({
        outDir: opts.outDir,
        mcpKey: opts.mcpKey,
        validateOnly: opts.validateOnly,
      });
      console.log(JSON.stringify(result, null, 2));
    } else {
      const packageDir = opts.packageDir
        ? opts.packageDir
        : opts.skill
          ? resolve(QWEN_ASSISTANT_DIR, opts.skill)
          : DEFAULT_PACKAGE_DIR;
      const outPath = opts.outPath
        ? opts.outPath
        : opts.skill
          ? resolve(opts.outDir, `${opts.skill}.zip`)
          : DEFAULT_OUT_PATH;
      const result = await buildZip({
        packageDir,
        outPath,
        mcpKey: opts.mcpKey,
        validateOnly: opts.validateOnly,
      });
      console.log(JSON.stringify(result, null, 2));
    }
  } catch (err) {
    console.error(err instanceof Error ? err.message : String(err));
    process.exit(1);
  }
}
