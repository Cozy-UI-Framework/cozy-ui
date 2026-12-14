// The font kit docs: the family list is the one source, and every file it names exists.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { FONT_FAMILIES, coverageCodePoints, familyCharacterCount, familyFaces, familyFiles, faceItalics, fontFaceCss, fontLicensePath, italicOf, fontWeightPath, fontZipPath, pageStack } from "../src/docs/fonts.ts";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const pub = (path) => join(root, "public", path);

test("families have unique slugs and the weights are 100 to 900 in order", () => {
  assert.ok(FONT_FAMILIES.length >= 1);
  assert.equal(new Set(FONT_FAMILIES.map((f) => f.slug)).size, FONT_FAMILIES.length);
  for (const f of FONT_FAMILIES) {
    for (const face of familyFaces(f)) {
      assert.ok(face.weights.length > 0, f.slug);
      assert.deepEqual(face.weights.map((w) => w.weight), [...face.weights.map((w) => w.weight)].sort((a, b) => a - b), `${f.slug} ${face.name}: weights ascend`);
      assert.ok(face.weights.every((w) => w.weight % 100 === 0 && w.weight >= 100 && w.weight <= 900));
    }
    assert.deepEqual(f.weights, familyFaces(f)[0].weights, `${f.slug}: the family's weights are its first optical size's`);
  }
});

test("every file a family names is in public/fonts, and the zip holds them all", () => {
  for (const f of FONT_FAMILIES) {
    for (const w of familyFiles(f)) for (const fmt of ["ttf", "woff2"]) assert.ok(existsSync(pub(fontWeightPath(f, w, fmt))), fontWeightPath(f, w, fmt));
    assert.ok(existsSync(pub(fontLicensePath(f))), fontLicensePath(f));
    const zip = readFileSync(pub(fontZipPath(f)));
    for (const w of familyFiles(f)) for (const fmt of ["ttf", "woff2"]) assert.ok(zip.includes(Buffer.from(`${f.slug}/${fmt}/${w.file}.${fmt}`)), `${fontZipPath(f)} has ${w.file}.${fmt}`);
    assert.ok(zip.includes(Buffer.from(`${f.slug}/${f.license.file}`)), "the zip has the licence");
    const files = readdirSync(pub(`/fonts/${f.slug}`)).filter((n) => /\.(ttf|woff2)$/.test(n));
    assert.equal(files.length, familyFiles(f).length * 2, `${f.slug}: no file outside the list`);
  }
});

test("the character count is the sum of its blocks, and blocks do not overlap", () => {
  for (const f of FONT_FAMILIES) {
    const all = f.coverage.flatMap(coverageCodePoints);
    assert.equal(new Set(all).size, all.length, `${f.slug}: a code point is in two blocks`);
    assert.equal(familyCharacterCount(f), f.characters);
  }
});

test("every weight has a real italic file: names, kit WOFF2 and downloads, none a slanted upright", () => {
  assert.equal(italicOf({ name: "Regular", weight: 400, file: "GoozzPaper-Regular" }).file, "GoozzPaper-Italic");
  assert.equal(italicOf({ name: "Thin", weight: 100, file: "GoozzPaper-Thin" }).file, "GoozzPaper-ThinItalic");
  for (const f of FONT_FAMILIES) {
    assert.equal(f.italic, true, `${f.slug} ships italics`);
    for (const face of familyFaces(f)) {
      const it = faceItalics(f, face);
      assert.equal(it.length, face.weights.length, `${f.slug} ${face.name}: one italic per weight`);
      assert.deepEqual(it.map((w) => w.weight), face.weights.map((w) => w.weight));
      assert.ok(it.every((w) => w.italic === true));
    }
    const css = readFileSync(join(root, "src/styles/fonts.css"), "utf8");
    for (const w of familyFiles(f).filter((x) => x.italic)) {
      assert.ok(existsSync(join(root, "src/fonts", `${w.file}.woff2`)), `src/fonts/${w.file}.woff2`);
      assert.match(css, new RegExp(`${w.file}\\.woff2"\\) format\\("woff2"\\); font-weight: ${w.weight}; font-style: italic;`), `fonts.css has the italic rule for ${w.file}`);
    }
  }
  const paper = FONT_FAMILIES.find((x) => x.slug === "goozz-paper");
  assert.match(fontFaceCss(paper, "https://example.test/f", [italicOf(paper.weights[3])]), /GoozzPaper-Italic\.woff2[\s\S]*font-style: italic;/);
});

