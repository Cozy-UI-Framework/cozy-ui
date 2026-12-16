// The typeface: Goozz Sans by default (Plastic, Liquid Glass), Goozz Paper under the Paper material, and data-font to pick
// one over the material, as a kit feature (tokens.css) and as the docs header's font menu. Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DEFAULT_FONT, FONT_ATTRS, FONT_CHOICES, fontAttrFor, isFontChoice, resolveFont } from "../src/docs/site/font-choice.ts";

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const tokens = JSON.parse(read("src/tokens/tokens.json"));
const css = read("src/styles/tokens.css");
const block = (selector) => {
  const i = css.indexOf(`${selector} {`);
  assert.ok(i >= 0, `tokens.css has ${selector}`);
  return css.slice(i, css.indexOf("}", i));
};

test("the family tokens: Goozz Sans Text by default, Goozz Sans Display for headings, Goozz Paper for Paper", () => {
  const f = tokens.base.font;
  assert.match(f.family.value, /^"Goozz Sans Text", /);
  assert.match(f["family-display"].value, /^"Goozz Sans Display", "Goozz Sans Text", /);
  assert.match(f["family-paper"].value, /^"Goozz Paper", /);
  for (const v of [f.family.value, f["family-display"].value, f["family-paper"].value]) assert.doesNotMatch(v, /SF |San Francisco|Apple|BlinkMac/);
  const root = block(":root").split("\n").filter((l) => l.includes("--gz-font-family"));
  assert.equal(root.length, 3);
});

test("the Paper material sets the Paper face; plastic or glass inside it set Goozz Sans again", () => {
  const paper = block('[data-material="paper"]');
  assert.match(paper, /--gz-font-family: var\(--gz-font-family-paper\);/);
  assert.match(paper, /--gz-font-family-display: var\(--gz-font-family-paper\);/);
  const back = block(':where([data-material="paper"] :is([data-material="plastic"], [data-material="glass"], [data-material="business"]))');
  assert.ok(back.includes(`--gz-font-family: ${tokens.base.font.family.value};`));
  assert.ok(back.includes(`--gz-font-family-display: ${tokens.base.font["family-display"].value};`));
});

