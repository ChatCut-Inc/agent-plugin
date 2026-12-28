import assert from "node:assert/strict";
import { readdir, readFile, stat } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const root = fileURLToPath(new URL("../", import.meta.url));
const workbuddyRoot = join(root, "workbuddy");

async function walkDereferenced(directory) {
  const files = [];
  for (const name of await readdir(directory)) {
    const full = join(directory, name);
    const info = await stat(full);
    if (info.isDirectory()) {
      files.push(...(await walkDereferenced(full)));
    } else if (info.isFile()) {
      files.push(full);
    }
  }
  return files;
}

test("workbuddy video-translation uses live Desktop video_translation schema and WorkBuddy chat review", async () => {
  const skill = await readFile(
    join(workbuddyRoot, "skills/video-translation/SKILL.md"),
    "utf8",
  );

  // Uses actual Desktop MCP tool name and live action schema
  assert.match(skill, /`video_translation`/);
  assert.doesNotMatch(skill, /submit_video_translation/);
  assert.match(skill, /action:\s*"list_languages"/);
  assert.match(skill, /action:\s*"prepare"/);
  assert.match(skill, /action:\s*"get"/);
  assert.match(skill, /action:\s*"generate"/);
  assert.match(skill, /sourceTranscriptSrt/);
  assert.match(skill, /targetTranscriptSrt/);
  assert.match(skill, /expectedRevision/);
  assert.match(skill, /generationCreditEstimates/);
  assert.match(skill, /seed-audio-1\.5/);

  // Verifies Desktop inline read_script contract
  assert.match(skill, /`read_script`/);
  assert.match(skill, /structuredContent\.libraryDocs/);
  assert.match(skill, /library\/<slug>\.md/);
  assert.match(skill, /inspect_asset/);

  // Uses WorkBuddy ordinary chat / native AskUserQuestion, never ChatCut widgets
  assert.match(skill, /AskUserQuestion/);
  assert.match(skill, /widget-forms/);
  assert.doesNotMatch(skill, /<widget\b|<form-textarea\b|<form-visual\b|<clone-voice/);

  // Preserves lip-sync transcript review, exact reviewedSourceTranscript compatibility, audio-only exception, and cost confirmation
  assert.match(skill, /Stop here and wait for the user's actual reply/);
  assert.match(skill, /reviewedSourceTranscript/);
  assert.match(skill, /audioOnly:\s*true/);
  assert.match(skill, /Audio-only exception/);
  assert.match(skill, /explicit user confirmation/i);
  assert.match(skill, /never resubmit after a denial/i);
});

test("workbuddy voice and fix-spoken-mistakes use WorkBuddy chat selection/consent and actual manage_voice schema", async () => {
  const voiceSkill = await readFile(
    join(workbuddyRoot, "skills/voice/SKILL.md"),
    "utf8",
  );
  const fixMistakes = await readFile(
    join(workbuddyRoot, "skills/voice/references/fix-spoken-mistakes.md"),
    "utf8",
  );

  for (const [label, content] of [
    ["voice/SKILL.md", voiceSkill],
    ["voice/references/fix-spoken-mistakes.md", fixMistakes],
  ]) {
    assert.doesNotMatch(
      content,
      /<widget\b|<form-visual\b|<form-textarea\b|<choices\b|<clone-voice/,
      `${label} must not emit ChatCut-only widget or editor tags`,
    );
    assert.match(content, /manage_voice/, `${label} must use manage_voice`);
    assert.match(content, /voiceType:\s*"custom"/, `${label} must specify voiceType: "custom"`);
    assert.match(content, /check-create-access/, `${label} must run check-create-access`);
    assert.match(content, /CUSTOM_VOICE_QUOTA_EXCEEDED/, `${label} must handle quota errors`);
    assert.match(content, /sourceAssetId/, `${label} must pass project audio sourceAssetId`);
    assert.match(content, /previewText/, `${label} must collect previewText`);
    assert.match(content, /"?confirmedConsent"?:\s*true/, `${label} must gate clone on confirmedConsent: true`);
    assert.match(content, /voiceRef/, `${label} must use returned voiceRef`);
    assert.match(content, /AskUserQuestion/, `${label} must use WorkBuddy chat / AskUserQuestion`);
  }

  // Provenance and spoken-mistake repair invariants remain intact
  assert.match(voiceSkill, /sourceProjectId/);
  assert.match(voiceSkill, /confirmedDelete:\s*true/);
  assert.match(fixMistakes, /如果这些都不是，直接告诉我/);
  assert.match(fixMistakes, /Isolate a short video segment around the mistake/);
  assert.match(fixMistakes, /close-up and the new sounds differ visibly/);
  assert.doesNotMatch(fixMistakes, /workbuddy\/skills\/voice\/SKILL\.md/);
});

test("workbuddy dereferenced package has no incompatible ChatCut widgets, retired tools, or foreign host leaks", async () => {
  const files = await walkDereferenced(workbuddyRoot);
  assert.ok(files.length > 0);
  const forbidden =
    /<widget\b|<form-textarea\b|<form-visual\b|<choices\b|<clone-voice|import_media|upload-media|submit_export|track_export|submit_video_translation|submit_shader|create_shader_from_code|submit_motion_graphic|create_motion_graphic_from_code|\bget_guidelines\b/;

  for (const file of files) {
    if (/\.(png|jpg|jpeg|gif|ico|zip)$/i.test(file)) continue;
    const text = await readFile(file, "utf8");
    assert.doesNotMatch(
      text,
      forbidden,
      `${file} contains an incompatible widget tag or retired/wrong tool name`,
    );
  }
});

test("workbuddy Desktop retains shared video/music upgrades, local MCP, export skill, and manifest", async () => {
  const manifest = JSON.parse(
    await readFile(join(workbuddyRoot, ".codebuddy-plugin/plugin.json"), "utf8"),
  );
  assert.equal(manifest.version, "1.1.11");
  assert.ok(manifest.skills.includes("./skills/video-translation"));
  assert.ok(manifest.skills.includes("./skills/voice"));
  assert.ok(manifest.skills.includes("./skills/video-gen"));
  assert.ok(manifest.skills.includes("./skills/music"));
  assert.ok(manifest.skills.includes("./skills/export"));

  const mcp = JSON.parse(await readFile(join(workbuddyRoot, ".mcp.json"), "utf8"));
  assert.equal(mcp.mcpServers.chatcut_desktop.env.CHATCUT_MCP_CLIENT, "workbuddy");
  assert.deepEqual(manifest.dependencies, { mcpServers: "./.mcp.json" });
  const agent = await readFile(join(workbuddyRoot, manifest.agents[0]), "utf8");
  assert.match(agent, /CHATCUT_MCP_CLIENT=workbuddy/);
  assert.match(agent, /CHATCUT_MCP_CLIENT='workbuddy'/);
  assert.match(agent, /@chatcut\/cli@0\.1\.6 connect --no-install --json/);
  assert.doesNotMatch(agent, /@chatcut\/cli@(?!0\.1\.6\s)|browserHandoff|upload-media/);
  assert.match(agent, /get_active_project/);
  assert.match(agent, /surface: "desktop"/);
  const media = await readFile(join(workbuddyRoot, "skills/asset-import/SKILL.md"), "utf8");
  assert.match(media, /push_asset/);
  assert.doesNotMatch(media, /upload-media|S3/);

  const videoGen = await readFile(join(workbuddyRoot, "skills/video-gen/SKILL.md"), "utf8");
  assert.match(videoGen, /seedance25|Seedance 2\.5/i);
  assert.match(videoGen, /Kling 4\.0|kling/i);
  assert.match(videoGen, /MiniMax H3/i);

  const songRef = await readFile(join(workbuddyRoot, "skills/music/references/song.md"), "utf8");
  assert.ok(songRef.length > 100);

  const exportSkill = await readFile(join(workbuddyRoot, "skills/export/SKILL.md"), "utf8");
  assert.match(exportSkill, /`export`/);
  assert.match(exportSkill, /track_progress/);
  assert.doesNotMatch(exportSkill, /submit_export|track_export/);
});

test("WorkBuddy imports editable Desktop effects and frame-rate-aware graphics", async () => {
  const effects = await readFile(join(workbuddyRoot, "skills/shader-gen/SKILL.md"), "utf8");
  assert.match(effects, /browse_library/);
  assert.match(effects, /create-pixel-processor/);
  assert.match(effects, /\.cube.*push_asset/);
  const motion = await readFile(join(workbuddyRoot, "skills/motion-graphics/SKILL.md"), "utf8");
  assert.match(motion, /useCurrentFrame.*fps.*frame \/ fps/);
});
