import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const root = new URL("../", import.meta.url);
const read = (relativePath) => readFile(new URL(relativePath, root), "utf8");

test("Doubao Work skill uses @chatcut/cli@0.1.5 mcp and direct Desktop tools", async () => {
  const [skill, readme] = await Promise.all([
    read("doubao/skills/chatcut-video-editor/SKILL.md"),
    read("doubao/README.md"),
  ]);

  assert.doesNotMatch(skill, /\bget_guidelines\b/);
  assert.doesNotMatch(skill, /`execute`|execute\.arguments/);
  assert.doesNotMatch(readme, /chatcut-desktop-mcp@0\.1\.1/);
  assert.match(skill, /get_active_project/);
  assert.match(skill, /tools\/list/);
  assert.match(skill, /chatcut_desktop_status/);
  assert.match(skill, /chatcut_setup_guide/);
  assert.match(skill, /DESKTOP_RECONNECT_REQUIRED/);
  assert.match(skill, /version:\s*"1\.0\.9"/);
  assert.match(readme, /version \*\*1\.0\.9\*\*/);
  assert.match(readme, /@chatcut\/cli@0\.1\.5/);
  assert.match(readme, /chatcut-video-editor-doubao-1\.0\.9\.zip/);
});
