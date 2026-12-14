// Goozz Icons (packages/goozz-ui-icons): the lint passes on every source, catches what it is for, and the generated
// React and data modules are up to date with the sources. Dependency-free, like every test here.
// Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { ICONS, pascalName, resolveIcon } from "../packages/goozz-ui-icons/src/icons/index.ts";
import { lintIcons } from "../packages/goozz-ui-icons/src/lint.ts";
import { iconToSvg } from "../packages/goozz-ui-icons/src/svg.ts";
import { lineD } from "../packages/goozz-ui-icons/src/types.ts";
import { TINT_ROLES } from "../packages/goozz-ui-icons/src/roles.ts";
import { staleFiles } from "../packages/goozz-ui-icons/scripts/generate.mjs";
import { ICON_DATA } from "../packages/goozz-ui-icons/src/data/index.ts";

const ok = { name: "ok", aliases: [], tags: ["t"], category: "world", style: "cozy", line: ["M4 4h16v16H4Z"], tint: [{ role: "soft", natural: "#BFE3EE", d: "M4 4h16v16H4Z" }], provenance: "test" };

test("the lint passes on every icon source", () => {
  assert.ok(ICONS.length >= 12, `${ICONS.length} icons`);
  assert.deepEqual(lintIcons(ICONS), []);
});

test("the set: about 120 icons or more in nine groups, plain for function and cozy for stories", () => {
  assert.ok(ICONS.length >= 120, `${ICONS.length} icons`);
  const groups = new Set(ICONS.map((i) => i.category));
  assert.deepEqual([...groups], ["actions", "arrows", "status", "files", "people", "commerce", "media", "world", "goozz"]);
  for (const name of ["x", "check", "chevron-down", "chevron-up", "chevron-left", "chevron-right", "plus", "minus", "menu", "arrow-right", "loader-circle"]) assert.equal(resolveIcon(name)?.style, "plain", name);
  for (const name of ["search", "house", "heart", "bell", "mail", "sun", "cloud", "coin", "chest", "map-pin"]) assert.equal(resolveIcon(name)?.style, "cozy", name);
  // Every group of the game kit's extras is there.
  for (const name of ["coin", "chest", "rice", "seed", "heart-half", "skill-node", "inventory-bag", "quest-scroll", "mushroom", "teacup"]) assert.ok(resolveIcon(name), name);
});

test("small sizes: details carry a minSize, and the 16 px rendering leaves them out", () => {
  const details = (name) => resolveIcon(name).line.filter((l) => typeof l !== "string").map(lineD);
  // The coin's star and the sun's face are details; so are the cloud's and the star's faces and the mail's seal.
  for (const name of ["coin", "sun", "cloud", "star", "mail", "bell", "chest", "map-pin"]) assert.ok(details(name).length, `${name} has details`);
  for (const icon of ICONS) {
    const small = iconToSvg(icon, { size: 16 });
    for (const d of icon.line.filter((l) => typeof l !== "string").map(lineD)) assert.ok(!small.includes(`d="${d}"`), `${icon.name}: ${d} at 16 px`);
    const big = iconToSvg(icon, { size: 24 });
    for (const line of icon.line) assert.ok(big.includes(`d="${lineD(line)}"`), `${icon.name} at 24 px`);
  }
  // The map-pin's heart is line only: no tint path draws it.
  const pin = resolveIcon("map-pin");
  assert.equal(pin.tint.length, 1);
  assert.equal(pin.tint[0].role, "accent");
  assert.ok(!pin.tint.some((t) => details("map-pin").includes(t.d)));
});

test("the lint keeps the 24 grid with 1 px clear, stroke included", () => {
  assert.deepEqual(lintIcons([ok]), []);
  // Centreline at 2 and 22 is the limit for stroke 2: 1 px stays clear.
  assert.deepEqual(lintIcons([{ ...ok, line: ["M2 2h20v20H2Z"], tint: [] , style: "plain" }]), []);
  const out = lintIcons([{ ...ok, line: ["M1.5 4h16"], tint: [{ role: "soft", natural: "#BFE3EE", d: "M4 4h16v18.5H4Z" }] }]);
  assert.equal(out.length, 2, out.join("\n"));
  assert.match(out[0], /line reaches 1\.50 on the left/);
  assert.match(out[1], /tint reaches 22\.50 on the bottom/);
  // Arcs count by their curve, not their end points: this half circle dips to y 22.5.
  assert.match(lintIcons([{ ...ok, line: ["M10 20.5a2 2 0 0 0 4 0"] }]).join(), /line reaches 22\.50 on the bottom/);
});

