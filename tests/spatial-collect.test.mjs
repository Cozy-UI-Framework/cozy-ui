// scripts/spatial-collect.mjs keeps the package index, the registry and the two READMEs in step with the Spatial
// entry files, and pnpm spatial:collect ends with the registry build. A new component is four new files and one
// command, and no two components added in parallel edit the same shared file. A new component must be able to
// arrive with nothing else changing: so these tests add one to a copy of the repo, the way an author would.
// Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, unlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const COLLECT = "scripts/spatial-collect.mjs";
const collect = (cwd, args = []) =>
  spawnSync(process.execPath, ["--import", "./tests/resolve-ts.mjs", COLLECT, ...args], { cwd, encoding: "utf8" });
const read = (dir, path) => readFileSync(join(dir, path), "utf8");
/**
 * The component these tests add to a copy of the repo. A name no component of the kit has, so a real one may
 * arrive in any section without these tests moving: they ask nothing of what else is there.
 */
const PROBE = "spatial-probe";
const PROBE_TITLE = "SpatialProbe";

const copy = (from, to) => {
  mkdirSync(dirname(to), { recursive: true });
  cpSync(from, to);
};

/** The repo with only what the collector reads, to change one thing at a time. Nothing in it reaches the real tree. */
const copyOfTheRepo = (t) => {
  const dir = mkdtempSync(join(tmpdir(), "goozz-ui-spatial-collect-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  for (const path of [COLLECT, "tests/resolve-ts.mjs", "tests/resolve-ts-hooks.mjs", "registry.json", "README.md", "packages/goozz-ui/README.md", "src/spatial/index.ts", "src/docs/content.ts", "skills/goozz-ui/SKILL.md", "packages/goozz-ui-icons/README.md", "packages/goozz-ui-icons/src/data/index.ts"]) {
    copy(join(root, path), join(dir, path));
  }
  cpSync(join(root, "src/spatial/components"), join(dir, "src/spatial/components"), { recursive: true });
  cpSync(join(root, "src/docs/entries"), join(dir, "src/docs/entries"), { recursive: true });
  // Only the Spatial demos: each entry names its own, and the collector checks that it exists.
  const demos = "src/docs/examples";
  for (const file of readdirSync(join(root, demos)).filter((file) => file.startsWith("spatial-"))) copy(join(root, demos, file), join(dir, demos, file));
  return dir;
};

test("what is committed is in step: pnpm spatial:check", () => {
  const run = collect(root, ["--check"]);
  assert.equal(run.status, 0, run.stderr + run.stdout);
  assert.match(run.stdout, /everything is in step/);
});

/** The shadcn CLI builds the registry. The PR workflow's first job runs the tests without node_modules (no pnpm install): there the registry cannot be built, so this test says so and is skipped. It runs wherever the dependencies are installed, as the pre-commit hook does. */
const SHADCN = join(root, "node_modules/.bin/shadcn");
const skipRegistry = existsSync(SHADCN) ? false : "the shadcn CLI is not installed: the registry cannot be built to compare.";

test("the built registry that the docs serve is what the sources build today", { skip: skipRegistry }, (t) => {
  // pnpm spatial:collect ends with the registry build. A component added, or edited, without it leaves the
  // registry the shadcn CLI downloads without it, or with its old source.
  const dir = mkdtempSync(join(tmpdir(), "goozz-ui-registry-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const build = spawnSync(SHADCN, ["build", "-o", dir], { cwd: root, encoding: "utf8" });
  assert.equal(build.status, 0, build.stderr + build.stdout);

  const served = join(root, "public/r");
  const stale = readdirSync(dir)
    .filter((file) => !existsSync(join(served, file)) || readFileSync(join(dir, file), "utf8") !== readFileSync(join(served, file), "utf8"))
    .sort();
  assert.deepEqual(stale, [], "public/r is out of date for these items (run: pnpm spatial:collect)");
});

test("a new component arrives as four new files and the command: no shared file is edited by hand", (t) => {
  const dir = copyOfTheRepo(t);

  assert.ok(!existsSync(join(root, "src/docs/entries", PROBE + ".ts")), PROBE + " is a name the kit has taken: this test needs one it never will");
  // The author's four files, standing in for real ones: a component, its entry, its demo and its test.
  const as = (file) => read(dir, file).replaceAll("spatial-switch", PROBE).replaceAll("SpatialSwitch", PROBE_TITLE);
  writeFileSync(join(dir, "src/spatial/components", PROBE + ".tsx"), as("src/spatial/components/spatial-switch.tsx"));
  writeFileSync(
    join(dir, "src/docs/entries", PROBE + ".ts"),
    as("src/docs/entries/spatial-switch.ts").replace('title: "Spatial Switch"', `title: "${PROBE_TITLE}"`).replace('section: "Forms"', 'section: "Overlays"').replace("order: 20", "order: 10"),
  );
  copy(join(dir, "src/docs/examples/spatial-switch-demo.tsx"), join(dir, "src/docs/examples", PROBE + "-demo.tsx"));
  writeFileSync(join(dir, "tests", PROBE + ".test.mjs"), 'import { test } from "node:test";\n');

  // What the READMEs count before the component arrives: their number of component pages.
  const pages = Number(read(dir, "README.md").match(/<!-- spatial:count:start -->(\d+)<!-- spatial:count:end -->/)?.[1]);
  assert.ok(pages > 0, "README.md counts its component pages");
  const before = collect(dir, ["--check"]);
  assert.equal(before.status, 1, "the shared files do not know the new component yet");
  assert.match(before.stdout, /registry\.json is out of date/);

  const run = collect(dir);
  assert.equal(run.status, 0, run.stderr + run.stdout);

  const registry = JSON.parse(read(dir, "registry.json"));
  const names = registry.items.map((item) => item.name);
  const item = registry.items[names.indexOf(PROBE)];
  assert.deepEqual(item.registryDependencies, ["goozz-ui/goozz-ui/spatial-core"], "it is installed with the foundation");
  assert.deepEqual(item.files, [{ path: "src/spatial/components/" + PROBE + ".tsx", type: "registry:file", target: "spatial/components/" + PROBE + ".tsx" }]);
  assert.ok(read(dir, "src/spatial/index.ts").includes(`export * from "./components/${PROBE}";`), "the package index exports the component");
  // In the order of the docs, by section and then by order: the probe is put in the Overlays, so it stands
  // after the last of the Forms and before the first of the Feedback, whichever components those hold today.
  const spatial = names.filter((name) => name.startsWith("spatial-") && name !== "spatial-core");
  const sections = names.map((name) => (spatial.includes(name) ? read(dir, "src/docs/entries/" + name + ".ts").match(/section: "([^"]+)"/)?.[1] : null));
  assert.ok(names.indexOf(PROBE) > sections.lastIndexOf("Forms"), PROBE + " stands after the last of the Forms");
  if (sections.includes("Feedback")) assert.ok(names.indexOf(PROBE) < sections.indexOf("Feedback"), PROBE + " stands before the first of the Feedback");
  // The count in the READMEs is of the component pages the docs have: one more than before, the probe's own.
  const count = `<!-- spatial:count:start -->${pages + 1}<!-- spatial:count:end -->`;
  assert.ok(read(dir, "README.md").includes(count), `README.md counts ${pages + 1} pages`);
  assert.ok(read(dir, "packages/goozz-ui/README.md").includes(count), "and the package README counts the same");
  // The README names each component once: a few it describes in its own words, then the rest between its two marks
  // under their sections, in the order of the docs.
  const readme = read(dir, "README.md");
  const start = readme.indexOf("<!-- spatial:components:start -->");
  const titled = spatial.map((name) => "Spatial" + name.slice("spatial-".length).split("-").map((word) => word[0].toUpperCase() + word.slice(1)).join(""));
  const named = (words) => (words.match(/`Spatial[\w]+`/g) ?? []).map((name) => name.replaceAll("`", ""));
  const line = readme.slice(readme.lastIndexOf("\n", start) + 1, start);
  const rest = readme.slice(start, readme.indexOf("<!-- spatial:components:end -->"));
  assert.deepEqual(named(line).concat(named(rest)).sort(), titled.sort());
  assert.ok(named(rest).includes(PROBE_TITLE), "the new component is among those named");

  const after = collect(dir, ["--check"]);
  assert.equal(after.status, 0, "one command is all it takes: " + after.stdout + after.stderr);
});

test("a component without its entry, or an entry that is wrong, is named and nothing is written", (t) => {
  const dir = copyOfTheRepo(t);
  const registryBefore = read(dir, "registry.json");
  const entry = read(dir, "src/docs/entries/spatial-switch.ts");

  unlinkSync(join(dir, "src/docs/entries/spatial-switch.ts"));
  const missing = collect(dir);
  assert.equal(missing.status, 1);
  assert.ok(missing.stderr.includes("spatial-switch.tsx has no entry src/docs/entries/spatial-switch.ts"), missing.stderr);
  assert.equal(read(dir, "registry.json"), registryBefore, "a failing run writes nothing");

  writeFileSync(join(dir, "src/docs/entries/spatial-switch.ts"), entry.replace('section: "Forms"', 'section: "Dialogs"'));
  const wrong = collect(dir);
  assert.equal(wrong.status, 1);
  assert.ok(wrong.stderr.includes('spatial-switch: section "Dialogs" is not one of Components, Forms,'), wrong.stderr);
  assert.equal(read(dir, "registry.json"), registryBefore, "a failing run writes nothing");

  // A page whose title is not the name of what its component exports would list a component nobody can import.
  writeFileSync(join(dir, "src/docs/entries/spatial-switch.ts"), entry.replace('title: "Spatial Switch"', 'title: "3D Switch"'));
  const untitled = collect(dir);
  assert.equal(untitled.status, 1);
  assert.ok(untitled.stderr.includes('spatial-switch: its title "3D Switch" does not name the component it exports (SpatialSwitch)'), untitled.stderr);
});

test("--check fails, and says which file, when a shared file was edited away from what the entries say", (t) => {
  const dir = copyOfTheRepo(t);
  const readmePath = join(dir, "README.md");
  // The fake count is the copy's own, plus one: a literal here would land on the kit's true count one day,
  // and the edit would be a no-op for exactly the tree that is in step.
  const readme = read(dir, "README.md");
  const count = Number(readme.match(/<!-- spatial:count:start -->(\d+)<!--/)[1]);
  writeFileSync(readmePath, readme.replace(/<!-- spatial:count:start -->\d+<!--/, `<!-- spatial:count:start -->${count + 1}<!--`));

  const run = collect(dir, ["--check"]);
  assert.equal(run.status, 1);
  assert.match(run.stdout, /README\.md is out of date \(run: pnpm spatial:collect\)/);
  assert.doesNotMatch(run.stdout, /packages\/goozz-ui\/README\.md is out of date/);
  assert.match(read(dir, "README.md"), new RegExp(`spatial:count:start -->${count + 1}<!--`), "--check writes nothing");
});
