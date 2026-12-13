// The header material menu and the shared material store. Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { canSetMaterial, DEFAULT_MATERIAL, materialAttrFor, MATERIALS, resolveMaterial } from "../src/docs/pages/home/materials-data.ts";

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const byId = (id) => MATERIALS.find((m) => m.id === id);

test("materials map to the data-material attribute: plastic removes it, others use their attr", () => {
  assert.equal(materialAttrFor(byId("plastic")), null);
  assert.equal(materialAttrFor(byId("glass")), "glass");
  assert.equal(materialAttrFor({ ...byId("paper"), status: "ready" }), "paper");
});

test("not-ready and unknown materials cannot be set and fall back to plastic", () => {
  assert.equal(canSetMaterial("glass"), true);
  assert.equal(canSetMaterial("plastic"), true);
  assert.equal(canSetMaterial("paper"), byId("paper").status === "ready");
  assert.equal(canSetMaterial("nope"), false);
  for (const stored of [null, undefined, "", "nope"]) assert.equal(resolveMaterial(stored).id, DEFAULT_MATERIAL);
  const soon = MATERIALS.map((m) => (m.id === "paper" ? { ...m, status: "soon" } : m));
  assert.equal(resolveMaterial("paper", soon).id, DEFAULT_MATERIAL);
  assert.equal(canSetMaterial("paper", soon), false);
  const ready = soon.map((m) => (m.id === "paper" ? { ...m, status: "ready" } : m));
  assert.equal(resolveMaterial("paper", ready).id, "paper");
  assert.equal(canSetMaterial("paper", ready), true);
});

test("the store keeps the gz-material key, guards with canSetMaterial and never animates the switch", () => {
  const src = read("src/docs/site/palette.ts");
  assert.match(src, /const MKEY = "gz-material"/);
  assert.match(src, /if \(!canSetMaterial\(id\)/);
  assert.match(src, /removeAttribute\("data-material"\)/);
  assert.doesNotMatch(src, /startViewTransition/);
  assert.match(read("index.html"), /gz-material/);
});

test("the header menu reads MATERIALS, disables soon items and uses radio semantics", () => {
  const menu = read("src/docs/site/MaterialMenu.tsx");
  assert.match(menu, /MATERIALS\.map/);
  assert.match(menu, /m\.status === "soon"/);
  assert.match(menu, /DropdownMenuRadioItem/);
  assert.doesNotMatch(menu, /"paper"|"glass"/);
  const header = read("src/docs/site/Header.tsx");
  assert.match(header, /lazy\(\(\) => import\("\.\/MaterialMenu"\)\)/);
  assert.doesNotMatch(header, /setMaterial\(glass/);
});

test("the home switch shares the global store", () => {
  const src = read("src/docs/pages/home/MaterialsSection.tsx");
  assert.match(src, /useMaterial\(\)/);
  assert.doesNotMatch(src, /useState\(DEFAULT_MATERIAL\)/);
});

test("the menu has no custom motion: it reuses the kit's menu animation", () => {
  const css = read("src/styles/docs.css");
  const tail = css.slice(css.indexOf(".site-mat-menu"), css.indexOf(".site-menu-btn.gz-button"));
  assert.doesNotMatch(tail, /@keyframes|animation|transition/);
  assert.doesNotMatch(read("src/docs/site/MaterialMenu.tsx"), /revealSwitch|style=/);
});
