import assert from "node:assert/strict";
import { access, lstat, readFile, readlink } from "node:fs/promises";
import test from "node:test";

const root = new URL("../", import.meta.url);
const read = (path) => readFile(new URL(path, root), "utf8");

const canonical = await read("codex/skills/video-remake/SKILL.md");

test("top-level video-remake skill is packaged across every generation-capable host", async () => {
  assert.match(canonical, /^---\r?\nname: video-remake\r?\ndescription: /);
  assert.match(canonical, /submit_video_remake/);
  assert.match(canonical, /manage_skill/);
  assert.match(canonical, /Viral Video Cloner/);
  assert.match(canonical, /detect_people/);
  assert.match(canonical, /estimate_generation/);
  assert.match(canonical, /plan\.place/);

  for (const host of ["claude", "grok", "kimi", "qwen", "workbuddy"]) {
    assert.equal(
      await readlink(new URL(`${host}/skills/video-remake/SKILL.md`, root)),
      "../../../codex/skills/video-remake/SKILL.md",
      `${host} symlinks canonical video-remake`,
    );
    assert.equal(await read(`${host}/skills/video-remake/SKILL.md`), canonical);
  }

  assert.equal(
    await readlink(new URL("cursor/skills/video-remake", root)),
    "../../grok/skills/video-remake",
  );
  assert.equal(await read("cursor/skills/video-remake/SKILL.md"), canonical);

  // Antigravity refuses symlinks escaping the plugin root during `agy plugin install`.
  const agyInfo = await lstat(new URL("antigravity/skills/video-remake/SKILL.md", root));
  assert.equal(agyInfo.isSymbolicLink(), false);
  assert.equal(await read("antigravity/skills/video-remake/SKILL.md"), canonical);

  // Edit-only Claude directory must never ship video-remake.
  await assert.rejects(access(new URL("claude-directory/skills/video-remake", root)), { code: "ENOENT" });
});

test("WorkBuddy and Qwen manifests and WorkBuddy agent register top-level video-remake", async () => {
  const workbuddyManifest = JSON.parse(await read("workbuddy/.codebuddy-plugin/plugin.json"));
  assert.ok(workbuddyManifest.skills.includes("./skills/video-remake"));

  const qwenManifest = JSON.parse(await read("qwen/.qoder-plugin/plugin.json"));
  assert.ok(qwenManifest.skills.includes("./skills/video-remake"));

  const agent = await read("workbuddy/agents/chatcut-video-editor.md");
  assert.match(agent, /^skills:[\s\S]*?- video-remake/m);
  // The remake routing is in the WorkBuddy editing guide the connector serves.
  assert.match(agent, /chatcut:\/\/editing-guide/);
});

test("top-level plugin basics, desktop connect skills, and video-gen route remakes to video-remake / chatcut-viral-video-cloner", async () => {
  for (const basicsPath of [
    "codex/skills/chatcut-plugin-basics/SKILL.md",
    "claude/skills/chatcut-plugin-basics-claude/SKILL.md",
    "antigravity/skills/chatcut-plugin-basics/SKILL.md",
  ]) {
    const text = await read(basicsPath);
    assert.match(text, /read `video-remake` first/, basicsPath);
    assert.match(text, /chatcut-viral-video-cloner/, basicsPath);
    assert.doesNotMatch(text, /load Desktop's bundled `video-gen` Skill/, basicsPath);
  }

  for (const connectPath of [
    "antigravity-desktop/skills/connect-chatcut-desktop/SKILL.md",
    "chatcut-desktop-codex-plugin/skills/connect-chatcut-desktop/SKILL.md",
  ]) {
    const text = await read(connectPath);
    assert.match(text, /chatcut-viral-video-cloner/, connectPath);
    assert.match(text, /Viral Video Cloner/, connectPath);
    assert.doesNotMatch(text, /(?:load `chatcut-video-gen`|read Desktop's bundled `video-gen` Skill) and read `submit_video_remake`/, connectPath);
  }

  const doubao = await read("doubao/skills/chatcut-video-editor/SKILL.md");
  assert.match(doubao, /chatcut-viral-video-cloner/);
  assert.match(doubao, /submit_video_remake/);

  for (const host of ["codex", "antigravity", "claude", "grok", "cursor", "kimi", "qwen", "workbuddy"]) {
    const videoGen = await read(`${host}/skills/video-gen/SKILL.md`);
    assert.match(videoGen, /read `video-remake` first and use `submit_video_remake`/, `${host} video-gen`);
  }
});

test("Seedance 2.5 references route real-person/face swaps to submit_video_remake instead of raw taskMode edit", async () => {
  for (const refPath of [
    "codex/skills/video-gen/references/seedance25.md",
    "antigravity/skills/video-gen/references/seedance25.md",
    "claude/skills/video-gen/references/seedance25.md",
    "grok/skills/video-gen/references/seedance25.md",
    "cursor/skills/video-gen/references/seedance25.md",
    "kimi/skills/video-gen/references/seedance25.md",
    "qwen/skills/video-gen/references/seedance25.md",
    "workbuddy/skills/video-gen/references/seedance25.md",
    "qwen-assistant/chatcut-ai-video-remake/references/video-gen/references/seedance25.md",
  ]) {
    const text = await read(refPath);
    assert.match(text, /Real-person \/ face replacement:/, refPath);
    assert.match(text, /submit_video_remake/, refPath);
    assert.match(text, /detect_people/, refPath);
    assert.doesNotMatch(text, /Change only <specific object, person, region, or sound>/, refPath);
  }
});
