// The Paper painter ships as its own package entry (@0xtrou/cozy-ui/paper), and stays out of the 2D root and of
// three.js. Checked on the source text, so this test imports nothing and runs without node_modules.
// Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";

const root = new URL("../", import.meta.url);
const read = (path) => readFileSync(new URL(path, root), "utf8");
const paperFiles = readdirSync(new URL("src/paper/", root)).filter((f) => /\.tsx?$/.test(f));

test("the package exports ./paper before the ./* component pattern", () => {
  const pkg = JSON.parse(read("packages/cozy-ui/package.json"));
  const keys = Object.keys(pkg.exports);
  assert.ok(keys.includes("./paper"), "missing ./paper export");
  assert.ok(keys.indexOf("./paper") < keys.indexOf("./*"), "./paper must come before ./*");
  assert.equal(pkg.exports["./paper"].import, "./dist/paper/index.js");
  assert.equal(pkg.exports["./paper"].types, "./dist/types/paper/index.d.ts");
});

test("the library build has a paper/index entry", () => {
  assert.match(read("vite.lib.config.ts"), /"paper\/index":\s*"src\/paper\/index\.ts"/);
});

test("no paper module imports three.js; only spatial-paper.tsx may; react only in react.tsx and spatial-paper.tsx (a JSX component)", () => {
  const problems = [];
  for (const f of paperFiles) {
    const text = read(`src/paper/${f}`);
    const imports = [...text.matchAll(/^import\s+(?!type\s)[^;]*?\sfrom\s+["']([^"']+)["']/gm)].map((m) => m[1]);
    if (f !== "spatial-paper.tsx" && imports.some((s) => s === "three" || s.startsWith("@react-three/"))) problems.push(`${f} imports three.js`);
    if (f !== "react.tsx" && f !== "spatial-paper.tsx" && imports.some((s) => s === "react" || s === "react-dom")) problems.push(`${f} imports react`);
  }
  assert.deepEqual(problems, []);
});

test("the painter is SSR-safe: no top-level use of the DOM", () => {
  const problems = [];
  for (const f of ["painter.ts", "motion.ts", "index.ts"]) {
    readFileSync(new URL(`src/paper/${f}`, root), "utf8").split("\n").forEach((line, i) => {
      // column 0, not a function declaration or comment: a top-level statement
      const code = line.replace(/"(?:[^"\\]|\\.)*"/g, '""');   // the boot snippet is a string: its words are not run
      if (/^[^\s}/*]/.test(code) && !/^(export\s+)?function\b/.test(code) && /\b(document|window|getComputedStyle|matchMedia)\b/.test(code)) {
        problems.push(`${f}:${i + 1}`);
      }
    });
  }
  assert.deepEqual(problems, []);
});

test("motion.ts keeps no module state: the page decisions come in through its context", () => {
  const lets = read("src/paper/motion.ts").split("\n").filter((l) => /^(let|var)\s/.test(l));
  assert.deepEqual(lets, []);
});

test("the paper entry exports the painter, the hook and the head snippet", () => {
  const index = read("src/paper/index.ts");
  for (const name of ["initPaperPencil", "usePaperPencil", "PAPER_BOOT"]) assert.match(index, new RegExp(`\\b${name}\\b`));
});

test("tsconfig.lib.json includes src/paper", () => {
  const cfg = JSON.parse(read("tsconfig.lib.json"));
  assert.ok(cfg.include.includes("src/paper"), `include is ${JSON.stringify(cfg.include)}`);
});

test("pack-assets ships the paper entry, the crayon tiles and checks the 2D paper modules", () => {
  const pack = read("scripts/pack-assets.mjs");
  assert.match(pack, /"paper\/index\.js"/);
  assert.match(pack, /"types\/paper\/index\.d\.ts"/);
  assert.match(pack, /paper-tex/);
  assert.match(pack, /spatial-paper\.js/);
});
