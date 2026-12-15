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
  MAX_TOOLS_PER_SKILL,
  MAX_ZIP_BYTES,
  MCP_KEY_PATTERN,
  NAME_PATTERN,
  SKILL_SLUGS,
  parseFrontmatter,
  validatePackage,
} from "../qwen-assistant/scripts/build-zip.mjs";

const execFileAsync = promisify(execFile);

const repoRoot = fileURLToPath(new URL("../", import.meta.url));
const qwenAssistantRoot = join(repoRoot, "qwen-assistant");
const buildScript = join(qwenAssistantRoot, "scripts/build-zip.mjs");

const EXPECTED_SKILL_GUIDES = {
  "chatcut-video-editor": [
    "asset-import",
    "chatcut-plugin-basics",
    "export",
    "known-errors",
    "product-help",
    "verification",
  ],
  "chatcut-talking-head-captions": ["talking-head-guide", "transcription"],
  "chatcut-motion-graphics-effects": ["app-promo-guide", "create-motion-graphics", "shader-gen"],
  "chatcut-ai-video-remake": ["digital-human", "video-gen", "video-remake"],
  "chatcut-audio-dubbing": ["music", "video-translation", "voice"],
};

const ALL_EXPECTED_GUIDES = Object.values(EXPECTED_SKILL_GUIDES).flat().sort();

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

test("qwen-assistant 5-Skill suite has zero symlinks, single root SKILL.md per Skill, and exact 17 cloud guides", async () => {
  assert.deepEqual([...SKILL_SLUGS].sort(), Object.keys(EXPECTED_SKILL_GUIDES).sort());

  const allEntries = await walkEntries(qwenAssistantRoot);
  for (const { path, info } of allEntries) {
    assert.equal(info.isSymbolicLink(), false, `${relative(repoRoot, path)} must not be a symlink`);
    assert.doesNotMatch(path, /\.DS_Store|Thumbs\.db|__MACOSX/);
  }

  // LICENSE copies match repository LICENSE byte-for-byte
  const rootLicense = await readFile(join(repoRoot, "LICENSE"));
  assert.ok(rootLicense.equals(await readFile(join(qwenAssistantRoot, "LICENSE"))));

  const seenGuides = [];
  for (const slug of SKILL_SLUGS) {
    const pkgRoot = join(qwenAssistantRoot, slug);
    const refsRoot = join(pkgRoot, "references");
    assert.ok(rootLicense.equals(await readFile(join(pkgRoot, "LICENSE"))), `${slug}/LICENSE mismatch`);

    // Strictly one SKILL.md per Skill package
    const pkgEntries = await walkEntries(pkgRoot);
    const skillMdFiles = pkgEntries
      .filter(({ path, info }) => info.isFile() && path.endsWith("/SKILL.md"))
      .map(({ path }) => relative(pkgRoot, path));
    assert.deepEqual(skillMdFiles, ["SKILL.md"], `${slug} must have strictly one root SKILL.md`);

    const guideDirs = [];
    for (const name of (await readdir(refsRoot)).sort()) {
      const info = await lstat(join(refsRoot, name));
      if (info.isDirectory()) guideDirs.push(name);
    }
    assert.deepEqual(guideDirs, EXPECTED_SKILL_GUIDES[slug], `${slug} guide mismatch`);
    seenGuides.push(...guideDirs);

    const result = await validatePackage(pkgRoot);
    assert.equal(result.ok, true, `${slug} validation errors:\n${result.errors.join("\n")}`);
  }

  assert.equal(seenGuides.length, 17);
  assert.deepEqual([...seenGuides].sort(), ALL_EXPECTED_GUIDES);
});

