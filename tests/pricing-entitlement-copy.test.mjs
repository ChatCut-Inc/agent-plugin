import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const root = fileURLToPath(new URL("../", import.meta.url));

const VIDEO_GEN_SKILLS = [
  "claude/skills/video-gen/SKILL.md",
  "codex/skills/video-gen/SKILL.md",
  "kimi/skills/video-gen/SKILL.md",
  "qwen/skills/video-gen/SKILL.md",
  "workbuddy/skills/video-gen/SKILL.md",
];

const VOICE_SLOT_DOCS = [
  "antigravity/skills/voice/references/voice-workflows-consent-and-parameters.md",
  "claude/skills/voice/SKILL.md",
  "codex/skills/voice/SKILL.md",
  "kimi/skills/voice/SKILL.md",
  "qwen/skills/voice/SKILL.md",
];

test("video-gen skills require an active paid subscription plus credits and avoid stale free-MG wording", async () => {
  for (const rel of VIDEO_GEN_SKILLS) {
    const content = await readFile(join(root, rel), "utf8");
    assert.doesNotMatch(content, /subscription or paid credits/i, rel);
    assert.doesNotMatch(content, /offer free Motion Graphic animation/i, rel);
    assert.match(content, /active paid ChatCut subscription and consume credits/i, rel);
    assert.match(content, /credit-pack purchase alone does not unlock/i, rel);
  }
});

test("voice skills describe tier-based custom voice slots instead of stale floor(credits/100)", async () => {
  for (const rel of VOICE_SLOT_DOCS) {
    const content = await readFile(join(root, rel), "utf8");
    assert.doesNotMatch(content, /floor\(monthly plan credits \/ 100\)/i, rel);
    assert.match(content, /voiceSlotLimit/i, rel);
    assert.match(content, /1 on[\s\S]*100-credit[\s\S]*2 on monthly 200-credit[\s\S]*4 on monthly[\s\S]*400-credit[\s\S]*unlimited on annual 200\/400-credit and all 800\+/i, rel);
  }
});
