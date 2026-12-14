// What Goozz Icons say to assistive technology inside the kit, held in the sources (the browser pass is
// scripts/a11y-audit.mjs, run by hand against a built site): no icon is made focusable or tabbable, every icon-only
// button has a name, names hold the visible text they sit on (WCAG 2.5.3), and every endless animation of the kit
// stops under prefers-reduced-motion. Dependency-free: the PR workflow runs it without node_modules.
// Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const UI = "../src/components/ui/";
const files = readdirSync(new URL(UI, import.meta.url)).filter((f) => f.endsWith(".tsx"));
const css = read("../src/styles/components.css").replace(/\/\*[\s\S]*?\*\//g, "");

/** The names a file imports from @goozz-ui/icons, as it uses them in JSX (an `X as Y` import is used as Y). */
function iconNames(source) {
  const names = [];
  for (const [, list] of source.matchAll(/import \{([^}]*)\} from "@goozz-ui\/icons"/g)) {
    for (const part of list.split(",").map((p) => p.trim()).filter(Boolean)) {
      if (part.startsWith("type ")) continue;
      const [name, alias] = part.split(/\s+as\s+/);
      if (/^[A-Z]/.test(alias ?? name)) names.push(alias ?? name);
    }
  }
  return names.filter((n) => !["createIcon"].includes(n));
}

/** Every JSX opening tag of `name` in the source, attributes and all. */
const tagsOf = (source, name) => [...source.matchAll(new RegExp(`<${name}\\b([^<>]|=>|\\{[^{}]*\\})*?/?>`, "g"))].map((m) => m[0]);