test("the lint checks tint roles, natural colours, and plain icons staying untinted", () => {
  assert.match(lintIcons([{ ...ok, tint: [{ role: "paper", natural: "#FFFAF0", d: "M4 4h4v4Z" }] }]).join(), /tint role "paper" is not one of primary, secondary, accent, soft/);
  assert.match(lintIcons([{ ...ok, tint: [{ role: "soft", natural: "skyblue", d: "M4 4h4v4Z" }] }]).join(), /#rrggbb/);
  assert.match(lintIcons([{ ...ok, style: "plain" }]).join(), /plain icon stays untinted/);
  assert.match(lintIcons([{ ...ok, tint: [] }]).join(), /cozy icon has a tint layer/);
  assert.match(lintIcons([{ ...ok, line: ["L4 4"] }]).join(), /not valid path data/);
  assert.deepEqual([...TINT_ROLES], ["primary", "secondary", "accent", "soft"]);
});

test("names are unique, kebab-case, and aliases resolve without clashing", () => {
  assert.match(lintIcons([ok, { ...ok }]).join(), /name "ok" is already taken/);
  assert.match(lintIcons([ok, { ...ok, name: "other", aliases: ["ok"] }]).join(), /alias "ok" is already taken/);
  assert.match(lintIcons([{ ...ok, name: "Bad_Name" }]).join(), /kebab-case/);
  // trash-2 and trash2 would both export Trash2.
  assert.match(lintIcons([{ ...ok, name: "trash-2" }, { ...ok, name: "trash2" }]).join(), /export name "Trash2" is already taken/);
  for (const icon of ICONS) {
    assert.equal(resolveIcon(icon.name), icon);
    for (const alias of icon.aliases) assert.equal(resolveIcon(alias), icon, `${alias} resolves to ${icon.name}`);
  }
  assert.equal(resolveIcon("home")?.name, "house");
  assert.equal(pascalName("chevron-down"), "ChevronDown");
  assert.equal(pascalName("trash-2"), "Trash2");
});

test("the rendered line layer: round caps and joins, currentColor, no fill, tint under it", () => {
  for (const icon of ICONS) {
    const svg = iconToSvg(icon);
    assert.match(svg, /^<svg [^>]*fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/);
    assert.match(svg, /focusable="false" aria-hidden="true"/);
    // The line paths: everything after the tint group (all of a plain icon's paths).
    const lines = svg.slice(svg.indexOf("</g>") + 1).match(/<path [^>]*>/g) ?? [];
    assert.equal(lines.length, icon.line.length, icon.name);
    for (const p of lines) assert.doesNotMatch(p, /fill|stroke|style/, `${icon.name}: ${p}`);
    if (icon.tint.length) assert.ok(svg.indexOf("gz-icon__tint") < svg.indexOf(`<path d="${lineD(icon.line[0])}"/>`), `${icon.name}: the tint comes first, under the line`);
    else assert.doesNotMatch(svg, /gz-icon__tint/);
  }
  assert.match(iconToSvg(ICONS[0], { title: "Close" }), /role="img"><title>Close<\/title>/);
});

test("the generated React and data modules are up to date with the sources", () => {
  assert.deepEqual(staleFiles(), [], "run: pnpm icons:generate");
  assert.deepEqual(Object.keys(ICON_DATA), ICONS.map((i) => i.name));
  for (const icon of ICONS) {
    const data = ICON_DATA[icon.name];
    assert.deepEqual(data.line, icon.line.map((l) => (typeof l === "string" ? { d: l } : { d: l.d, minSize: l.minSize })));
    assert.deepEqual(data.tint, icon.tint.map(({ role, natural, d, minSize }) => (minSize ? { role, natural, d, minSize } : { role, natural, d })));
  }
});

test("the icon count written in the README, the skill and the icons README is the set's; the docs and llms.txt compute it", async () => {
  const { readFileSync } = await import("node:fs");
  const read = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
  // The three documents carry a marker that scripts/spatial-collect.mjs writes from the icon data (pnpm spatial:check fails when it is stale).
  for (const file of ["../README.md", "../packages/goozz-ui-icons/README.md", "../skills/goozz-ui/SKILL.md"]) {
    const counts = [...read(file).replace(/<!-- icons:count:(?:start|end) -->/g, "").matchAll(/(\d+) (?:original line |cozy line )?icons/g)].map((m) => Number(m[1]));
    assert.ok(counts.length, `${file} says how many icons`);
    for (const n of counts) assert.equal(n, ICONS.length, `${file} says ${n} icons`);
  }
  // The docs and llms.txt never type it: they read ICON_COUNT, the length of the icon data.
  for (const file of ["../src/docs/content.ts", "../scripts/prerender.mjs"]) assert.doesNotMatch(read(file), /\b\d{2,3} (?:original line |cozy line )?icons\b/, `${file} types an icon count`);
  assert.match(read("../src/docs/content.ts"), /\$\{ICON_COUNT\} original line icons/);
  assert.match(read("../scripts/prerender.mjs"), /\$\{ICON_COUNT\} icons/);
});