test("all 5 SKILL.md files satisfy Qianwen frontmatter, tool budget cap, 100% hosted tool union, and guide routing", async () => {
  const toolUnion = new Set();

  for (const slug of SKILL_SLUGS) {
    const pkgRoot = join(qwenAssistantRoot, slug);
    const skillText = await readFile(join(pkgRoot, "SKILL.md"), "utf8");
    const lines = skillText.split(/\r?\n/).length;
    assert.ok(lines < MAX_SKILL_LINES, `${slug}/SKILL.md has ${lines} lines (must be < ${MAX_SKILL_LINES})`);

    const { data } = parseFrontmatter(skillText);
    assert.equal(data.name, slug);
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
    assert.ok(
      Array.isArray(tools) && tools.length >= 10 && tools.length <= MAX_TOOLS_PER_SKILL,
      `${slug} allowed-tools count ${tools?.length} must be in 10..${MAX_TOOLS_PER_SKILL}`,
    );
    assert.equal(new Set(tools).size, tools.length, `${slug} allowed-tools has duplicates`);
    for (const tool of tools) {
      assert.ok(HOSTED_CHAT_MCP_TOOLS.has(tool), `${slug} lists unknown or non-hosted MCP tool: ${tool}`);
      toolUnion.add(tool);
    }

    // Core project tools present in every Skill so each Skill can run standalone
    for (const coreTool of ["list_projects", "create_project", "target_project", "read_project", "get_editor_url"]) {
      assert.ok(tools.includes(coreTool), `${slug} missing core tool ${coreTool}`);
    }

    assert.equal(typeof data.metadata.author, "string");
    assert.equal(typeof data.metadata.version, "string");
    assert.equal(typeof data.metadata.homepage, "string");
    assert.equal(typeof data.metadata.tags, "string");

    for (const guide of EXPECTED_SKILL_GUIDES[slug]) {
      assert.match(
        skillText,
        new RegExp(`\\(references/${guide}/guide\\.md\\)`),
        `${slug}/SKILL.md must route to references/${guide}/guide.md`,
      );
    }
  }

  // Union across all 5 Skills covers 100% of HOSTED_CHAT_MCP_TOOLS (66 active V1 consented tools;
  // retired manage_custom_voice plus out-of-scope account/diagnostic/connector tools excluded)
  for (const excluded of [
    "manage_custom_voice",
    "manage_memory",
    "read_chat_history",
    "read_diagnostic_evidence",
    "report_user_friction",
    "manage_user_files",
  ]) {
    assert.equal(HOSTED_CHAT_MCP_TOOLS.has(excluded), false, `${excluded} must stay excluded`);
  }
  assert.equal(HOSTED_CHAT_MCP_TOOLS.size, 66);
  const missingHosted = [...HOSTED_CHAT_MCP_TOOLS].filter((t) => !toolUnion.has(t));
  assert.deepEqual(missingHosted, [], `Missing hosted MCP tools from 5-Skill union: ${missingHosted.join(", ")}`);
});

test("all 17 cloud scenario guides satisfy line limits, cloud invariants, and zero forbidden strings", async () => {
  for (const [slug, guides] of Object.entries(EXPECTED_SKILL_GUIDES)) {
    const pkgRoot = join(qwenAssistantRoot, slug);
    const refsRoot = join(pkgRoot, "references");

    for (const guide of guides) {
      assert.match(guide, NAME_PATTERN);
      assert.ok(guide.length <= 64);

      const guidePath = join(refsRoot, guide, "guide.md");
      const text = await readFile(guidePath, "utf8");
      const lines = text.split(/\r?\n/).length;
      assert.ok(lines < MAX_SKILL_LINES, `${slug}/references/${guide}/guide.md has ${lines} lines (must be < ${MAX_SKILL_LINES})`);
    }

    // Zero forbidden strings anywhere under package
    const entries = await walkEntries(pkgRoot);
    for (const { path, info } of entries) {
      if (!info.isFile()) continue;
      const text = await readFile(path, "utf8");
      for (const { label, re } of FORBIDDEN_PATTERNS) {
        assert.doesNotMatch(text, re, `${slug}/${relative(pkgRoot, path)} leaked forbidden ${label}`);
      }
    }
  }

  // Cloud-specific behavior invariants
  const assetImport = await readFile(
    join(qwenAssistantRoot, "chatcut-video-editor/references/asset-import/guide.md"),
    "utf8",
  );
  assert.match(assetImport, /browse_assets/);
  assert.match(assetImport, /import_media/);
  assert.match(assetImport, /create_session/);
  assert.match(assetImport, /userUploadFallback\.url/);
  assert.match(assetImport, /editorUrl/);

  const exportGuide = await readFile(
    join(qwenAssistantRoot, "chatcut-video-editor/references/export/guide.md"),
    "utf8",
  );
  assert.match(exportGuide, /submit_export/);
  assert.match(exportGuide, /track_export/);
  assert.match(exportGuide, /downloadUrl/);

  const videoTranslation = await readFile(
    join(qwenAssistantRoot, "chatcut-audio-dubbing/references/video-translation/guide.md"),
    "utf8",
  );
  assert.match(videoTranslation, /`video_translation`/);
  assert.match(videoTranslation, /action: "list_languages"/);
  assert.match(videoTranslation, /action: "prepare"/);
  assert.match(videoTranslation, /action: "get"/);
  assert.match(videoTranslation, /action: "generate"/);
  assert.match(videoTranslation, /read_script/);
  assert.match(videoTranslation, /audioOnly: true/);
  assert.match(videoTranslation, /expectedRevision/);

  // Voice guide splits deep reference docs cleanly into real files
  const voiceRefsRoot = join(qwenAssistantRoot, "chatcut-audio-dubbing/references");
  for (const ref of [
    "voice/references/delivery-and-params.md",
    "voice/references/fix-spoken-mistakes.md",
    "voice/references/video-sync.md",
    "voice/references/voice-cloning.md",
  ]) {
    const info = await lstat(join(voiceRefsRoot, ref));
    assert.equal(info.isFile(), true, `${ref} must exist as regular file`);
    assert.equal(info.isSymbolicLink(), false, `${ref} must not be a symlink`);
  }
});

