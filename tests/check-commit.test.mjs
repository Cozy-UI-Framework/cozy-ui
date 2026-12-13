// Verifies scripts/check-commit.mjs (the Husky commit-msg hook) and that it applies the
// same Conventional Commits rule as scripts/check-pr.mjs applies to PR titles.
// Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const commit = (message) => {
  const dir = mkdtempSync(join(tmpdir(), "goozz-commit-"));
  const file = join(dir, "msg");
  writeFileSync(file, message);
  try {
    const r = spawnSync(process.execPath, [new URL("../scripts/check-commit.mjs", import.meta.url).pathname, file], { encoding: "utf8" });
    return { status: r.status, out: r.stdout + r.stderr };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
};
const prTitleError = (title) => {
  const r = spawnSync(process.execPath, [new URL("../scripts/check-pr.mjs", import.meta.url).pathname], {
    env: { ...process.env, PR_TITLE: title, PR_BODY: "" },
    encoding: "utf8",
  });
  return (r.stdout + r.stderr).includes("Title must follow Conventional Commits");
};

test("check-commit accepts Conventional Commits and rejects anything else", () => {
  for (const ok of [
    "fix(slider): thumb jumps on touch",
    "feat!: button drops the outline prop",
    "docs: explain pending",
    "chore(deps): bump husky",
    "feat(spatial): add SpatialGauge\n\nA 3D dial with threshold zones.\n",
  ]) assert.equal(commit(ok).status, 0, `should accept: ${ok.split("\n")[0]}`);

  for (const bad of ["bad commit message", "Updated the slider", "fix slider: thumb jumps", "fix(): thumb jumps", "feat(ui): x"]) {
    const r = commit(bad);
    assert.equal(r.status, 1, `should reject: ${bad}`);
    assert.match(r.out, /Conventional Commits/);
  }

  const noArg = spawnSync(process.execPath, [new URL("../scripts/check-commit.mjs", import.meta.url).pathname], { encoding: "utf8" });
  assert.equal(noArg.status, 1, "without a message file it fails");
});

test("Git-written merge and revert subjects pass", () => {
  assert.equal(commit("Merge pull request #16 from goozz-ui/feat/playground-and-fullscreen").status, 0);
  assert.equal(commit('Revert "feat(spatial): add SpatialGauge"').status, 0);
  assert.equal(commit('Revert "x"').status, 0, "a malformed revert is still left to Git");
  assert.equal(commit("Revert feat(spatial): add SpatialGauge").status, 1, "only the quoted form is Git's");
});

test("check-commit and check-pr agree on what a Conventional Commits subject is", () => {
  const subjects = [
    "fix(slider): thumb jumps on touch",
    "docs: explain pending",
    "perf!: faster cards",
    "bad commit message",
    "Updated the slider",
    "fix slider: thumb jumps",
    "fix(): thumb jumps",
    "feat(ui): x",
  ];
  for (const s of subjects) {
    assert.equal(commit(s).status !== 0, prTitleError(s), `the two scripts disagree on: ${s}`);
  }
});
