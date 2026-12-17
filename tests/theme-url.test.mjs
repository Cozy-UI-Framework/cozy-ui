// The look of the site in its URL (?palette= ?material= ?motion= ?font=), so a link can be shared. Dependency-free.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { readThemeQuery, themeSearch, themeOnly, themeBootScript, THEME_DEFAULTS } from "../src/docs/site/theme-url.ts";
import { FONT_ATTRS } from "../src/docs/site/font-choice.ts";

const tokens = JSON.parse(readFileSync(new URL("../src/tokens/tokens.json", import.meta.url), "utf8"));
const PALETTES = Object.keys(tokens.palettes);
const valid = { palette: (v) => v === "auto" || PALETTES.includes(v), material: (v) => ["plastic", "glass", "paper", "business"].includes(v), motion: (v) => ["off", "draw", "pencil"].includes(v), font: (v) => ["auto", "sans", "paper"].includes(v) };

test("a link's look is read, unknown values are dropped", () => {
  assert.deepEqual(readThemeQuery("?palette=lantern&material=paper&motion=pencil", valid), { palette: "lantern", material: "paper", motion: "pencil" });
  assert.deepEqual(readThemeQuery("?font=Paper&material=glass", valid), { material: "glass", font: "paper" });
  assert.deepEqual(readThemeQuery("?font=comic", valid), {});
  assert.deepEqual(readThemeQuery("?palette=Lantern", valid), { palette: "lantern" });
  assert.deepEqual(readThemeQuery("?palette=nope&material=wood&motion=fast&q=1", valid), {});
  assert.deepEqual(readThemeQuery("", valid), {});
});

test("the address carries the look, defaults left out, other parameters kept", () => {
  assert.equal(themeSearch("", THEME_DEFAULTS), "");
  assert.equal(themeSearch("", { palette: "lantern", material: "paper", motion: "pencil", font: "auto" }), "?palette=lantern&material=paper&motion=pencil");
  assert.equal(themeSearch("?q=1&palette=river", { palette: "auto", material: "glass", motion: "pencil", font: "auto" }), "?q=1&material=glass", "motion only with paper; auto drops the palette");
  assert.equal(themeSearch("?material=paper&motion=draw", { palette: "auto", material: "paper", motion: "off", font: "auto" }), "?material=paper");
  assert.equal(themeSearch("?font=paper", { palette: "auto", material: "paper", motion: "off", font: "sans" }), "?material=paper&font=sans", "a font choice is in the link; auto is left out");
});

test("an in-site link carries only the look's parameters", () => {
  assert.equal(themeOnly("?q=hi&palette=lotus&material=paper&utm=x"), "?palette=lotus&material=paper");
  assert.equal(themeOnly("?font=paper&q=1"), "?font=paper");
  assert.equal(themeOnly("?q=hi"), "");
});

test("index.html applies the link's look (else the saved one) before the first paint, only for known values", () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  assert.ok(html.includes(`<script>${themeBootScript(PALETTES, ["glass", "paper", "business"], FONT_ATTRS)}</script>`), "index.html's boot script drifted from themeBootScript");
  const run = (search, saved = {}) => {
    const attrs = {};
    const fn = new Function("location", "localStorage", "document", "URLSearchParams", themeBootScript(PALETTES, ["glass", "paper", "business"], FONT_ATTRS));
    fn({ search }, { getItem: (k) => saved[k] ?? null }, { documentElement: { setAttribute: (k, v) => { attrs[k] = v; } } }, URLSearchParams);
    return attrs;
  };
  assert.deepEqual(run("?material=business"), { "data-material": "business" });
  assert.deepEqual(run("?palette=lantern&material=paper"), { "data-palette": "lantern", "data-material": "paper" });
  assert.deepEqual(run("?palette=auto&material=plastic", { "gz-palette": "river", "gz-material": "glass" }), {}, "an explicit default in the link wins over the saved look");
  assert.deepEqual(run("", { "gz-palette": "river", "gz-material": "glass" }), { "data-palette": "river", "data-material": "glass" });
  assert.deepEqual(run("?palette=%22%3E&material=evil"), {}, "unknown values set nothing");
  assert.deepEqual(run("?font=paper"), { "data-font": "paper" });
  assert.deepEqual(run("", { "gz-font": "sans" }), { "data-font": "sans" }, "the saved font");
  assert.deepEqual(run("?font=auto", { "gz-font": "paper" }), {}, "auto in the link wins over the saved font");
  assert.deepEqual(run("?font=%22%3E", { "gz-font": "evil" }), {}, "unknown fonts set nothing");
});

test("the store reads the link, writes changes back, and the router carries the look to the next page", () => {
  const store = readFileSync(new URL("../src/docs/site/palette.ts", import.meta.url), "utf8");
  assert.match(store, /readThemeQuery\(window\.location\.search/);
  assert.equal((store.match(/syncThemeUrl\(\);/g) || []).length, 4, "setPalette, setMaterial, setPaperMotion and setFont write the address");
  assert.match(store, /history\.replaceState/, "no history entry per pick");
  const router = readFileSync(new URL("../src/docs/site/router.tsx", import.meta.url), "utf8");
  assert.match(router, /themeOnly\(window\.location\.search\)/);
  const home = readFileSync(new URL("../src/docs/pages/home/MaterialsSection.tsx", import.meta.url), "utf8");
  assert.match(home, /usePalette\(\)/, "the landing page's palette pick is the site's, so it is in the link");
});
