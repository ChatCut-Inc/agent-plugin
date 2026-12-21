#!/usr/bin/env node
// Build the existing ChatCut directory entry from the Desktop onboarding skill.
// The Git marketplace in codex/ is a separate, hosted Web installation.

import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { chmod, copyFile, mkdir, readFile, rm, utimes } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SOURCE_DIR = "chatcut-desktop-codex-plugin";
const PLUGIN_NAME = "chatcut-desktop";
const MANIFEST = ".codex-plugin/plugin.json";
const SETUP = "skills/connect-chatcut-desktop/SKILL.md";
// Include only reviewed files. copyFile materializes the shared logo symlink.
const PACKAGE_ENTRIES = [
  MANIFEST,
  "assets/logo.png",
  SETUP,
  "skills/connect-chatcut-desktop/agents/openai.yaml",
];

// https://developers.openai.com/plugins/deploy/submission
// https://developers.openai.com/plugins/deploy/desktop-only
const LIMITS = {
  description: 4000,
  keywords: 25,
  displayName: 30,
  shortDescription: 30,
  longDescription: 4000,
  developerName: 80,
  capabilities: 20,
  capabilityLength: 120,
  defaultPrompts: 3,
  defaultPromptLength: 128,
  urlLength: 1024,
  imageBytes: 5 * 1024 * 1024,
  imageMinSide: 48,
  imageMaxSide: 4096,
};
// Codex's skill frontmatter limits (codex-rs/skills). The submission guide
// requires the onboarding skill to be an included skill with both fields.
const SKILL_LIMITS = { name: 64, description: 1024 };
const ONBOARDING_FIELD = 'extensions["com.openai"].onboardingSkill';
const LISTING_URL_FIELDS = [
  "websiteURL",
  "supportURL",
  "privacyPolicyURL",
  "termsOfServiceURL",
];
// Explain setup in the description, while keeping the three starters creative.
const COMMERCE_WORDING =
  /\b(free|trial|discount|subscription|credits?|pricing|upgrade)\b/i;

function checkUrl(field, value, problems) {
  if (typeof value !== "string" || !value) {
    problems.push(`interface.${field} is required`);
    return;
  }
  let url;
  try {
    url = new URL(value);
  } catch {
    problems.push(`interface.${field} is not a URL`);
    return;
  }
  if (url.protocol !== "https:") problems.push(`interface.${field} must be HTTPS`);
  if (url.username || url.password) problems.push(`interface.${field} embeds credentials`);
  if (value.length > LIMITS.urlLength) problems.push(`interface.${field} exceeds ${LIMITS.urlLength} characters`);
}

function checkLength(field, value, limit, problems) {
  if (typeof value !== "string" || !value.trim()) {
    problems.push(`${field} is required`);
    return;
  }
  if ([...value].length > limit) problems.push(`${field} exceeds ${limit} characters`);
}

async function checkImage(field, path, root, problems) {
  if (typeof path !== "string" || !path.startsWith("./assets/") || path.includes("..") || path.includes("\\")) {
    problems.push(`${field} must be a path under ./assets/`);
    return;
  }
  let bytes;
  try {
    bytes = await readFile(join(root, path));
  } catch {
    problems.push(`${field} ${path} is missing from the package`);
    return;
  }
  if (bytes.length > LIMITS.imageBytes) problems.push(`${field} ${path} exceeds 5 MiB`);
  const png = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  if (bytes.length < 24 || !bytes.subarray(0, 8).equals(png)) {
    problems.push(`${field} ${path} must be a PNG`);
    return;
  }
  const width = bytes.readUInt32BE(16);
  const height = bytes.readUInt32BE(20);
  if (Math.min(width, height) < LIMITS.imageMinSide || Math.max(width, height) > LIMITS.imageMaxSide) {
    problems.push(`${field} ${path} is ${width}x${height}; sides must be ${LIMITS.imageMinSide}-${LIMITS.imageMaxSide} px`);
  }
  if (width !== height) {
    problems.push(`${field} ${path} must be square`);
  }
}

async function checkOnboardingSkill(manifest, root, problems) {
  const path = manifest.extensions?.["com.openai"]?.onboardingSkill;
  if (manifest.skills !== "./skills/" || path !== `./${SETUP}`) {
    problems.push(`${ONBOARDING_FIELD} must point to ./${SETUP} under ./skills/`);
    return;
  }
  let text;
  try {
    text = await readFile(join(root, SETUP), "utf8");
  } catch {
    problems.push(`${ONBOARDING_FIELD} ${path} is missing from the package`);
    return;
  }
  const frontmatter = text.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? "";
  for (const [key, limit] of Object.entries(SKILL_LIMITS)) {
    const value = frontmatter.match(new RegExp(`^${key}:[ \\t]*(.*)$`, "m"))?.[1].trim().replace(/^"(.*)"$/, "$1");
    if (!value) problems.push(`${ONBOARDING_FIELD} skill needs a ${key} in its frontmatter`);
    else if ([...value].length > limit) problems.push(`${ONBOARDING_FIELD} skill ${key} exceeds ${limit} characters`);
  }
}

