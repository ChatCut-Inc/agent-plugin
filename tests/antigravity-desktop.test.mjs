import assert from "node:assert/strict";
import { access, lstat, readdir, readFile } from "node:fs/promises";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const repoRoot = fileURLToPath(new URL("../", import.meta.url));
const root = fileURLToPath(new URL("../antigravity-desktop/", import.meta.url));
const read = (path) => readFile(new URL(path, `file://${root}`), "utf8");

async function walkFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = join(directory, entry.name);
    if (entry.isDirectory()) files.push(...(await walkFiles(full)));
    else files.push(full);
  }
  return files;
}

// Regular copies synced byte-for-byte with canonical sources because
// `agy plugin install` rejects symlinks resolving outside the plugin root.
const ANTIGRAVITY_DESKTOP_VERBATIM = [
  ["antigravity-desktop/LICENSE", "LICENSE"],
  ["antigravity-desktop/assets/logo.png", "antigravity/assets/logo.png"],
];

const ANTIGRAVITY_WEB_VERBATIM = [
  ["antigravity/LICENSE", "LICENSE"],
  ["antigravity/assets/widget-media/manifest.json", "grok/assets/widget-media/manifest.json"],
  ["antigravity/skills/asset-import/scripts/serve-local-media.mjs", "codex-web/skills/asset-import/scripts/serve-local-media.mjs"],
  ["antigravity/skills/asset-import/scripts/upload-media.mjs", "codex-web/skills/asset-import/scripts/upload-media.mjs"],
  ["antigravity/skills/create-motion-graphics/references/font-matching.md", "codex-web/skills/create-motion-graphics/references/font-matching.md"],
  ["antigravity/skills/create-motion-graphics/references/overlay-composition.md", "codex-web/skills/create-motion-graphics/references/overlay-composition.md"],
  ["antigravity/skills/digital-human/SKILL.md", "codex-web/skills/digital-human/SKILL.md"],
  ["antigravity/skills/multicam-sync/SKILL.md", "codex-web/skills/multicam-sync/SKILL.md"],
  ["antigravity/skills/multicam-sync/scripts/transcript-offset.mjs", "codex-web/skills/multicam-sync/scripts/transcript-offset.mjs"],
  ["antigravity/skills/music/SKILL.md", "codex-web/skills/music/SKILL.md"],
  ["antigravity/skills/music/references/song.md", "codex-web/skills/music/references/song.md"],
  ["antigravity/skills/shader-gen/examples/cube-rotate.md", "codex-web/skills/shader-gen/examples/cube-rotate.md"],
  ["antigravity/skills/shader-gen/examples/door-open.md", "codex-web/skills/shader-gen/examples/door-open.md"],
  ["antigravity/skills/shader-gen/examples/page-curl.md", "codex-web/skills/shader-gen/examples/page-curl.md"],
  ["antigravity/skills/shader-gen/references/design-principles.md", "codex-web/skills/shader-gen/references/design-principles.md"],
  ["antigravity/skills/shader-gen/references/property-changes.md", "codex-web/skills/shader-gen/references/property-changes.md"],
  ["antigravity/skills/talking-head-guide/references/audio-and-music.md", "codex-web/skills/talking-head-guide/references/audio-and-music.md"],
  ["antigravity/skills/talking-head-guide/references/b-roll.md", "codex-web/skills/talking-head-guide/references/b-roll.md"],
  ["antigravity/skills/talking-head-guide/references/captions.md", "codex-web/skills/talking-head-guide/references/captions.md"],
  ["antigravity/skills/talking-head-guide/references/multicam.md", "codex-web/skills/talking-head-guide/references/multicam.md"],
  ["antigravity/skills/talking-head-guide/references/other-a-roll-editing-scenarios.md", "codex-web/skills/talking-head-guide/references/other-a-roll-editing-scenarios.md"],
  ["antigravity/skills/transcription/SKILL.md", "codex-web/skills/transcription/SKILL.md"],
  ["antigravity/skills/verification/SKILL.md", "codex-web/skills/verification/SKILL.md"],
  ["antigravity/skills/video-gen/SKILL.md", "codex-web/skills/video-gen/SKILL.md"],
  ["antigravity/skills/video-gen/references/kling.md", "codex-web/skills/video-gen/references/kling.md"],
  ["antigravity/skills/video-gen/references/minimax-h3-max.md", "codex-web/skills/video-gen/references/minimax-h3-max.md"],
  ["antigravity/skills/video-gen/references/minimax-h3.md", "codex-web/skills/video-gen/references/minimax-h3.md"],
  ["antigravity/skills/video-gen/references/omni.md", "codex-web/skills/video-gen/references/omni.md"],
  ["antigravity/skills/video-gen/references/seedance2.md", "codex-web/skills/video-gen/references/seedance2.md"],
  ["antigravity/skills/video-gen/references/seedance25.md", "codex-web/skills/video-gen/references/seedance25.md"],
  ["antigravity/skills/video-remake/SKILL.md", "codex-web/skills/video-remake/SKILL.md"],
  ["antigravity/skills/video-translation/SKILL.md", "codex-web/skills/video-translation/SKILL.md"],
  ["antigravity/skills/visual-analysis/scripts/concat-images.mjs", "codex-web/skills/visual-analysis/scripts/concat-images.mjs"],
  ["antigravity/skills/voice/references/fix-spoken-mistakes.md", "codex-web/skills/voice/references/fix-spoken-mistakes.md"],
  ["antigravity/skills/voice/references/video-sync.md", "codex-web/skills/voice/references/video-sync.md"],
];

