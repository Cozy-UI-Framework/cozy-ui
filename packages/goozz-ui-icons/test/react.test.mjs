// The React components: lucide-react's props and defaults, the a11y rules, and the tint layer's colour order.
// Needs node_modules (react, react-dom); run with pnpm test.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createElement, createRef } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import * as Icons from "../src/react/index.ts";
import { ICONS, pascalName } from "../src/icons/index.ts";

const html = (Component, props = {}) => renderToStaticMarkup(createElement(Component, props));
const root = (markup) => markup.slice(0, markup.indexOf(">") + 1);

test("defaults match lucide-react: 24 px, currentColor, stroke 2, round caps and joins, no fill", () => {
  const svg = root(html(Icons.House));
  for (const attr of ['width="24"', 'height="24"', 'viewBox="0 0 24 24"', 'fill="none"', 'stroke="currentColor"', 'stroke-width="2"', 'stroke-linecap="round"', 'stroke-linejoin="round"']) {
    assert.ok(svg.includes(attr), `${attr} in ${svg}`);
  }
  assert.match(svg, /class="gz-icon gz-icon-house"/);
});

test("size, color, strokeWidth, absoluteStrokeWidth and className", () => {
  const svg = root(html(Icons.Search, { size: 48, color: "#123456", strokeWidth: 3, className: "x-1" }));
  assert.match(svg, /width="48"/);
  assert.match(svg, /height="48"/);
  assert.match(svg, /stroke="#123456"/);
  assert.match(svg, /stroke-width="3"/);
  assert.match(svg, /class="gz-icon gz-icon-search x-1"/);
  // Lucide's rule: strokeWidth * 24 / size, so the line is 2 px on screen at 48 px.
  assert.match(root(html(Icons.Search, { size: 48, absoluteStrokeWidth: true })), /stroke-width="1"/);
  assert.match(root(html(Icons.Search, { size: 12, absoluteStrokeWidth: true })), /stroke-width="4"/);
});

test("unlabelled: aria-hidden and focusable=false, no role, no title", () => {
  const markup = html(Icons.Bell);
  assert.match(root(markup), /aria-hidden="true"/);
  assert.match(root(markup), /focusable="false"/);
  assert.doesNotMatch(markup, /role=|<title>/);
});

test("labelled by title: role=img with a <title>, not hidden", () => {
  const markup = html(Icons.Bell, { title: "Notifications" });
  assert.match(root(markup), /role="img"/);
  assert.match(root(markup), /focusable="false"/);
  assert.doesNotMatch(root(markup), /aria-hidden/);
  assert.match(markup, /<title>Notifications<\/title>/);
  assert.doesNotMatch(root(markup), / title=/, "the title is an element, not an attribute");
});

test("labelled by aria-label or role: role=img (or the role given) with a <title>", () => {
  const byLabel = html(Icons.Mail, { "aria-label": "Inbox" });
  assert.match(root(byLabel), /role="img"/);
  assert.match(root(byLabel), /aria-label="Inbox"/);
  assert.match(byLabel, /<title>Inbox<\/title>/);
  const byRole = root(html(Icons.Mail, { role: "presentation" }));
  assert.match(byRole, /role="presentation"/);
  assert.doesNotMatch(byRole, /aria-hidden/);
  // aria-hidden itself names nothing: it stays hidden.
  const hidden = root(html(Icons.Mail, { "aria-hidden": "true" }));
  assert.doesNotMatch(hidden, /role=/);
});

test("tint is on by default; tint={false} leaves a plain line icon", () => {
  const on = html(Icons.House);
  assert.match(on, /<g class="gz-icon__tint" stroke="none" style="opacity:var\(--gz-icon-tint, 1\)">/);
  assert.equal((on.match(/<path/g) ?? []).length, 6, "2 tint paths and 4 line paths");
  const off = html(Icons.House, { tint: false });
  assert.doesNotMatch(off, /gz-icon__tint|fill:/);
  assert.equal((off.match(/<path/g) ?? []).length, 4);
  // The tint sits under the line: it comes first.
  assert.ok(on.indexOf("gz-icon__tint") < on.indexOf('<path d="M3.5 11.5'));
});

test("tint colours: the colors prop, then the --gz-icon-* variable, then the natural colour", () => {
  const natural = html(Icons.House);
  assert.match(natural, /fill="#F6C9A8" style="fill:var\(--gz-icon-primary, #F6C9A8\)"/);
  assert.match(natural, /style="fill:var\(--gz-icon-secondary, #F4D98B\)"/);
  const set = html(Icons.House, { colors: { primary: "#F0B48C" } });
  assert.match(set, /style="fill:#F0B48C"/);
  assert.match(set, /style="fill:var\(--gz-icon-secondary, #F4D98B\)"/, "a role left out still reads its variable");
});

test("plain icons render no tint layer at all", () => {
  for (const Component of [Icons.X, Icons.Check, Icons.ChevronDown]) assert.doesNotMatch(html(Component), /gz-icon__tint/);
});

test("forwardRef, display names, the Icon twins and Lucide's aliases", () => {
  for (const icon of ICONS) {
    const name = pascalName(icon.name);
    const Component = Icons[name];
    assert.equal(typeof Component, "object", `${name} is exported`);
    assert.equal(Component.displayName, name);
    assert.equal(Icons[`${name}Icon`], Component, `${name}Icon is the same component (lucide-react's XIcon form)`);
    for (const alias of icon.aliases) assert.equal(Icons[pascalName(alias)], Component, `${pascalName(alias)} resolves to ${name}`);
  }
  assert.equal(Icons.Home, Icons.House);
  // A ref reaches the <svg>: rendered on the server the ref is not attached, but forwardRef must accept it.
  assert.doesNotThrow(() => html(Icons.Heart, { ref: createRef() }));
});

test("extra SVG props and children pass through", () => {
  const markup = html(Icons.Sun, { "data-x": "1", onClick: () => {}, children: createElement("circle", { r: 1 }) });
  assert.match(root(markup), /data-x="1"/);
  assert.match(markup, /<circle r="1"><\/circle><\/svg>$/);
});

test("small sizes: a detail with minSize 20 is left out below 20 px, kept at 20 px and for CSS sizes", () => {
  const star = "M12.00 8.90L12.94 11.01";
  assert.ok(html(Icons.Coin).includes(star), "24 px keeps the coin's star");
  assert.ok(html(Icons.Coin, { size: 20 }).includes(star), "20 px keeps it");
  assert.ok(!html(Icons.Coin, { size: 16 }).includes(star), "16 px drops it");
  assert.ok(!html(Icons.Coin, { size: "16px" }).includes(star), "a px string counts as its number");
  assert.ok(html(Icons.Coin, { size: "1em" }).includes(star), "a CSS size keeps the details");
  // The rim stays at every size, and so does the tint.
  assert.match(html(Icons.Coin, { size: 16 }), /gz-icon__tint/);
  assert.equal(Icons.renderedSize(16), 16);
  assert.equal(Icons.renderedSize(" 18.5px "), 18.5);
  assert.equal(Icons.renderedSize("1.25rem"), Infinity);
  // A detail in the tint layer goes too: the mail's seal.
  const small = html(Icons.Mail, { size: 16 });
  assert.equal((small.match(/<path [^>]*fill=/g) ?? []).length, 1, small);
  assert.equal((html(Icons.Mail).match(/<path [^>]*fill=/g) ?? []).length, 2);
});