export async function validateStorePackage({ manifest, root }) {
  const problems = [];
  const ui = manifest.interface ?? {};

  if (manifest.name !== PLUGIN_NAME) problems.push("keep the chatcut-desktop directory identity");
  if (!/^(?:0|[1-9]\d*)(?:\.(?:0|[1-9]\d*)){2}$/.test(manifest.version ?? "")) problems.push("version must be semver");
  if (manifest.requires_local_executor !== true) problems.push("requires_local_executor must be true");
  for (const key of ["apps", "hooks", "mcpServers"]) {
    if (key in manifest) problems.push(`${key} is not part of the skills-only package`);
  }
  if (manifest.extensions?.["com.openai"]?.review !== undefined) problems.push("omit MCP review for skills-only submissions");
  checkLength("description", manifest.description, LIMITS.description, problems);
  if (!Array.isArray(manifest.keywords) || manifest.keywords.length > LIMITS.keywords ||
      manifest.keywords.some((word) => typeof word !== "string" || !word.trim())) {
    problems.push("expected an array of at most 25 keywords");
  }
  await checkOnboardingSkill(manifest, root, problems);

  for (const field of ["displayName", "shortDescription", "longDescription", "developerName", "category"]) {
    checkLength(`interface.${field}`, ui[field], LIMITS[field] ?? Infinity, problems);
  }
  for (const field of LISTING_URL_FIELDS) checkUrl(field, ui[field], problems);

  const capabilities = ui.capabilities;
  if (!Array.isArray(capabilities)) {
    problems.push("interface.capabilities is required (use [] for none)");
  } else if (
    capabilities.length > LIMITS.capabilities ||
    capabilities.some((item) => typeof item !== "string" || item.length > LIMITS.capabilityLength)
  ) {
    problems.push("interface.capabilities exceeds the item or length limit");
  }

  const prompts = ui.defaultPrompt ?? [];
  if (!Array.isArray(prompts) || prompts.length !== LIMITS.defaultPrompts) {
    problems.push(`interface.defaultPrompt must list ${LIMITS.defaultPrompts} starter prompts`);
  } else {
    if (new Set(prompts).size !== prompts.length) problems.push("interface.defaultPrompt entries must be unique");
    for (const prompt of prompts) {
      if (typeof prompt !== "string" || !prompt.trim()) {
        problems.push("starter prompt must be a non-empty string");
        continue;
      }
      if (/\b(install|connect|ChatCut Web)\b/i.test(prompt)) problems.push("starter prompt should describe a creative task");
      if ([...prompt].length > LIMITS.defaultPromptLength) problems.push(`starter prompt exceeds ${LIMITS.defaultPromptLength} characters: ${prompt}`);
      if (prompt.includes("@")) problems.push(`starter prompt must not @mention: ${prompt}`);
    }
  }
  for (const [field, text] of [
    ["shortDescription", ui.shortDescription],
    ["longDescription", ui.longDescription],
    ...(Array.isArray(prompts) ? prompts.map((prompt) => ["defaultPrompt", prompt]) : []),
  ]) {
    if (COMMERCE_WORDING.test(text ?? "")) problems.push(`interface.${field} must not advertise pricing: ${text}`);
  }

  if (ui.brandColor) {
    if (!/^#[0-9A-Fa-f]{6}$/.test(ui.brandColor)) {
      problems.push("interface.brandColor must be #RRGGBB");
    } else {
      const [r, g, b] = ui.brandColor.slice(1).match(/../g).map((hex) => {
        const c = parseInt(hex, 16) / 255;
        return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
      });
      const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
      if (1.05 / (luminance + 0.05) < 2) problems.push("interface.brandColor needs 2:1 contrast against white");
    }
  }
  for (const field of ["logo", "composerIcon", "logoDark", "composerIconDark"]) {
    if (!field.endsWith("Dark") || field in ui) await checkImage(`interface.${field}`, ui[field], root, problems);
  }
  if (ui.screenshots?.length) problems.push("screenshots are outside the reviewed file list");
  return problems;
}

async function readJson(path) {
  return JSON.parse(await readFile(path, "utf8"));
}

export async function stageStorePackage({ repoRoot = REPO_ROOT, outDir }) {
  const sourceDir = join(repoRoot, SOURCE_DIR);
  const listing = await readJson(join(repoRoot, "codex-store", "listing.json"));
  const stageDir = join(outDir, PLUGIN_NAME);
  await rm(stageDir, { recursive: true, force: true });
  for (const entry of PACKAGE_ENTRIES) {
    const target = join(stageDir, entry);
    await mkdir(dirname(target), { recursive: true });
    await copyFile(join(sourceDir, entry), target);
    // A rebuilt ZIP of the same input should have the same digest.
    await chmod(target, 0o644);
    const epoch = new Date("2000-01-01T00:00:00Z");
    await utimes(target, epoch, epoch);
  }

  const manifest = await readJson(join(stageDir, MANIFEST));
  const problems = await validateStorePackage({ manifest, root: stageDir });
  if (manifest.name !== listing.pluginName) problems.push("dashboard plugin name mismatch");
  return { listing, manifest, problems, stageDir };
}

async function main(argv) {
  const outIndex = argv.indexOf("--out");
  const outDir = resolve(outIndex >= 0 ? argv[outIndex + 1] : join(REPO_ROOT, "dist", "codex-store"));
  const { listing, manifest, problems, stageDir } = await stageStorePackage({ outDir });
  if (problems.length) {
    console.error(`Store package has ${problems.length} problem(s):\n- ${problems.join("\n- ")}`);
    process.exitCode = 1;
    return;
  }
  console.log(`Staged ${manifest.name} ${manifest.version} for ${listing.dashboardPluginId} at ${stageDir}`);
  if (argv.includes("--no-zip")) return;

  const zipPath = join(outDir, `${manifest.name}-${manifest.version}.zip`);
  await rm(zipPath, { force: true });
  execFileSync("zip", ["-X", "-q", zipPath, ...PACKAGE_ENTRIES], {
    cwd: stageDir,
    env: { ...process.env, TZ: "UTC" },
  });
  const zip = await readFile(zipPath);
  console.log(`ZIP: ${zipPath} (${zip.length} bytes, sha256 ${createHash("sha256").update(zip).digest("hex")})`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await main(process.argv.slice(2));
}