test("Antigravity Desktop package ships no MCP server and only the connect Skill", async () => {
  await assert.rejects(access(`${root}mcp_config.json`));
  assert.deepEqual(await readdir(`${root}skills`), ["connect-chatcut-desktop"]);
  const manifest = JSON.parse(await read("plugin.json"));
  // Not `chatcut`, so it can sit next to the hosted Web package and is never
  // mistaken for it when Desktop manages conflicting hosted plugins.
  assert.equal(manifest.name, "chatcut-desktop");
  assert.equal(manifest.mcpServers, undefined);
  assert.ok(manifest.description.length <= 160, `description too long: ${manifest.description.length}`);
  assert.match(manifest.homepage, /^https:\/\//);
});

test("Antigravity packages are self-contained with zero symlinks and synced shared copies", async () => {
  for (const folder of ["antigravity-desktop", "antigravity"]) {
    for (const full of await walkFiles(join(repoRoot, folder))) {
      const info = await lstat(full);
      assert.equal(info.isSymbolicLink(), false, `${relative(repoRoot, full)} must be a regular file for agy plugin install`);
      if (full.endsWith(".mjs")) {
        assert.ok((info.mode & 0o111) !== 0, `${relative(repoRoot, full)} must keep executable permissions`);
      }
    }
  }
  for (const [copyPath, sourcePath] of [...ANTIGRAVITY_DESKTOP_VERBATIM, ...ANTIGRAVITY_WEB_VERBATIM]) {
    const [copyBytes, sourceBytes] = await Promise.all([
      readFile(join(repoRoot, copyPath)),
      readFile(join(repoRoot, sourcePath)),
    ]);
    assert.ok(copyBytes.equals(sourceBytes), `${copyPath} drifted from ${sourcePath}`);
  }
});

test("Antigravity Desktop Skill installs with its own source and never connects Web", async () => {
  const skill = await read("skills/connect-chatcut-desktop/SKILL.md");
  assert.match(skill, /CHATCUT_INSTALL_SOURCE=antigravity_marketplace sh/);
  assert.match(skill, /\$env:CHATCUT_INSTALL_SOURCE='antigravity_marketplace'/);
  assert.match(skill, /chatcut-desktop-mcp/);
  assert.match(skill, /agy mcp add --env CHATCUT_MCP_CLIENT=antigravity chatcut_desktop/);
  assert.match(skill, /\.chatcut-desktop-skills\.json/);
  assert.doesNotMatch(skill, /external-mcp|web-plugin|chatcut_chatcut/);
  // Installing is one request: no confirmation stop, then a new conversation.
  assert.doesNotMatch(skill, /user's agreement|getting the user's agreement/);
  assert.match(skill, /## 5\. Continue in a new conversation/);
});

test("Antigravity Desktop Skill registers the Linux launcher and links Desktop Skills", async () => {
  const skill = await read("skills/connect-chatcut-desktop/SKILL.md");
  assert.ok(skill.includes(
    'agy mcp add --env CHATCUT_MCP_CLIENT=antigravity chatcut_desktop "${XDG_CONFIG_HOME:-$HOME/.config}/ChatCut/chatcut-mcp"',
  ));
  assert.match(skill, /macOS or Linux\.\n\n```sh\nsrc="\$HOME\/\.agents\/skills"/);
});

test("Antigravity READMEs reference the partner marketplace catalog", async () => {
  for (const readmePath of ["antigravity/README.md", "antigravity-desktop/README.md"]) {
    const readme = await readFile(join(repoRoot, readmePath), "utf8");
    assert.doesNotMatch(readme, /@antigravity-plugins-official/);
    assert.match(readme, /@antigravity-plugins-partners/);
  }
});