test("build-zip.mjs --all builds 5 deterministic ZIPs and rewrites SKILL.md allowed-tools with live @@ --mcp-key", async () => {
  const workDir = await mkdtemp(join(tmpdir(), "qianwen-zip-all-test-"));
  const testMcpKey = "APP_ChatCut_default@@mcpCTzShDep";
  assert.match(testMcpKey, MCP_KEY_PATTERN);

  try {
    const outDir1 = join(workDir, "run1");
    const outDir2 = join(workDir, "run2");

    const { stdout: out1 } = await execFileAsync(process.execPath, [
      buildScript,
      "--all",
      "--mcp-key",
      testMcpKey,
      "--out-dir",
      outDir1,
    ]);
    const meta1 = JSON.parse(out1);
    assert.equal(meta1.ok, true);
    assert.equal(meta1.skillCount, 5);
    assert.equal(meta1.mcpKey, testMcpKey);

    const { stdout: out2 } = await execFileAsync(process.execPath, [
      buildScript,
      "--all",
      "--mcp-key",
      testMcpKey,
      "--out-dir",
      outDir2,
    ]);
    const meta2 = JSON.parse(out2);
    assert.equal(meta2.skillCount, 5);

    for (let i = 0; i < SKILL_SLUGS.length; i++) {
      const slug = SKILL_SLUGS[i];
      const zip1 = join(outDir1, `${slug}.zip`);
      const zip2 = join(outDir2, `${slug}.zip`);
      assert.equal(meta1.skills[i].sha256, meta2.skills[i].sha256, `${slug} ZIP not deterministic`);
      assert.ok((await readFile(zip1)).equals(await readFile(zip2)));
      assert.ok(meta1.skills[i].bytes > 0 && meta1.skills[i].bytes <= MAX_ZIP_BYTES);

      const { stdout: testOut } = await execFileAsync("unzip", ["-t", zip1]);
      assert.match(testOut, /No errors detected in compressed data/);

      const { stdout: listOut } = await execFileAsync("unzip", ["-l", zip1]);
      assert.match(listOut, new RegExp(`${slug}/SKILL\\.md`));
      assert.match(listOut, new RegExp(`${slug}/LICENSE`));
      for (const guide of EXPECTED_SKILL_GUIDES[slug]) {
        assert.match(listOut, new RegExp(`${slug}/references/${guide}/guide\\.md`));
      }

      const sourceText = await readFile(join(qwenAssistantRoot, slug, "SKILL.md"), "utf8");
      const sourceTools = parseFrontmatter(sourceText).data["allowed-tools"];
      assert.ok(sourceTools.every((t) => !t.includes(".")));

      const { stdout: zipSkillMd } = await execFileAsync("unzip", ["-p", zip1, `${slug}/SKILL.md`]);
      const zipTools = parseFrontmatter(zipSkillMd).data["allowed-tools"];
      assert.deepEqual(
        zipTools,
        sourceTools.map((t) => `${testMcpKey}.${t}`),
      );
      // Packaged SKILL.md includes explicit prefix constraint for Qianwen's tool dispatcher
      assert.match(zipSkillMd, new RegExp(`${testMcpKey}\\.list_projects`));
    }

    // Verify packaged reference guides prefix backticked tool calls while preserving quoted argument values
    const { stdout: basicsGuide } = await execFileAsync("unzip", [
      "-p",
      join(outDir1, "chatcut-video-editor.zip"),
      "chatcut-video-editor/references/chatcut-plugin-basics/guide.md",
    ]);
    assert.match(basicsGuide, /`APP_ChatCut_default@@mcpCTzShDep\.list_projects`/);
    assert.doesNotMatch(basicsGuide, /`list_projects`/);

    const { stdout: remakeGuide } = await execFileAsync("unzip", [
      "-p",
      join(outDir1, "chatcut-ai-video-remake.zip"),
      "chatcut-ai-video-remake/references/video-remake/guide.md",
    ]);
    assert.match(remakeGuide, /`APP_ChatCut_default@@mcpCTzShDep\.estimate_generation\(\{ tool: "submit_video_remake"/);

    // Single-skill bare build preserves unprefixed tool names
    const bareZip = join(workDir, "bare.zip");
    await execFileAsync(process.execPath, [buildScript, "--skill", "chatcut-video-editor", "--out", bareZip]);
    const { stdout: bareSkillMd } = await execFileAsync("unzip", ["-p", bareZip, "chatcut-video-editor/SKILL.md"]);
    const bareTools = parseFrontmatter(bareSkillMd).data["allowed-tools"];
    assert.ok(bareTools.includes("list_projects"));
    assert.ok(bareTools.includes("submit_export"));
    assert.ok(bareTools.every((t) => !t.includes(".")));
  } finally {
    await rm(workDir, { recursive: true, force: true });
  }
});

test("validator rejects spec violations (nested SKILL.md, >MAX_TOOLS_PER_SKILL, Chinese name, >=500 lines, unknown tool, symlink, forbidden strings, broken link)", async () => {
  const workDir = await mkdtemp(join(tmpdir(), "qianwen-validate-neg-"));
  try {
    const badPkg = join(workDir, "chatcut-video-editor");
    await cp(join(qwenAssistantRoot, "chatcut-video-editor"), badPkg, { recursive: true });

    const manyTools = [...HOSTED_CHAT_MCP_TOOLS].slice(0, MAX_TOOLS_PER_SKILL + 2);
    const brokenRoot = [
      "---",
      'name: "剪辑视频"',
      "skill_type: mcp_interface",
      'domain: "工具"',
      'scope: "test"',
      'description: "Bad https://example.com/api/test"',
      "allowed-tools:",
      "  - fake_nonexistent_tool",
      ...manyTools.map((t) => `  - ${t}`),
      "---",
      "See [missing](references/does-not-exist.md) and 千问办公 qw_query upload-media.mjs editor-boot-token.",
      ...Array.from({ length: 505 }, (_, i) => `line ${i}`),
    ].join("\n");
    await writeFile(join(badPkg, "SKILL.md"), brokenRoot, "utf8");

    await writeFile(join(badPkg, "references/export/SKILL.md"), "# nested\n", "utf8");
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
    assert.match(joined, /max 35 per Skill/);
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

test("qwen-assistant README documents 5-Skill architecture, build command, and MCP_KEY usage", async () => {
  const readme = await readFile(join(qwenAssistantRoot, "README.md"), "utf8");
  assert.match(readme, /build-zip\.mjs/);
  assert.match(readme, /--all/);
  assert.match(readme, /--mcp-key/);
  assert.match(readme, /open\.qianwen\.com/);
  for (const slug of SKILL_SLUGS) {
    assert.match(readme, new RegExp(slug));
  }
});