test("no Goozz Icon in the kit is made focusable or tabbable", () => {
  let seen = 0;
  for (const file of files) {
    const source = read(UI + file);
    for (const name of iconNames(source)) {
      for (const tag of tagsOf(source, name)) {
        seen++;
        assert.ok(!/\btabIndex=/.test(tag), `${file}: <${name}> takes a tabIndex: ${tag}`);
        assert.ok(!/\bfocusable=/.test(tag), `${file}: <${name}> overrides focusable: ${tag}`);
        assert.ok(!/\baria-hidden=\{?["']?false/.test(tag), `${file}: <${name}> is unhidden without a name`);
      }
    }
  }
  assert.ok(seen > 20, `the kit draws its icons through Goozz Icons (${seen} uses found)`);
});

test("every icon-only button of the kit has a name", () => {
  const glyphs = /<(?:[A-Z]\w*Glyph|[A-Z]\w*Icon)\b[^<>]*\/>/;
  for (const file of files) {
    const source = read(UI + file);
    const icons = iconNames(source);
    for (const [button, inner] of [...source.matchAll(/<(?:button|Button)\b((?:[^<>]|=>|\{[^{}]*\})*)>\s*([^]*?)\s*<\/(?:button|Button)>/g)].map((m) => [m[1], m[2]])) {
      const onlyIcon = new RegExp(`^(?:<(?:${icons.join("|") || "\\u0000"})\\b[^<>]*/>|${glyphs.source})$`).test(inner.trim());
      if (!onlyIcon) continue;
      assert.ok(/aria-label(?:ledby)?=|\btitle=/.test(button), `${file}: an icon-only button without a name: <button${button}>${inner}`);
    }
  }
});

test("a name holds the visible text it sits on (WCAG 2.5.3, label in name)", () => {
  // The icons gallery: the visible text of a tile is the icon's name, and the tile's name starts with it.
  const gallery = read("../src/docs/pages/Icons.tsx");
  assert.ok(gallery.includes("aria-label={`${icon.name}: copy the import of ${pascal(icon.name)}${also}`}"));
  assert.ok(gallery.includes('role="status" aria-live="polite"'), "the gallery announces what it copied");
  // Shop: a real-money button shows the struck-out old price, then the price; its name says both, in that order.
  const shop = read(UI + "shop.tsx");
  assert.ok(shop.includes("${real?.was != null ? `${L.was} ${real.was}, ` : \"\"}${priceText}"));
  // Visible text split over flex items keeps a word space between them, as a reader of the name hears it.
  assert.ok(read(UI + "dialogue-box.tsx").includes('<span className="gz-dialogue__key" aria-hidden>{i < 9 ? i + 1 : "·"}</span>{" "}'));
  assert.ok(read(UI + "growth-timer.tsx").includes('{variant !== "chip" && <span>{speedUp.label ?? L.speedUp}</span>}{" "}'));
});

/** The selectors of every rule in components.css that runs an animation forever. */
function endlessSelectors() {
  const out = new Set();
  // Rules outside a reduced-motion block: selector { ... infinite ... }
  for (const [, selector, body] of css.matchAll(/([^{}@]+)\{([^{}]*)\}/g)) {
    if (/\binfinite\b/.test(body) && /animation/.test(body) && !/animation:\s*none/.test(body)) {
      for (const s of selector.split(",").map((x) => x.trim()).filter(Boolean)) out.add(s);
    }
  }
  return [...out];
}

/** The selectors that the reduced-motion blocks of components.css stop (animation: none, at any priority). */
function stoppedSelectors() {
  const out = new Set();
  for (const block of css.split("@media (prefers-reduced-motion: reduce)").slice(1)) {
    // The block runs to its closing brace: count braces from its first opening one.
    let depth = 0, end = 0;
    for (let i = block.indexOf("{"); i < block.length; i++) {
      if (block[i] === "{") depth++;
      else if (block[i] === "}") { depth--; if (depth === 0) { end = i; break; } }
    }
    const inner = block.slice(block.indexOf("{") + 1, end);
    for (const [, selector, body] of inner.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
      if (/animation:\s*none/.test(body) || /animation-name:\s*none/.test(body)) for (const s of selector.split(",").map((x) => x.trim())) out.add(s);
    }
  }
  return out;
}

test("every icon animation and every endless marker animation stops under prefers-reduced-motion", () => {
  const stopped = stoppedSelectors();
  // The spinner of Goozz Icons in the kit, and the markers drawn with icons that loop.
  for (const selector of [".gz-icon-spin", ".gz-plot__spark", ".gz-reward__spark", ".gz-dialogue__next", ".gz-reward__bigstar", ".gz-map__player-ring"]) {
    const covered = [...stopped].some((s) => s === selector || s.endsWith(` ${selector}`) || s.split(/\s*,\s*/).includes(selector));
    assert.ok(covered, `${selector} keeps moving under reduced motion`);
  }
  assert.match(css, /@media \(prefers-reduced-motion: reduce\) \{ \.gz-icon-spin \{ animation: none; \} \}/);
});

test("no endless animation of the kit is left running under prefers-reduced-motion", () => {
  const stopped = stoppedSelectors();
  assert.ok(endlessSelectors().length > 20, "the endless animations of the kit are found (the check is not empty)");
  // A selector is stopped when a reduced-motion rule names it, or names a class it carries (the rule that sets the
  // animation may qualify it by state: `.gz-plot__crop--ready` stopped stops `.gz-plot__tile .gz-plot__crop--ready`).
  const classesOf = (selector) => selector.match(/\.[\w-]+/g) ?? [];
  const left = endlessSelectors().filter((selector) => {
    if (stopped.has(selector)) return false;
    const last = selector.split(/\s+|>|\+|~/).filter(Boolean).pop() ?? selector;
    return ![...stopped].some((s) => {
      const tail = s.split(/\s+|>|\+|~/).filter(Boolean).pop() ?? s;
      const need = classesOf(tail);
      return need.length > 0 && need.every((c) => classesOf(last).includes(c)) || s === "*" || /^\*/.test(s) || /(^|\s)\*(\s|$)/.test(s);
    });
  });
  assert.deepEqual(left, [], "these loop forever under reduced motion");
});
