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
  NAME_PATTERN,
  parseFrontmatter,
  validatePackage,
} from "../qwen-assistant/scripts/build-zip.mjs";

const execFileAsync = promisify(execFile);

const repoRoot = fileURLToPath(new URL("../", import.meta.url));
const qwenAssistantRoot = join(repoRoot, "qwen-assistant");
const packageRoot = join(qwenAssistantRoot, "chatcut-video-editor");
const buildScript = join(qwenAssistantRoot, "scripts/build-zip.mjs");

const EXPECTED_CHILD_SKILLS = [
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

test("qwen-assistant package contains only regular files, zero symlinks, and exact 17 cloud skills", async () => {
  const allEntries = await walkEntries(qwenAssistantRoot);
  for (const { path, info } of allEntries) {
    assert.equal(info.isSymbolicLink(), false, `${relative(repoRoot, path)} must not be a symlink`);
    assert.doesNotMatch(path, /\.DS_Store|Thumbs\.db|__MACOSX/);
  }

  // LICENSE copies match repository LICENSE byte-for-byte
  const rootLicense = await readFile(join(repoRoot, "LICENSE"));
  assert.ok(rootLicense.equals(await readFile(join(qwenAssistantRoot, "LICENSE"))));
  assert.ok(rootLicense.equals(await readFile(join(packageRoot, "LICENSE"))));

  // Immediate child directories under chatcut-video-editor match exact 17 cloud skills
  const childDirs = [];
  for (const name of (await readdir(packageRoot)).sort()) {
    const info = await lstat(join(packageRoot, name));
    if (info.isDirectory()) childDirs.push(name);
  }
  assert.deepEqual(childDirs, EXPECTED_CHILD_SKILLS);

  // Validator passes cleanly on source tree
  const result = await validatePackage(packageRoot);
  assert.equal(result.ok, true, `Unexpected validation errors:\n${result.errors.join("\n")}`);
  assert.equal(result.childDirs.length, 17);
});

test("router SKILL.md satisfies Qianwen Open Platform frontmatter, line limit, and routing rules", async () => {
  const routerText = await readFile(join(packageRoot, "SKILL.md"), "utf8");
  const lines = routerText.split(/\r?\n/).length;
  assert.ok(lines < MAX_SKILL_LINES, `Router SKILL.md has ${lines} lines (must be < ${MAX_SKILL_LINES})`);

  const { data } = parseFrontmatter(routerText);
  assert.equal(data.name, "chatcut-video-editor");
  assert.match(data.name, NAME_PATTERN);
  assert.equal(data.skill_type, "mcp_interface");
  assert.equal(data.domain, "工具");
  assert.ok(typeof data.scope === "string" && data.scope.length > 10);
  assert.ok(
    typeof data.description === "string" &&
      data.description.length >= 1 &&
      data.description.length <= MAX_DESCRIPTION_CHARS,
  );
  assert.match(data.description, /TRIGGER:/);
  assert.match(data.description, /SKIP:/);
  assert.doesNotMatch(data.description, /https?:\/\/|\.mjs|scripts\/|\/api\//);

  assert.deepEqual([...data["allowed-tools"]].sort(), EXPECTED_CHILD_SKILLS);
  assert.equal(typeof data.metadata.author, "string");
  assert.equal(typeof data.metadata.version, "string");
  assert.equal(typeof data.metadata.homepage, "string");
  assert.equal(typeof data.metadata.tags, "string");

  // Every child skill is routed in the router body with a valid relative link
  for (const skill of EXPECTED_CHILD_SKILLS) {
    assert.match(
      routerText,
      new RegExp(`\\(${skill}/SKILL\\.md\\)`),
      `Router SKILL.md must route to ${skill}/SKILL.md`,
    );
  }
});

test("all 17 child skills satisfy naming, line limits, live hosted MCP tool names, and cloud-only rules", async () => {
  for (const skill of EXPECTED_CHILD_SKILLS) {
    assert.match(skill, NAME_PATTERN);
    assert.ok(skill.length <= 64);

    const skillPath = join(packageRoot, skill, "SKILL.md");
    const text = await readFile(skillPath, "utf8");
    const lines = text.split(/\r?\n/).length;
    assert.ok(lines < MAX_SKILL_LINES, `${skill}/SKILL.md has ${lines} lines (must be < ${MAX_SKILL_LINES})`);

    const { data } = parseFrontmatter(text);
    assert.equal(data.name, skill, `${skill}/SKILL.md name must equal directory name`);
    assert.equal(data.skill_type, "mcp_interface");
    assert.ok(
      typeof data.description === "string" &&
        data.description.length >= 1 &&
        data.description.length <= MAX_DESCRIPTION_CHARS,
      `${skill}/SKILL.md description must be 1–1024 chars`,
    );
    assert.doesNotMatch(data.description, /https?:\/\/|\.mjs|scripts\/|\/api\//);

    const tools = data["allowed-tools"];
    assert.ok(Array.isArray(tools) && tools.length > 0, `${skill}/SKILL.md must list hosted MCP tools`);
    assert.equal(new Set(tools).size, tools.length, `${skill}/SKILL.md allowed-tools has duplicates`);
    for (const tool of tools) {
      assert.ok(
        HOSTED_CHAT_MCP_TOOLS.has(tool),
        `${skill}/SKILL.md lists non-hosted or unknown MCP tool: ${tool}`,
      );
    }
  }

  // Cloud-specific behavior invariants
  const assetImport = await readFile(join(packageRoot, "asset-import/SKILL.md"), "utf8");
  assert.match(assetImport, /browse_assets/);
  assert.match(assetImport, /import_media/);
  assert.match(assetImport, /create_session/);
  assert.match(assetImport, /userUploadFallback\.url/);
  assert.match(assetImport, /editorUrl/);

  const exportSkill = await readFile(join(packageRoot, "export/SKILL.md"), "utf8");
  assert.match(exportSkill, /submit_export/);
  assert.match(exportSkill, /track_export/);
  assert.match(exportSkill, /downloadUrl/);

  const videoTranslation = await readFile(join(packageRoot, "video-translation/SKILL.md"), "utf8");
  assert.match(videoTranslation, /`video_translation`/);
  assert.match(videoTranslation, /action: "list_languages"/);
  assert.match(videoTranslation, /action: "prepare"/);
  assert.match(videoTranslation, /action: "get"/);
  assert.match(videoTranslation, /action: "generate"/);
  assert.match(videoTranslation, /read_script/);
  assert.match(videoTranslation, /audioOnly: true/);
  assert.match(videoTranslation, /expectedRevision/);

  // Voice skill splits deep reference docs cleanly into real files
  for (const ref of [
    "voice/references/delivery-and-params.md",
    "voice/references/fix-spoken-mistakes.md",
    "voice/references/video-sync.md",
    "voice/references/voice-cloning.md",
  ]) {
    const info = await lstat(join(packageRoot, ref));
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

test("build-zip.mjs builds deterministic ZIP, rewrites child allowed-tools with --mcp-key, and preserves router allowed-tools", async () => {
  const workDir = await mkdtemp(join(tmpdir(), "qianwen-zip-test-"));
  try {
    const zip1 = join(workDir, "out1.zip");
    const zip2 = join(workDir, "out2.zip");
    const bareZip = join(workDir, "bare.zip");

    const { stdout: out1 } = await execFileAsync(process.execPath, [
      buildScript,
      "--mcp-key",
      "demo_mcp",
      "--out",
      zip1,
    ]);
    const meta1 = JSON.parse(out1);
    assert.equal(meta1.ok, true);
    assert.equal(meta1.mcpKey, "demo_mcp");
    assert.ok(meta1.bytes > 0 && meta1.bytes <= MAX_ZIP_BYTES);

    // Deterministic second build produces identical SHA-256 and bytes
    const { stdout: out2 } = await execFileAsync(process.execPath, [
      buildScript,
      "--mcp-key",
      "demo_mcp",
      "--out",
      zip2,
    ]);
    const meta2 = JSON.parse(out2);
    assert.equal(meta2.sha256, meta1.sha256);
    assert.ok((await readFile(zip1)).equals(await readFile(zip2)));

    // Standard unzip integrity check
    const { stdout: testOut } = await execFileAsync("unzip", ["-t", zip1]);
    assert.match(testOut, /No errors detected in compressed data/);

    // Verify ZIP entries via unzip -l
    const { stdout: listOut } = await execFileAsync("unzip", ["-l", zip1]);
    assert.match(listOut, /chatcut-video-editor\/SKILL\.md/);
    assert.match(listOut, /chatcut-video-editor\/LICENSE/);
    for (const skill of EXPECTED_CHILD_SKILLS) {
      assert.match(
        listOut,
        new RegExp(`chatcut-video-editor/${skill}/SKILL\\.md`),
        `ZIP missing ${skill}/SKILL.md`,
      );
    }

    // Router SKILL.md inside ZIP preserves bare child skill directory names
    const { stdout: zipRouterMd } = await execFileAsync("unzip", [
      "-p",
      zip1,
      "chatcut-video-editor/SKILL.md",
    ]);
    const routerFm = parseFrontmatter(zipRouterMd);
    assert.deepEqual([...routerFm.data["allowed-tools"]].sort(), EXPECTED_CHILD_SKILLS);
    assert.doesNotMatch(zipRouterMd, /demo_mcp\./);

    // Every child SKILL.md inside ZIP prefixes allowed-tools with demo_mcp.<tool>
    for (const skill of EXPECTED_CHILD_SKILLS) {
      const sourceText = await readFile(join(packageRoot, skill, "SKILL.md"), "utf8");
      const sourceTools = parseFrontmatter(sourceText).data["allowed-tools"];

      // Source file in git must remain unprefixed
      for (const tool of sourceTools) {
        assert.equal(tool.startsWith("demo_mcp."), false, `Source ${skill}/SKILL.md was mutated`);
      }

      const { stdout: zipChildMd } = await execFileAsync("unzip", [
        "-p",
        zip1,
        `chatcut-video-editor/${skill}/SKILL.md`,
      ]);
      const zipTools = parseFrontmatter(zipChildMd).data["allowed-tools"];
      assert.deepEqual(
        zipTools,
        sourceTools.map((t) => `demo_mcp.${t}`),
        `${skill}/SKILL.md allowed-tools were not rewritten cleanly with demo_mcp.`,
      );
    }

    // Build without --mcp-key keeps bare hosted MCP tool names
    await execFileAsync(process.execPath, [buildScript, "--out", bareZip]);
    const { stdout: bareChildMd } = await execFileAsync("unzip", [
      "-p",
      bareZip,
      "chatcut-video-editor/export/SKILL.md",
    ]);
    const bareTools = parseFrontmatter(bareChildMd).data["allowed-tools"];
    assert.ok(bareTools.includes("submit_export"));
    assert.ok(bareTools.includes("track_export"));
    assert.ok(bareTools.every((t) => !t.includes(".")));
  } finally {
    await rm(workDir, { recursive: true, force: true });
  }
});

test("validator rejects spec violations (Chinese name, >=500 lines, unknown MCP tool, symlink, forbidden strings, broken link)", async () => {
  const workDir = await mkdtemp(join(tmpdir(), "qianwen-validate-neg-"));
  try {
    const badPkg = join(workDir, "chatcut-video-editor");
    await cp(packageRoot, badPkg, { recursive: true });

    // 1. Corrupt export/SKILL.md with Chinese name, unknown MCP tool, broken link, forbidden string, and >500 lines
    const brokenExport = [
      "---",
      'name: "导出视频"',
      "skill_type: mcp_interface",
      'description: "Bad https://example.com/api/test"',
      "allowed-tools:",
      "  - fake_nonexistent_tool",
      "---",
      "See [missing](references/does-not-exist.md) and 千问办公 qw_query upload-media.mjs editor-boot-token.",
      ...Array.from({ length: 505 }, (_, i) => `line ${i}`),
    ].join("\n");
    await writeFile(join(badPkg, "export/SKILL.md"), brokenExport, "utf8");

    // 2. Inject a symlink inside the package
    await symlink(join(badPkg, "LICENSE"), join(badPkg, "export/linked-license"));

    const res = await validatePackage(badPkg);
    assert.equal(res.ok, false);
    const joined = res.errors.join("\n");
    assert.match(joined, /must equal directory name/);
    assert.match(joined, /violates kebab-case/);
    assert.match(joined, /must be strictly < 500/);
    assert.match(joined, /must not contain URLs/);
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
