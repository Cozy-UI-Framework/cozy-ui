// Verifies .github/pull_request_template.md together with scripts/check-pr.mjs:
// the untouched template must fail, properly filled ones must pass.
// Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";

const template = readFileSync(new URL("../.github/pull_request_template.md", import.meta.url), "utf8");
const run = (title, body) => {
  const r = spawnSync(process.execPath, [new URL("../scripts/check-pr.mjs", import.meta.url).pathname], {
    env: { ...process.env, PR_TITLE: title, PR_BODY: body },
    encoding: "utf8",
  });
  return { ok: r.status === 0, out: r.stdout + r.stderr };
};
const tick = (body, label) => body.replace(`- [ ] ${label}`, `- [x] ${label}`);
const fill = (body, label, value) => body.replace(new RegExp(`(- ${label}[^:\\n]*:)[^\\n]*`), `$1 ${value}`);
const summary = (body, text) => body.replace(/## Summary\n\n<!--[\s\S]*?-->/, `## Summary\n\n${text}`);
const baseChecks = (body) => tick(tick(body, "`pnpm build` passes"), "`pnpm contrast` passes");

function bugPR() {
  let b = summary(template, "The slider thumb jumped to the edge on touch devices.");
  b = tick(b, "Bug fix");
  b = fill(b, "Issue", "Fixes #12");
  b = b.replace("- Steps to reproduce (before this PR):\n  1.", "- Steps to reproduce (before this PR):\n  1. Open the Slider page on a phone\n  2. Drag the thumb");
  b = fill(b, "Expected", "The thumb follows the finger.");
  b = fill(b, "Actual", "It jumps to 100.");
  b = fill(b, "Root cause", "touch-action was missing on the track.");
  b = fill(b, "Fix", "Set touch-action: none on gz-slider.");
  return baseChecks(b);
}
function featurePR() {
  let b = summary(template, "Adds column resizing to Data Table.");
  b = tick(b, "New component or feature");
  b = fill(b, "What it adds", "Drag handles on header edges; widths saved in the URL.");
  b = fill(b, "Why", "Long names were cut off on wide screens.");
  b = fill(b, "API", "`enableResizing` prop on DataTable.");
  b = b.replace(/## Screenshots\n\n<!--[\s\S]*?-->/, "## Screenshots\n\n![before and after](https://github.com/user-attachments/assets/abc.png)");
  return baseChecks(b);
}

test("the untouched template fails with clear reasons", () => {
  const r = run("feat: something new", template);
  assert.equal(r.ok, false);
  assert.match(r.out, /Summary is empty/);
  assert.match(r.out, /Tick at least one box/);
  assert.match(r.out, /pnpm build passes/);
});

test("a filled bug-fix PR passes", () => {
  const r = run("fix(slider): thumb jumps on touch", bugPR());
  assert.equal(r.ok, true, r.out);
});

test("a filled feature PR with screenshots passes", () => {
  const r = run("feat(data-table): column resizing", featurePR());
  assert.equal(r.ok, true, r.out);
});

test("a bug fix without root cause or issue link fails", () => {
  const body = bugPR().replace("touch-action was missing on the track.", "").replace("Fixes #12", "");
  const r = run("fix(slider): thumb jumps on touch", body);
  assert.equal(r.ok, false);
  assert.match(r.out, /fill in “Root cause”/);
  assert.match(r.out, /link the issue/);
});

test("a bug fix with empty reproduction steps fails", () => {
  const body = bugPR().replace("  1. Open the Slider page on a phone\n  2. Drag the thumb", "  1.");
  const r = run("fix(slider): thumb jumps on touch", body);
  assert.equal(r.ok, false);
  assert.match(r.out, /Steps to reproduce/);
});

test("a feature without screenshots fails", () => {
  const body = featurePR().replace("![before and after](https://github.com/user-attachments/assets/abc.png)", "");
  const r = run("feat(data-table): column resizing", body);
  assert.equal(r.ok, false);
  assert.match(r.out, /need screenshots/);
});

test("a breaking change needs migration notes", () => {
  const r = run("feat(button)!: rename variants", tick(featurePR(), "Breaking change"));
  assert.equal(r.ok, false);
  assert.match(r.out, /how to migrate/);
});

test("a non-conventional title fails", () => {
  const r = run("Fixed the slider", bugPR());
  assert.equal(r.ok, false);
  assert.match(r.out, /Conventional Commits/);
});

test("a bug-only PR may delete the Feature details section", () => {
  const body = bugPR().replace(/## Feature details[\s\S]*?(?=## Breaking changes)/, "");
  const r = run("fix(slider): thumb jumps on touch", body);
  assert.equal(r.ok, true, r.out);
});
