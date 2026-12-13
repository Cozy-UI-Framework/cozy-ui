// Builds the downloads of the font kit: public/fonts/<slug>.zip with every weight as TTF and WOFF2 and the licence.
// The font files live in public/fonts/<slug>/ (GoozzPaper-<Style>.ttf and .woff2, OFL.txt). Run after adding or
// changing a family: `pnpm fonts:pack`. Uses the `zip` command, no dependency; entries are sorted and stamped
// with a fixed time so the same files give the same zip.
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync, utimesSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const fontsDir = join(root, "public/fonts");
const only = process.argv[2];
const slugs = readdirSync(fontsDir, { withFileTypes: true }).filter((d) => d.isDirectory() && (!only || d.name === only)).map((d) => d.name);
if (slugs.length === 0) throw new Error(`no font family in ${fontsDir}${only ? ` named ${only}` : ""}`);

for (const slug of slugs) {
  const src = join(fontsDir, slug);
  const files = readdirSync(src).sort();
  const ttf = files.filter((f) => f.endsWith(".ttf"));
  const woff2 = files.filter((f) => f.endsWith(".woff2"));
  if (!ttf.length || ttf.length !== woff2.length || !files.includes("OFL.txt")) throw new Error(`${slug}: needs the same number of .ttf and .woff2 files, and OFL.txt`);
  const stage = mkdtempSync(join(tmpdir(), "pack-fonts-"));
  try {
    const top = join(stage, slug);
    mkdirSync(join(top, "ttf"), { recursive: true });
    mkdirSync(join(top, "woff2"), { recursive: true });
    for (const f of ttf) cpSync(join(src, f), join(top, "ttf", f));
    for (const f of woff2) cpSync(join(src, f), join(top, "woff2", f));
    cpSync(join(src, "OFL.txt"), join(top, "OFL.txt"));
    const fixed = new Date("2026-01-01T00:00:00Z");
    const names = ["OFL.txt", ...ttf.map((f) => `ttf/${f}`), ...woff2.map((f) => `woff2/${f}`)];
    for (const n of names) utimesSync(join(top, n), fixed, fixed);
    const out = join(fontsDir, `${slug}.zip`);
    rmSync(out, { force: true });
    execFileSync("zip", ["-X", "-q", out, ...names.map((n) => `${slug}/${n}`)], { cwd: stage });
    if (!existsSync(out)) throw new Error(`${slug}: zip was not written`);
    console.log(`public/fonts/${slug}.zip: ${names.length} files`);
  } finally {
    rmSync(stage, { recursive: true, force: true });
  }
}
