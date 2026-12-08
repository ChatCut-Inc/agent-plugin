import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const root = new URL("../", import.meta.url);
const read = (relativePath) => readFile(new URL(relativePath, root), "utf8");

test("Doubao Work skill uses direct Desktop tools instead of the retired get_guidelines/execute facade", async () => {
  const [skill, readme] = await Promise.all([
    read("doubao/skills/chatcut-video-editor/SKILL.md"),
    read("doubao/README.md"),
  ]);

  assert.doesNotMatch(skill, /\bget_guidelines\b/);
  assert.doesNotMatch(skill, /`execute`|execute\.arguments/);
  assert.match(skill, /get_active_project/);
  assert.match(skill, /tools\/list/);
  assert.match(skill, /version:\s*"1\.0\.8"/);
  assert.match(readme, /version \*\*1\.0\.8\*\*/);
  assert.match(readme, /chatcut-video-editor-doubao-1\.0\.8\.zip/);
});
