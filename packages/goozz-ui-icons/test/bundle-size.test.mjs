// One icon imported from the package costs under 1.5 KB min+gzip in an app's bundle, and brings no other icon
// with it. Builds the package into a temporary folder, then bundles one import of it the way an app would
// (Vite, minified, React external). Needs node_modules; run with pnpm test.
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { gzipSync } from "node:zlib";
import { buildIcons } from "../scripts/build.mjs";
import { PACKAGE } from "../scripts/generate.mjs";

const LIMIT = 1.5 * 1024;
const vite = join(PACKAGE, "../../node_modules/vite/bin/vite.js");

/** Bundles `code` as an app entry and returns the minified JS. */
function bundle(work, name, code) {
  const dir = join(work, name);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "entry.js"), code);
  writeFileSync(
    join(dir, "vite.config.mjs"),
    `export default { root: ${JSON.stringify(dir)}, logLevel: "error", build: { outDir: ${JSON.stringify(join(dir, "out"))}, emptyOutDir: true, minify: true, modulePreload: false, rollupOptions: { input: ${JSON.stringify(join(dir, "entry.js"))}, preserveEntrySignatures: "strict", external: [/^react($|\\/)/] } } };\n`,
  );
  execFileSync(process.execPath, [vite, "build", "-c", join(dir, "vite.config.mjs")], { stdio: "pipe" });
  const out = join(dir, "out");
  return readdirSync(out, { recursive: true }).filter((f) => /\.m?js$/.test(f)).map((f) => readFileSync(join(out, f), "utf8")).join("\n");
}

test("one icon is under 1.5 KB min+gzip and pulls in no other icon", async () => {
  const work = mkdtempSync(join(tmpdir(), "gz-icons-size-"));
  try {
    // The package as an app installs it: its package.json (sideEffects: false) beside its dist.
    const pkg = join(work, "node_modules/@goozz-ui/icons");
    mkdirSync(pkg, { recursive: true });
    copyFileSync(join(PACKAGE, "package.json"), join(pkg, "package.json"));
    await buildIcons({ outDir: join(pkg, "dist") });
    const entry = (names) => `import { ${names.join(", ")} } from ${JSON.stringify(join(pkg, "dist/react/index.js"))};\nexport { ${names.join(", ")} };\n`;

    const one = bundle(work, "one", entry(["House"]));
    const size = gzipSync(one).length;
    console.log(`one icon (House): ${one.length} B min, ${size} B min+gzip (limit ${LIMIT} B)`);
    assert.ok(size < LIMIT, `House costs ${size} B min+gzip, over ${LIMIT} B`);
    assert.ok(one.includes("M15.5 6.6V3.8h2.2v4.6"), "the bundle holds the house");
    for (const other of ["M6 6l12 12", "M6 9l6 6 6-6", "M10.3 11.4h.01"]) assert.ok(!one.includes(other), `another icon came along: ${other}`);

    const all = bundle(work, "all", `export * from ${JSON.stringify(join(pkg, "dist/react/index.js"))};\n`);
    console.log(`all icons: ${gzipSync(all).length} B min+gzip`);
    assert.ok(gzipSync(all).length > size, "the whole set weighs more than one icon: tree shaking is what keeps one small");
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
});