test("Goozz Paper is the font the kit ships: same files, same weights", () => {
  const f = FONT_FAMILIES.find((x) => x.slug === "goozz-paper");
  assert.ok(f);
  assert.equal(f.weights.length, 9);
  assert.equal(familyFiles(f).length, 18, "9 uprights and 9 italics");
  assert.equal(f.characters, 496);
  for (const w of familyFiles(f)) {
    assert.ok(readFileSync(pub(fontWeightPath(f, w, "woff2"))).equals(readFileSync(join(root, "src/fonts", `${w.file}.woff2`))), `${w.file}.woff2 is the one in src/fonts`);
  }
  assert.ok(readFileSync(pub(fontLicensePath(f))).equals(readFileSync(join(root, "src/fonts/OFL.txt"))));
  assert.match(f.samples.vietnamese, /Ăn quả nhớ kẻ trồng cây/);
});

test("the @font-face snippet names the weight and the file", () => {
  const f = FONT_FAMILIES.find((x) => x.slug === "goozz-paper");
  const css = fontFaceCss(f, "https://example.test/fonts/x", [f.weights[3]]);
  assert.match(css, /font-family: "Goozz Paper";/);
  assert.match(css, /font-weight: 400;/);
  assert.match(css, /https:\/\/example\.test\/fonts\/x\/GoozzPaper-Regular\.woff2/);
  const sans = FONT_FAMILIES.find((x) => x.slug === "goozz-sans");
  assert.match(fontFaceCss(sans, "https://example.test/f", [sans.weights[3]]), /font-family: "Goozz Sans Text";[\s\S]*GoozzSansText-Regular\.woff2/);
  const display = familyFaces(sans)[1];
  assert.match(fontFaceCss(sans, "https://example.test/f", [display.weights[6]], display.family), /font-family: "Goozz Sans Display";[\s\S]*GoozzSansDisplay-Bold\.woff2/);
});

test("Goozz Sans is listed first: Text and Display, 9 weights each, credited, with the Reserved Font Name Goozz Sans", () => {
  const f = FONT_FAMILIES[0];
  assert.equal(f.slug, "goozz-sans");
  assert.deepEqual(familyFaces(f).map((x) => [x.family, x.weights.length]), [["Goozz Sans Text", 9], ["Goozz Sans Display", 9]]);
  assert.equal(f.license.reservedName, "Goozz Sans");
  assert.equal(f.credit, "Made by Goozz from Inter (The Inter Project Authors), SIL OFL 1.1");
  assert.match(f.summary, /Goozz UI is set in by default/);
  assert.equal(f.characters, 2856);
  const ofl = readFileSync(pub(fontLicensePath(f)), "utf8");
  assert.match(ofl, /Copyright 2016 The Inter Project Authors/);
  assert.match(ofl, /Copyright 2026 Goozz/);
  assert.match(ofl, /with Reserved Font Name "Goozz Sans"/);
  assert.doesNotMatch(ofl, /No Reserved Font Name is declared/);
  assert.ok(readFileSync(pub(fontLicensePath(f))).equals(readFileSync(join(root, "src/fonts/OFL-GoozzSans.txt"))), "the site and the kit ship the same licence");
  for (const name of [f.name, f.summary, f.description, f.kind]) assert.doesNotMatch(name, /\bSF\b|San Francisco|Apple/);
});

test("the kit's Goozz Sans files are cut to Goozz Paper's characters; the page loads the rest from the full files", () => {
  const sans = FONT_FAMILIES.find((x) => x.slug === "goozz-sans");
  for (const w of familyFiles(sans)) assert.ok(existsSync(join(root, "src/fonts", `${w.file}.woff2`)), `src/fonts/${w.file}.woff2`);
  assert.equal(pageStack(sans, familyFaces(sans)[0]), '"Goozz Sans Text", "Goozz Sans Text Full", sans-serif', "the page falls back to the full files");
  const paper = FONT_FAMILIES.find((x) => x.slug === "goozz-paper");
  assert.equal(pageStack(paper, familyFaces(paper)[0]), '"Goozz Paper", sans-serif', "Goozz Paper ships whole");
});

test("a family without a Reserved Font Name says so on its page", () => {
  const page = readFileSync(join(root, "src/docs/pages/FontFamily.tsx"), "utf8");
  assert.match(page, /declares no Reserved Font Name/);
  assert.match(page, /including a subset someone else makes, must use another name/, "a Reserved Font Name is explained with the subset case");
  assert.match(readFileSync(join(root, "src/docs/pages/Fonts.tsx"), "utf8"), /including a subset someone else makes, must use another name/);
  assert.match(page, /family\.credit/);
});
