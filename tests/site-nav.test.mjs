// The site's top navigation, the sidebar's icons, the phone drawer's scroll lock and the code block rhythm.
// Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { FONT_FAMILIES } from "../src/docs/fonts.ts";
import { activeNavId, isNavMenu, SIDEBAR_ICON_FALLBACK, SIDEBAR_ICONS, SITE_NAV, siteArea, siteNavIconNames, siteNavPaths } from "../src/docs/site/site-nav.ts";
import { isScrollLocked, lockScroll, SCROLL_LOCK_ATTR, scrollTopToReveal } from "../src/docs/site/scroll-lock.ts";
import { SPATIAL_SECTION_ORDER } from "../src/docs/entries/spatial/sections.ts";

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const GAME = ["inventory", "quest-log", "game-shell"];

test("every icon the navigation draws is a Goozz Icon the package exports", () => {
  const index = read("packages/goozz-ui-icons/src/react/index.ts");
  for (const name of siteNavIconNames()) assert.match(index, new RegExp(`export \\{ ${name},`), `${name} is exported by @goozz-ui/icons`);
  const map = read("src/docs/site/nav-icons.tsx");
  for (const name of siteNavIconNames()) assert.match(map, new RegExp(`\\b${name}\\b`), `${name} is mapped in nav-icons.tsx`);
  assert.doesNotMatch(map, /tint=\{false\}/, "the tint stays on (the package default)");
});

test("the top navigation keeps every destination of the old bar and puts Fonts in it", () => {
  const paths = siteNavPaths();
  for (const p of ["/docs", "/docs/components/button", "/docs/game-ui", "/docs/spatial", "/made-with-goozz", "/made-with-goozz#how-to", "/playground", "/docs/palettes", "/docs/fonts"]) assert.ok(paths.includes(p), p);
  for (const f of FONT_FAMILIES) assert.ok(paths.includes(`/docs/fonts/${f.slug}`), `font family ${f.slug}`);
  assert.ok(paths.includes("/docs/fonts/goozz-paper"));
  const fonts = SITE_NAV.find((e) => e.id === "fonts");
  assert.ok(fonts && isNavMenu(fonts) && fonts.label === "Fonts");
  // compact: fewer top-level entries than the seven flat links it replaces, each with a short list
  assert.ok(SITE_NAV.length <= 5, `${SITE_NAV.length} top-level entries`);
  for (const e of SITE_NAV) if (isNavMenu(e)) assert.ok(e.items.length >= 2 && e.items.length <= 8, e.id);
  assert.equal(new Set(paths).size, paths.length, "no destination twice");
  for (const e of SITE_NAV) assert.ok(e.icon && e.label, e.id);
});

test("Made with Goozz replaces the Playground item and keeps the Playground, the old routes and the sidebar group", () => {
  const made = SITE_NAV.find((e) => e.id === "made");
  assert.ok(made && isNavMenu(made) && made.label === "Made with Goozz" && made.icon === "Trophy");
  assert.deepEqual(made.items.map((i) => i.to), ["/made-with-goozz", "/made-with-goozz#how-to", "/playground"]);
  assert.ok(!SITE_NAV.some((e) => e.label === "Playground"), "no top-level Playground any more");
  const content = read("src/docs/content.ts");
  assert.match(content, /slug: "made-with-goozz", path: "\/made-with-goozz"/);
  assert.match(content, /slug: "playground", path: "\/playground"/, "the Playground page stays");
  const app = read("src/docs/App.tsx");
  assert.match(app, /case "\/playground": return <Playground \/>/);
  assert.match(app, /case "\/made-with-goozz": return <MadeWithGoozz \/>/);
  assert.equal(SIDEBAR_ICONS["Made with Goozz"], "Trophy");
  assert.match(read("src/docs/site/Sidebar.tsx"), /area === "made" \|\| area === "playground"\) keep\.add\("Made with Goozz"\)/);
  assert.match(read("src/docs/site/CommandMenu.tsx"), /"Made with Goozz", "Playground"/, "both are in search");
});

test("a path lights up the group it belongs to", () => {
  const cases = [
    ["/", "home", undefined], ["/docs", "docs", "docs"], ["/docs/installation", "docs", "docs"], ["/docs/mcp", "docs", "docs"],
    ["/docs/components/button", "components", "components"], ["/docs/components/inventory", "game", "components"],
    ["/docs/game-ui", "game", "components"], ["/docs/unity", "game", "components"], ["/docs/spatial", "spatial", "components"],
    ["/docs/components/spatial-button", "spatial", "components"], ["/docs/palettes", "theming", "theming"], ["/docs/sound", "theming", "theming"],
    ["/docs/fonts", "fonts", "fonts"], ["/docs/fonts/goozz-paper", "fonts", "fonts"], ["/made-with-goozz", "made", "made"], ["/playground", "playground", "made"],
    ["/demos/tiny-farm", "playground", "made"], ["/blocks/village-hud", "playground", "made"],
  ];
  for (const [path, area, id] of cases) {
    assert.equal(siteArea(path, GAME), area, path);
    assert.equal(activeNavId(area), id, path);
  }
});