test("data-font wins over the material, on <html> or a section, the nearest one first", () => {
  const sans = block('[data-font="sans"], [data-font="sans"] [data-material]:not([data-font])');
  assert.ok(sans.includes(`--gz-font-family: ${tokens.base.font.family.value};`));
  const paper = block('[data-font="paper"], [data-font="paper"] [data-material]:not([data-font])');
  assert.match(paper, /--gz-font-family: var\(--gz-font-family-paper\);/);
  assert.match(block('[data-font="sans"] [data-font="paper"], [data-font="sans"] [data-font="paper"] [data-material]:not([data-font])'), /var\(--gz-font-family-paper\)/);
  assert.ok(block('[data-font="paper"] [data-font="sans"], [data-font="paper"] [data-font="sans"] [data-material]:not([data-font])').includes(tokens.base.font.family.value));
  // one attribute each: the material rule comes after :root (so it wins on <html>) and before data-font (which wins over it)
  const at = (s) => css.indexOf(`\n${s} {`);
  assert.ok(at(":root") < at('[data-material="paper"]') && at('[data-material="paper"]') < at('[data-font="sans"], [data-font="sans"] [data-material]:not([data-font])'));
  assert.match(css, /@layer base \{\n  :where\(\[data-material\], \[data-font\]\) \{ font-family: var\(--gz-font-family\); \}/, "an element that changes the face sets font-family again");
  assert.ok(read("public/r/goozz.css").startsWith(css), "goozz.css carries the same rules");
});

test("fonts.css registers Goozz Sans Text, Goozz Sans Display and Goozz Paper, 100 to 900, swap", () => {
  const fonts = read("src/styles/fonts.css");
  for (const [family, file] of [["Goozz Sans Text", "GoozzSansText"], ["Goozz Sans Display", "GoozzSansDisplay"], ["Goozz Paper", "GoozzPaper"]]) {
    const all = fonts.split("\n").filter((l) => l.includes(`font-family: "${family}";`));
    assert.equal(all.length, 18, `${family}: 9 upright and 9 italic faces`);
    for (const [style, tag] of [["normal", ""], ["italic", "Italic"]]) {
      const faces = all.filter((l) => l.includes(`font-style: ${style};`));
      assert.equal(faces.length, 9, `${family} ${style}`);
      assert.deepEqual(faces.map((l) => Number(l.match(/font-weight: (\d+)/)[1])), [100, 200, 300, 400, 500, 600, 700, 800, 900]);
      for (const l of faces) { assert.match(l, new RegExp(`\\.\\./fonts/${file}-\\w+\\.woff2`)); assert.match(l, /font-display: swap;/); if (tag) assert.match(l, /Italic\.woff2/); else assert.doesNotMatch(l, /Italic/); }
    }
  }
  const pack = read("scripts/pack-assets.mjs");
  assert.match(pack, /"OFL-GoozzSans\.txt"/, "the package ships the Goozz Sans licence");
  assert.match(pack, /\["Goozz Sans Text", "GoozzSansText"\], \["Goozz Sans Display", "GoozzSansDisplay"\], \["Goozz Paper", "GoozzPaper"\]/);
});

test("large headings use the display family", () => {
  const kit = read("src/styles/components.css");
  for (const sel of [".gz-dialog__title", ".gz-reward__title", ".gz-gamemenu__title"]) assert.match(kit, new RegExp(`\\${sel} \\{[^}]*font-family: var\\(--gz-font-family-display\\)`), sel);
  const docs = read("src/styles/docs.css");
  for (const sel of [".doc-h1", ".doc-h2", ".home-title", ".home-h2"]) assert.match(docs, new RegExp(`\\${sel} \\{[^}]*font-family: var\\(--gz-font-family-display\\)`), sel);
});

test("font choices: auto (no attribute), Goozz Sans, Goozz Paper", () => {
  assert.deepEqual(FONT_CHOICES.map((f) => f.id), ["auto", "sans", "paper"]);
  assert.equal(DEFAULT_FONT, "auto");
  assert.deepEqual(FONT_ATTRS, ["sans", "paper"]);
  assert.equal(fontAttrFor("auto"), null);
  assert.equal(fontAttrFor("sans"), "sans");
  assert.equal(fontAttrFor("paper"), "paper");
  assert.equal(fontAttrFor("comic"), null);
  for (const v of [null, undefined, "", "comic"]) { assert.equal(isFontChoice(v), false); assert.equal(resolveFont(v).id, "auto"); }
});

test("the header's font menu: the gz-font store, radio semantics, lazy like the material menu", () => {
  const store = read("src/docs/site/palette.ts");
  assert.match(store, /const FKEY = "gz-font"/);
  assert.match(store, /if \(!isFontChoice\(id\)/);
  assert.match(store, /removeAttribute\("data-font"\)/);
  assert.match(read("index.html"), /gz-font/);
  const menu = read("src/docs/site/FontMenu.tsx");
  assert.match(menu, /FONT_CHOICES\.map/);
  assert.match(menu, /DropdownMenuRadioItem/);
  assert.match(menu, /modal=\{false\}/);
  assert.match(menu, /className="site-mat-menu"/, "the material menu's board");
  const button = read("src/docs/site/FontButton.tsx");
  assert.match(button, /aria-label=\{`Font: \$\{current\.name\}`\}/);
  const header = read("src/docs/site/Header.tsx");
  assert.match(header, /lazy\(\(\) => import\("\.\/FontMenu"\)\)/);
  assert.match(header, /<FontMenu font=\{font\} setFont=\{setFont\} \/>/);
});
