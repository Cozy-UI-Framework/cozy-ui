// The font kit docs: the family list is the one source, and every file it names exists.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { FONT_FAMILIES, coverageCodePoints, familyCharacterCount, fontFaceCss, fontLicensePath, fontWeightPath, fontZipPath } from "../src/docs/fonts.ts";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const pub = (path) => join(root, "public", path);

test("families have unique slugs and the weights are 100 to 900 in order", () => {
  assert.ok(FONT_FAMILIES.length >= 1);
  assert.equal(new Set(FONT_FAMILIES.map((f) => f.slug)).size, FONT_FAMILIES.length);
  for (const f of FONT_FAMILIES) {
    assert.ok(f.weights.length > 0, f.slug);
    assert.deepEqual(f.weights.map((w) => w.weight), [...f.weights.map((w) => w.weight)].sort((a, b) => a - b), `${f.slug}: weights ascend`);
    assert.ok(f.weights.every((w) => w.weight % 100 === 0 && w.weight >= 100 && w.weight <= 900));
  }
});

test("every file a family names is in public/fonts, and the zip holds them all", () => {
  for (const f of FONT_FAMILIES) {
    for (const w of f.weights) for (const fmt of ["ttf", "woff2"]) assert.ok(existsSync(pub(fontWeightPath(f, w, fmt))), fontWeightPath(f, w, fmt));
    assert.ok(existsSync(pub(fontLicensePath(f))), fontLicensePath(f));
    const zip = readFileSync(pub(fontZipPath(f)));
    for (const w of f.weights) for (const fmt of ["ttf", "woff2"]) assert.ok(zip.includes(Buffer.from(`${f.slug}/${fmt}/${w.file}.${fmt}`)), `${fontZipPath(f)} has ${w.file}.${fmt}`);
    assert.ok(zip.includes(Buffer.from(`${f.slug}/${f.license.file}`)), "the zip has the licence");
    const files = readdirSync(pub(`/fonts/${f.slug}`)).filter((n) => /\.(ttf|woff2)$/.test(n));
    assert.equal(files.length, f.weights.length * 2, `${f.slug}: no file outside the list`);
  }
});

test("the character count is the sum of its blocks, and blocks do not overlap", () => {
  for (const f of FONT_FAMILIES) {
    const all = f.coverage.flatMap(coverageCodePoints);
    assert.equal(new Set(all).size, all.length, `${f.slug}: a code point is in two blocks`);
    assert.equal(familyCharacterCount(f), f.characters);
  }
});

test("Goozz Paper is the font the kit ships: same files, same weights", () => {
  const f = FONT_FAMILIES.find((x) => x.slug === "goozz-paper");
  assert.ok(f);
  assert.equal(f.weights.length, 9);
  assert.equal(f.characters, 496);
  for (const w of f.weights) {
    assert.ok(readFileSync(pub(fontWeightPath(f, w, "woff2"))).equals(readFileSync(join(root, "src/fonts", `${w.file}.woff2`))), `${w.file}.woff2 is the one in src/fonts`);
  }
  assert.ok(readFileSync(pub(fontLicensePath(f))).equals(readFileSync(join(root, "src/fonts/OFL.txt"))));
  assert.match(f.samples.vietnamese, /Ăn quả nhớ kẻ trồng cây/);
});

test("the @font-face snippet names the weight and the file", () => {
  const f = FONT_FAMILIES[0];
  const css = fontFaceCss(f, "https://example.test/fonts/x", [f.weights[3]]);
  assert.match(css, /font-weight: 400;/);
  assert.match(css, /https:\/\/example\.test\/fonts\/x\/GoozzPaper-Regular\.woff2/);
});