test("every sidebar group and section label has its own icon", () => {
  const content = read("src/docs/content.ts");
  const navBlock = content.slice(content.indexOf("export const NAV: NavGroup[]"), content.indexOf("export const NEW_COMPONENTS"));
  const titles = new Set([...navBlock.matchAll(/title: "([^"]+)"/g)].map((m) => m[1]));
  for (const block of ["COMPONENT_SECTIONS", "GAME_SECTIONS"]) {
    const src = content.slice(content.indexOf(`export const ${block}`));
    for (const m of src.slice(0, src.indexOf("];")).matchAll(/\["([^"]+)", \[/g)) titles.add(m[1]);
  }
  for (const s of SPATIAL_SECTION_ORDER) titles.add(s);
  assert.ok(titles.size > 20);
  for (const t of titles) assert.ok(SIDEBAR_ICONS[t] && SIDEBAR_ICONS[t] !== SIDEBAR_ICON_FALLBACK, `"${t}" has an icon`);
  const sidebar = read("src/docs/site/Sidebar.tsx");
  assert.match(sidebar, /<h4><NavIcon name=\{sidebarIcon\(g\.title\)\}/);
  assert.match(sidebar, /<h5><NavIcon name=\{sidebarIcon\(s\.title\)\}/);
});

const fakePage = (innerWidth = 390, clientWidth = 390) => {
  const attrs = new Set();
  return {
    win: { innerWidth },
    doc: { documentElement: { clientWidth, style: { overflow: "", paddingRight: "" }, setAttribute: (n) => attrs.add(n), removeAttribute: (n) => attrs.delete(n), attrs } },
  };
};

test("the scroll lock holds the page and gives it back as it was", () => {
  const { doc, win } = fakePage();
  doc.documentElement.style.overflow = "clip";
  const release = lockScroll(doc, win);
  assert.equal(doc.documentElement.style.overflow, "hidden");
  assert.equal(doc.documentElement.style.paddingRight, "", "no scrollbar, no padding");
  assert.ok(doc.documentElement.attrs.has(SCROLL_LOCK_ATTR));
  assert.equal(isScrollLocked(doc), true);
  release();
  release(); // twice is once
  assert.equal(doc.documentElement.style.overflow, "clip");
  assert.equal(isScrollLocked(doc), false);
  assert.ok(!doc.documentElement.attrs.has(SCROLL_LOCK_ATTR));
});

test("locks are counted and the scrollbar's width is kept", () => {
  const { doc, win } = fakePage(1000, 985);
  const a = lockScroll(doc, win);
  const b = lockScroll(doc, win);
  assert.equal(doc.documentElement.style.paddingRight, "15px");
  a();
  assert.equal(doc.documentElement.style.overflow, "hidden", "still held by the second lock");
  b();
  assert.equal(doc.documentElement.style.overflow, "");
  assert.equal(doc.documentElement.style.paddingRight, "");
});

test("the current link is revealed inside the sidebar, centred, and left alone when visible", () => {
  const list = { scrollTop: 0, clientHeight: 400, scrollHeight: 2000 };
  assert.equal(scrollTopToReveal(list, { top: 100, height: 30 }), 0);
  assert.equal(scrollTopToReveal(list, { top: 1000, height: 30 }), 815);
  assert.equal(scrollTopToReveal(list, { top: 1990, height: 30 }), 1600, "clamped to the end");
  assert.equal(scrollTopToReveal({ ...list, scrollTop: 900 }, { top: 100, height: 30 }), 0, "clamped to the start");
});

test("the phone drawer fills the space under the header and scrolls on its own", () => {
  const css = read("src/styles/docs.css");
  const drawer = css.slice(css.indexOf('.doc-side[data-open="true"] {'));
  const rule = drawer.slice(0, drawer.indexOf("}"));
  assert.match(rule, /position: fixed/);
  assert.match(rule, /align-self: stretch/, "the sticky sidebar's align-self: start must not size the fixed drawer");
  assert.match(rule, /overflow-y: auto/);
  assert.match(rule, /overscroll-behavior: contain/);
  assert.match(rule, /inset: calc\(62px \+ env\(safe-area-inset-top/, "it starts under the header, so the close button stays reachable");
  assert.match(css, /@media \(prefers-reduced-motion: reduce\) \{\n  \.doc-side\[data-open="true"\] \{ animation: none; \}/);
  const app = read("src/docs/App.tsx");
  assert.match(app, /const unlock = lockScroll\(document, window\)/);
  assert.match(app, /e\.key !== "Escape"/);
  assert.match(app, /menuButton\.current\?\.focus\(\)/);
  const router = read("src/docs/site/router.tsx");
  assert.match(router, /scrollRestoration = "manual"/);
  assert.match(router, /gzScrollY/);
});

test("the header menus are disclosures of links, with keyboard and Escape", () => {
  const nav = read("src/docs/site/SiteNav.tsx");
  assert.doesNotMatch(nav, /role="menu"/);
  assert.match(nav, /aria-expanded=\{open\}/);
  assert.match(nav, /aria-controls=\{id\}/);
  for (const key of ["ArrowDown", "ArrowUp", "Home", "End", "Escape", "ArrowRight", "ArrowLeft"]) assert.match(nav, new RegExp(`"${key}"`), key);
  assert.match(nav, /trigger\.current\?\.focus\(\)/, "Escape gives focus back to the button");
  assert.match(nav, /"pointerdown"/, "a tap outside closes it");
  assert.match(read("src/docs/site/Header.tsx"), /<SiteNav \/>/);
});

test("code blocks keep the page's block rhythm with their neighbours", () => {
  const css = read("src/styles/docs.css");
  assert.match(css, /\.doc-code \+ \.doc-code, :is\(\.doc-lead, \.doc-table-wrap, \.doc-note\) \+ \.doc-code \{ margin-top: 16px; \}/);
  assert.match(css, /\.doc-main \.doc-code \+ :is\(p, ul, ol, \.doc-note, \.doc-lead\)/);
  // the title row and the code line up on one inner edge
  assert.match(css, /\.doc-code__title \{[^}]*padding: 4px 6px 4px 16px/);
  assert.match(css, /\.doc-code pre \{ margin: 0; padding: 16px;/);
});
