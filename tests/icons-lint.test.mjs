// Goozz Icons (packages/goozz-ui-icons): the lint passes on every source, catches what it is for, and the generated
// React and data modules are up to date with the sources. Dependency-free, like every test here.
// Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { ICONS, pascalName, resolveIcon } from "../packages/goozz-ui-icons/src/icons/index.ts";
import { lintIcons } from "../packages/goozz-ui-icons/src/lint.ts";
import { iconToSvg } from "../packages/goozz-ui-icons/src/svg.ts";
import { TINT_ROLES } from "../packages/goozz-ui-icons/src/roles.ts";
import { staleFiles } from "../packages/goozz-ui-icons/scripts/generate.mjs";
import { ICON_DATA } from "../packages/goozz-ui-icons/src/data/index.ts";

const ok = { name: "ok", aliases: [], tags: ["t"], category: "world", style: "cozy", line: ["M4 4h16v16H4Z"], tint: [{ role: "soft", natural: "#BFE3EE", d: "M4 4h16v16H4Z" }], provenance: "test" };

test("the lint passes on every icon source", () => {
  assert.ok(ICONS.length >= 12, `${ICONS.length} icons`);
  assert.deepEqual(lintIcons(ICONS), []);
});

test("phase 1 samples: twelve icons, plain and cozy mixed", () => {
  assert.deepEqual(ICONS.map((i) => i.name), ["x", "check", "chevron-down", "search", "house", "heart", "bell", "mail", "sun", "cloud", "coin", "chest"]);
  for (const name of ["x", "check", "chevron-down"]) assert.equal(ICONS.find((i) => i.name === name).style, "plain");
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
    if (icon.tint.length) assert.ok(svg.indexOf("gz-icon__tint") < svg.indexOf(`<path d="${icon.line[0]}"/>`), `${icon.name}: the tint comes first, under the line`);
    else assert.doesNotMatch(svg, /gz-icon__tint/);
  }
  assert.match(iconToSvg(ICONS[0], { title: "Close" }), /role="img"><title>Close<\/title>/);
});

test("the generated React and data modules are up to date with the sources", () => {
  assert.deepEqual(staleFiles(), [], "run: pnpm icons:generate");
  assert.deepEqual(Object.keys(ICON_DATA), ICONS.map((i) => i.name));
  for (const icon of ICONS) {
    const data = ICON_DATA[icon.name];
    assert.deepEqual(data.line, icon.line);
    assert.deepEqual(data.tint, icon.tint.map(({ role, natural, d }) => ({ role, natural, d })));
  }
});
