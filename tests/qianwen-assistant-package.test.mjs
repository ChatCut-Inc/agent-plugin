import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { cp, lstat, mkdtemp, readdir, readFile, rm, symlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import test from "node:test";

import {
  FORBIDDEN_PATTERNS,
  HOSTED_CHAT_MCP_TOOLS,
  MAX_DESCRIPTION_CHARS,
  MAX_SKILL_LINES,
  MAX_ZIP_BYTES,
  MCP_KEY_PATTERN,
  NAME_PATTERN,
  parseFrontmatter,
  validatePackage,
} from "../qwen-assistant/scripts/build-zip.mjs";

const execFileAsync = promisify(execFile);

const repoRoot = fileURLToPath(new URL("../", import.meta.url));
const qwenAssistantRoot = join(repoRoot, "qwen-assistant");
const packageRoot = join(qwenAssistantRoot, "chatcut-video-editor");
const refsRoot = join(packageRoot, "references");
const buildScript = join(qwenAssistantRoot, "scripts/build-zip.mjs");

const EXPECTED_GUIDES = [
  "app-promo-guide",
  "asset-import",
  "chatcut-plugin-basics",
  "create-motion-graphics",
  "digital-human",
  "export",
  "known-errors",
  "music",
  "product-help",
  "shader-gen",
  "talking-head-guide",
  "transcription",
  "verification",
  "video-gen",
  "video-remake",
  "video-translation",
  "voice",
];

async function walkEntries(dir) {
  const results = [];
  for (const name of (await readdir(dir)).sort()) {
    const full = join(dir, name);
    const info = await lstat(full);
    results.push({ path: full, info });
    if (info.isDirectory() && !info.isSymbolicLink()) {
      results.push(...(await walkEntries(full)));
    }
  }
  return results;
}

test("qwen-assistant package contains only regular files, zero symlinks, single root SKILL.md, and exact 17 cloud guides", async () => {
  const allEntries = await walkEntries(qwenAssistantRoot);
  for (const { path, info } of allEntries) {
    assert.equal(info.isSymbolicLink(), false, `${relative(repoRoot, path)} must not be a symlink`);
    assert.doesNotMatch(path, /\.DS_Store|Thumbs\.db|__MACOSX/);
  }

  // LICENSE copies match repository LICENSE byte-for-byte
  const rootLicense = await readFile(join(repoRoot, "LICENSE"));
  assert.ok(rootLicense.equals(await readFile(join(qwenAssistantRoot, "LICENSE"))));
  assert.ok(rootLicense.equals(await readFile(join(packageRoot, "LICENSE"))));

  // Exactly one SKILL.md in packageRoot (prevents Qianwen skill/importParse 504 timeout)
  const pkgEntries = await walkEntries(packageRoot);
  const skillMdFiles = pkgEntries
    .filter(({ path, info }) => info.isFile() && path.endsWith("/SKILL.md"))
    .map(({ path }) => relative(packageRoot, path));
  assert.deepEqual(skillMdFiles, ["SKILL.md"]);

  // Scenario guide directories under references/ match exact 17 cloud guides
  const guideDirs = [];
  for (const name of (await readdir(refsRoot)).sort()) {
    const info = await lstat(join(refsRoot, name));
    if (info.isDirectory()) guideDirs.push(name);
  }
  assert.deepEqual(guideDirs, EXPECTED_GUIDES);

  // Validator passes cleanly on source tree
  const result = await validatePackage(packageRoot);
  assert.equal(result.ok, true, `Unexpected validation errors:\n${result.errors.join("\n")}`);
  assert.equal(result.guideDirs.length, 17);
});

test("root SKILL.md satisfies Qianwen Open Platform frontmatter, trigger/not_trigger, live MCP tools, and guide routing", async () => {
  const skillText = await readFile(join(packageRoot, "SKILL.md"), "utf8");
  const lines = skillText.split(/\r?\n/).length;
  assert.ok(lines < MAX_SKILL_LINES, `SKILL.md has ${lines} lines (must be < ${MAX_SKILL_LINES})`);

  const { data } = parseFrontmatter(skillText);
  assert.equal(data.name, "chatcut-video-editor");
  assert.match(data.name, NAME_PATTERN);
  assert.equal(data.skill_type, "mcp_interface");
  assert.equal(data.domain, "工具");
  assert.ok(typeof data.scope === "string" && data.scope.length > 10);
  assert.ok(typeof data.trigger === "string" && data.trigger.length > 10);
  assert.ok(typeof data.not_trigger === "string" && data.not_trigger.length > 10);
  assert.ok(
    typeof data.description === "string" &&
      data.description.length >= 1 &&
      data.description.length <= MAX_DESCRIPTION_CHARS,
  );
  assert.doesNotMatch(data.description, /https?:\/\/|\.mjs|scripts\/|\/api\//);

  const tools = data["allowed-tools"];
  assert.ok(Array.isArray(tools) && tools.length >= 60, "SKILL.md must declare hosted MCP tools");
  assert.equal(new Set(tools).size, tools.length, "SKILL.md allowed-tools has duplicates");
  for (const tool of tools) {
    assert.ok(HOSTED_CHAT_MCP_TOOLS.has(tool), `SKILL.md lists non-hosted or unknown MCP tool: ${tool}`);
  }

  assert.equal(typeof data.metadata.author, "string");
  assert.equal(typeof data.metadata.version, "string");
  assert.equal(typeof data.metadata.homepage, "string");
  assert.equal(typeof data.metadata.tags, "string");

  // Every scenario guide is routed in SKILL.md with a valid relative link
  for (const guide of EXPECTED_GUIDES) {
    assert.match(
      skillText,
      new RegExp(`\\(references/${guide}/guide\\.md\\)`),
      `SKILL.md must route to references/${guide}/guide.md`,
    );
  }
});

test("all 17 cloud scenario guides satisfy line limits, cloud invariants, and zero forbidden strings", async () => {
  for (const guide of EXPECTED_GUIDES) {
    assert.match(guide, NAME_PATTERN);
    assert.ok(guide.length <= 64);

    const guidePath = join(refsRoot, guide, "guide.md");
    const text = await readFile(guidePath, "utf8");
    const lines = text.split(/\r?\n/).length;
    assert.ok(lines < MAX_SKILL_LINES, `references/${guide}/guide.md has ${lines} lines (must be < ${MAX_SKILL_LINES})`);
  }

  // Cloud-specific behavior invariants
  const assetImport = await readFile(join(refsRoot, "asset-import/guide.md"), "utf8");
  assert.match(assetImport, /browse_assets/);
  assert.match(assetImport, /import_media/);
  assert.match(assetImport, /create_session/);
  assert.match(assetImport, /userUploadFallback\.url/);
  assert.match(assetImport, /editorUrl/);

  const exportGuide = await readFile(join(refsRoot, "export/guide.md"), "utf8");
  assert.match(exportGuide, /submit_export/);
  assert.match(exportGuide, /track_export/);
  assert.match(exportGuide, /downloadUrl/);

  const videoTranslation = await readFile(join(refsRoot, "video-translation/guide.md"), "utf8");
  assert.match(videoTranslation, /`video_translation`/);
  assert.match(videoTranslation, /action: "list_languages"/);
  assert.match(videoTranslation, /action: "prepare"/);
  assert.match(videoTranslation, /action: "get"/);
  assert.match(videoTranslation, /action: "generate"/);
  assert.match(videoTranslation, /read_script/);
  assert.match(videoTranslation, /audioOnly: true/);
  assert.match(videoTranslation, /expectedRevision/);

  // Voice guide splits deep reference docs cleanly into real files
  for (const ref of [
    "voice/references/delivery-and-params.md",
    "voice/references/fix-spoken-mistakes.md",
    "voice/references/video-sync.md",
    "voice/references/voice-cloning.md",
  ]) {
    const info = await lstat(join(refsRoot, ref));
    assert.equal(info.isFile(), true, `${ref} must exist as regular file`);
    assert.equal(info.isSymbolicLink(), false, `${ref} must not be a symlink`);
  }

  // Zero forbidden strings anywhere under chatcut-video-editor
  const entries = await walkEntries(packageRoot);
  for (const { path, info } of entries) {
    if (!info.isFile()) continue;
    const text = await readFile(path, "utf8");
    for (const { label, re } of FORBIDDEN_PATTERNS) {
      assert.doesNotMatch(text, re, `${relative(packageRoot, path)} leaked forbidden ${label}`);
    }
  }
});

test("build-zip.mjs builds deterministic ZIP and rewrites root SKILL.md allowed-tools with live @@ --mcp-key", async () => {
  const workDir = await mkdtemp(join(tmpdir(), "qianwen-zip-test-"));
  const testMcpKey = "APP_ChatCut_default@@mcp8QL96AUh";
  assert.match(testMcpKey, MCP_KEY_PATTERN);

  try {
    const zip1 = join(workDir, "out1.zip");
    const zip2 = join(workDir, "out2.zip");
    const bareZip = join(workDir, "bare.zip");

    const { stdout: out1 } = await execFileAsync(process.execPath, [
      buildScript,
      "--mcp-key",
      testMcpKey,
      "--out",
      zip1,
    ]);
    const meta1 = JSON.parse(out1);
    assert.equal(meta1.ok, true);
    assert.equal(meta1.mcpKey, testMcpKey);
    assert.ok(meta1.bytes > 0 && meta1.bytes <= MAX_ZIP_BYTES);

    // Deterministic second build produces identical SHA-256 and bytes
    const { stdout: out2 } = await execFileAsync(process.execPath, [
      buildScript,
      "--mcp-key",
      testMcpKey,
      "--out",
      zip2,
    ]);
    const meta2 = JSON.parse(out2);
    assert.equal(meta2.sha256, meta1.sha256);
    assert.ok((await readFile(zip1)).equals(await readFile(zip2)));

    // Standard unzip integrity check
    const { stdout: testOut } = await execFileAsync("unzip", ["-t", zip1]);
    assert.match(testOut, /No errors detected in compressed data/);

    // Verify ZIP entries via unzip -l: single SKILL.md + 17 guides under references/
    const { stdout: listOut } = await execFileAsync("unzip", ["-l", zip1]);
    assert.match(listOut, /chatcut-video-editor\/SKILL\.md/);
    assert.match(listOut, /chatcut-video-editor\/LICENSE/);
    for (const guide of EXPECTED_GUIDES) {
      assert.match(
        listOut,
        new RegExp(`chatcut-video-editor/references/${guide}/guide\\.md`),
        `ZIP missing references/${guide}/guide.md`,
      );
    }

    // Source SKILL.md in git remains unprefixed
    const sourceText = await readFile(join(packageRoot, "SKILL.md"), "utf8");
    const sourceTools = parseFrontmatter(sourceText).data["allowed-tools"];
    assert.ok(sourceTools.every((t) => !t.includes(".")));

    // Packaged SKILL.md prefixes every allowed-tools entry with <mcpKey>.<tool>
    const { stdout: zipSkillMd } = await execFileAsync("unzip", [
      "-p",
      zip1,
      "chatcut-video-editor/SKILL.md",
    ]);
    const zipTools = parseFrontmatter(zipSkillMd).data["allowed-tools"];
    assert.deepEqual(
      zipTools,
      sourceTools.map((t) => `${testMcpKey}.${t}`),
    );

    // Build without --mcp-key keeps bare hosted MCP tool names
    await execFileAsync(process.execPath, [buildScript, "--out", bareZip]);
    const { stdout: bareSkillMd } = await execFileAsync("unzip", [
      "-p",
      bareZip,
      "chatcut-video-editor/SKILL.md",
    ]);
    const bareTools = parseFrontmatter(bareSkillMd).data["allowed-tools"];
    assert.ok(bareTools.includes("list_projects"));
    assert.ok(bareTools.includes("submit_export"));
    assert.ok(bareTools.every((t) => !t.includes(".")));
  } finally {
    await rm(workDir, { recursive: true, force: true });
  }
});

test("validator rejects spec violations (nested SKILL.md, Chinese name, >=500 lines, unknown MCP tool, symlink, forbidden strings, broken link)", async () => {
  const workDir = await mkdtemp(join(tmpdir(), "qianwen-validate-neg-"));
  try {
    const badPkg = join(workDir, "chatcut-video-editor");
    await cp(packageRoot, badPkg, { recursive: true });

    // 1. Corrupt root SKILL.md with Chinese name, unknown MCP tool, broken link, forbidden string, and >500 lines
    const brokenRoot = [
      "---",
      'name: "剪辑视频"',
      "skill_type: mcp_interface",
      'domain: "工具"',
      'scope: "test"',
      'description: "Bad https://example.com/api/test"',
      "allowed-tools:",
      "  - fake_nonexistent_tool",
      "---",
      "See [missing](references/does-not-exist.md) and 千问办公 qw_query upload-media.mjs editor-boot-token.",
      ...Array.from({ length: 505 }, (_, i) => `line ${i}`),
    ].join("\n");
    await writeFile(join(badPkg, "SKILL.md"), brokenRoot, "utf8");

    // 2. Inject a disallowed nested SKILL.md
    await writeFile(join(badPkg, "references/export/SKILL.md"), "# nested\n", "utf8");

    // 3. Inject a symlink inside the package
    await symlink(join(badPkg, "LICENSE"), join(badPkg, "references/export/linked-license"));

    const res = await validatePackage(badPkg);
    assert.equal(res.ok, false);
    const joined = res.errors.join("\n");
    assert.match(joined, /Disallowed nested SKILL\.md/);
    assert.match(joined, /must equal root directory/);
    assert.match(joined, /violates kebab-case/);
    assert.match(joined, /must be strictly < 500/);
    assert.match(joined, /must not contain URLs/);
    assert.match(joined, /must define non-empty string trigger/);
    assert.match(joined, /must define non-empty string not_trigger/);
    assert.match(joined, /unknown or non-hosted MCP tool "fake_nonexistent_tool"/);
    assert.match(joined, /broken relative reference "references\/does-not-exist\.md"/);
    assert.match(joined, /Symlink is forbidden/);
    assert.match(joined, /Qwen Work Chinese brand/);
    assert.match(joined, /Qwen Work internal query\/action tool/);
    assert.match(joined, /Local upload\/media helper script/);
    assert.match(joined, /Boot token or private handoff leak/);
  } finally {
    await rm(workDir, { recursive: true, force: true });
  }
});

test("qwen-assistant README documents build command and MCP_KEY usage", async () => {
  const readme = await readFile(join(qwenAssistantRoot, "README.md"), "utf8");
  assert.match(readme, /build-zip\.mjs/);
  assert.match(readme, /--mcp-key/);
  assert.match(readme, /open\.qianwen\.com/);
  assert.match(readme, /chatcut-video-editor/);
});
