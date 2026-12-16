// Keeps the WebXR emulator out of the kit: @goozz-ui/ui never imports the emulator package or iwer, the emulator
// package depends on iwer alone and never on three, useGoozzXR never starts an emulator, and the runner
// (scripts/xr-check.mjs) keeps its key assertions. Only node: modules are imported (the PR workflow runs without node_modules).
// Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const root = new URL("../", import.meta.url).pathname;
const read = (path) => readFileSync(join(root, path), "utf8");
const json = (path) => JSON.parse(read(path));

/** Source files under a directory, skipping node_modules, dist and .git. Not .md: docs name the emulator on purpose. */
const sources = (dir) => {
  const found = [];
  for (const entry of readdirSync(join(root, dir), { withFileTypes: true })) {
    if (["node_modules", "dist", ".git"].includes(entry.name)) continue;
    const path = `${dir}/${entry.name}`;
    if (entry.isDirectory()) found.push(...sources(path));
    else if (/\.(ts|tsx|js|mjs|json)$/.test(entry.name) && entry.name !== "package-lock.json") found.push(path);
  }
  return found;
};

test("the kit never imports the emulator package or iwer", () => {
  const kit = [
    ...readdirSync(join(root, "src"), { withFileTypes: true })
      .filter((e) => e.name !== "docs" && !["main.tsx", "entry-server.tsx"].includes(e.name))
      .flatMap((e) => (e.isDirectory() ? sources(`src/${e.name}`) : [`src/${e.name}`])),
    ...sources("packages/goozz-ui"),
  ];
  const problems = kit.filter((file) => /@goozz-ui\/xr-emulator|from\s+["']iwer|["']iwer["']|@iwer\//.test(read(file)));
  assert.deepEqual(problems, [], "the kit names the emulator:");
});

test("the emulator package depends on iwer alone and never imports three", () => {
  const pkg = json("packages/goozz-ui-xr-emulator/package.json");
  assert.equal(pkg.name, "@goozz-ui/xr-emulator");
  assert.equal(pkg.private, true, "owner decision 2026-12-13: the emulator stays private, never published");
  assert.deepEqual(Object.keys(pkg.dependencies), ["iwer"]);
  assert.match(pkg.dependencies.iwer, /^\d+\.\d+\.\d+$/);
  assert.equal(pkg.peerDependencies, undefined);
  for (const file of sources("packages/goozz-ui-xr-emulator/src")) {
    assert.doesNotMatch(read(file), /from\s+["'](three|@react-three\/|@iwer\/)|require\(["'](three|@react-three\/|@iwer\/)/, `${file} imports three`);
  }
});

test("iwer is an exact devDependency of the repo and not a dependency", () => {
  const pkg = json("package.json");
  assert.match(pkg.devDependencies.iwer, /^\d+\.\d+\.\d+$/);
  assert.equal(pkg.dependencies.iwer, undefined);
  assert.equal(pkg.devDependencies.iwer, json("packages/goozz-ui-xr-emulator/package.json").dependencies.iwer);
  assert.equal(pkg.scripts.xr, "node scripts/xr-check.mjs");
  assert.ok(pkg.scripts["build:xr-emulator"].startsWith("tsc -p packages/goozz-ui-xr-emulator"));
  const kit = json("packages/goozz-ui/package.json");
  for (const field of ["dependencies", "peerDependencies", "devDependencies"]) {
    const names = Object.keys(kit[field] ?? {});
    assert.ok(!names.includes("iwer") && !names.includes("@goozz-ui/xr-emulator"), `packages/goozz-ui ${field} names the emulator`);
  }
});

test("useGoozzXR never starts an emulator with default or local profiles", () => {
  const xr = read("src/spatial/xr.tsx");
  assert.equal(xr.split("createXRStore({ emulate: false })").length - 1, 1);
  assert.equal(xr.split("emulate: false").length - 1, 2);
  assert.equal(xr.split("emulat").length - 1, 2);
});

test("the docs flag is opt-in and loads the package lazily", () => {
  const flag = read("src/docs/xr-flag.ts");
  assert.ok(flag.includes('get("xr") === "emulate"'));
  assert.doesNotMatch(flag, /^import .*(goozz-ui-xr-emulator|xr-emulation)/m);
  const main = read("src/main.tsx");
  assert.ok(main.includes("xrEmulateRequested(") && main.includes("else mount()"));
});

test("the stage emulation is docs-only, lazy, and wired into the stage and the Pump Station", () => {
  const emu = read("src/docs/xr-emulation.tsx");
  // The package is only ever reached through a dynamic import, never a value import.
  assert.equal(emu.split('import("@goozz-ui/xr-emulator")').length - 1, 2);
  assert.doesNotMatch(emu, /^import (?!type).*goozz-ui-xr-emulator/m);
  assert.doesNotMatch(emu, /^import .*iwer/m);
  assert.ok(emu.includes("Emulated Quest 3") && emu.includes("uninstall()"));
  for (const file of ["src/docs/spatial/demo-stage.tsx", "src/docs/examples/demo-pump-station.tsx"]) {
    const src = read(file);
    assert.ok(src.includes("useXrEmulation(") && src.includes("<EmulatedQuestSwitch"), file);
    assert.ok(/\.prepare\(/.test(src), `${file} must install the emulator right before a session is requested`);
    assert.doesNotMatch(src, /goozz-ui-xr-emulator|from\s+["']iwer/, `${file} must not import the emulator`);
  }
  // Nothing outside the docs reaches the emulation module (the dev-only screenshot harness src/shots poses the headset).
  const users = [...sources("src")].filter((f) => /xr-emulation["']/.test(read(f)));
  assert.deepEqual(users.filter((f) => !f.startsWith("src/docs/") && !f.startsWith("src/shots/") && f !== "src/main.tsx"), []);
});

test("the runner keeps its assertions and never moves the headset", () => {
  const runner = read("scripts/xr-check.mjs");
  for (const part of ["immersive-vr", "immersive-ar", "xr=emulate", "Multiple instances of Three", "/emulate-", "pageerror", "swiftshader", "MIN_COLORS", "Offer superseded", "stagePages", "Emulated Quest 3", "pump-station", "Exit VR"]) {
    assert.ok(runner.includes(part), `xr-check.mjs lost "${part}"`);
  }
  for (const part of ["position", "forceInstall", "iwer"]) assert.ok(!runner.includes(part), `xr-check.mjs must not contain "${part}"`);
});
