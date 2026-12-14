// External links open in a new tab: which hrefs count as leaving the site.
// Run: node --import ./tests/resolve-ts.mjs --test tests/external-links.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { isExternalHref } from "../src/docs/site/external-links.ts";

const here = "https://www.goozz.io/play/";

test("another site's http(s) link is external", () => {
  assert.equal(isExternalHref("https://github.com/goozz-ui/goozz-ui", here), true);
  assert.equal(isExternalHref("http://example.com", here), true);
  assert.equal(isExternalHref("https://www.npmjs.com/package/@goozz-ui/ui", here), true);
});

test("this site's own hosts, relative links, hashes, mailto and tel stay in the tab", () => {
  for (const href of ["/docs", "../how-to", "#quest", "https://www.goozz.io/docs", "https://goozz.io/", "https://play.goozz.io/x", "mailto:hi@example.com", "tel:+100", "javascript:void(0)"]) {
    assert.equal(isExternalHref(href, here), false, href);
  }
});

test("a local preview counts its own host as internal", () => {
  assert.equal(isExternalHref("http://localhost:4173/play/", "http://localhost:4173/"), false);
  assert.equal(isExternalHref("https://www.goozz.io/docs", "http://localhost:4173/"), false);
});

test("the site entry installs it after mounting", () => {
  const main = readFileSync(new URL("../src/main.tsx", import.meta.url), "utf8");
  assert.match(main, /openExternalLinksInNewTab\(\)/);
});
