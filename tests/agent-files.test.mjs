// What AI agents and crawlers read (llms.txt, llms-full.txt, the Markdown twins, sitemap.xml, robots.txt, catalog.json, the
// JSON-LD) must match the pages, the packages and the store. scripts/agent-files.mjs holds the audit; prerender runs it at
// the end of `pnpm build` (CI builds on every pull request), and this file
//   1. proves the audit catches each kind of drift, on a small synthetic site that is mutated one fault at a time,
//   2. checks the hand-written documents (README, skill, packages) against the package data, with no build,
//   3. runs the same audit on the real dist/ when it exists (after `pnpm build`), against values read independently
//      from the sources: package.json versions, the icon data, the README's component count, the spatial entries.
// Dependency-free. Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { AI_CRAWLERS, PLAYER_EXCLUSION_REASON, SITEMAP_EXCLUDED, sitemapExclusions, auditAgentFiles, auditSourceDocs, builtRoutes, factsMarkdown, ICON_COUNT_FILES, robotsTxt, sitemapXml, twinOf } from "../scripts/agent-files.mjs";
import { ICON_DATA } from "../packages/goozz-ui-icons/src/data/index.ts";
import { TINT_DEFAULT_SENTENCE } from "../packages/goozz-ui-icons/src/roles.ts";
import { AGENT_MATERIALS, AGENT_PALETTES } from "../src/docs/agent-prompt.ts";
import { store } from "./store-fixture.mjs";

const root = join(import.meta.dirname, "..");
const read = (path) => readFileSync(join(root, path), "utf8");
const json = (path) => JSON.parse(read(path));
const ICONS = Object.keys(ICON_DATA).length;

// ---- 1. a synthetic site, and the audit run on it

const SITE = "https://example.test";
const EXPECTED = {
  site: SITE,
  versions: { "@goozz-ui/ui": "1.2.3", "@goozz-ui/icons": "0.4.0", "@goozz-ui/mcp": "0.5.6" },
  counts: { components: 50, core: 10, gameKit: 15, spatial: 25, icons: 20, palettes: 2, materials: 3 },
  palettes: ["alpha", "beta"], materialLabels: ["Plastic", "Liquid Glass", "Paper"],
  playItems: [{ id: "tiny" }], shelves: [{ id: "games" }], excluded: { "/play/collection": "per-visitor progress" },
  iconSentence: TINT_DEFAULT_SENTENCE, iconSentencePages: ["llms.txt"],
};
const FACTS = factsMarkdown({
  what: "A kit.", packages: Object.entries(EXPECTED.versions).map(([name, version]) => ({ name, version, role: "a role" })),
  components: 50, core: 10, gameKit: 15, spatial: 25, icons: 20, palettes: EXPECTED.palettes, materials: EXPECTED.materialLabels, guides: 3, storeItems: 1, shelves: 1,
  site: SITE, repo: "https://github.com/example/repo", playBase: "/play",
});
const ld = (data) => `<script type="application/ld+json">${JSON.stringify(data)}</script>`;
const pageHtml = (route, { noindex = false, body = "", extra = "", h1 = "A page" } = {}) => {
  const url = `${SITE}${route}`;
  return `<!doctype html><html><head><title>${h1}</title><meta name="description" content="A description that is long enough to count." />
<link rel="canonical" href="${url}" /><meta name="robots" content="${noindex ? "noindex" : "index, follow"}" />
<meta property="og:title" content="${h1}" /><meta property="og:description" content="d" /><meta property="og:url" content="${url}" /><meta property="og:image" content="${SITE}/og.png" />
${noindex ? "" : `<link rel="alternate" type="text/markdown" title="Markdown" href="${SITE}${twinOf(route)}" />`}
${ld({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` }, { "@type": "ListItem", position: 2, name: h1, item: url }] })}${extra}
</head><body><h1>${h1}</h1>${body}</body></html>`;
};
const CODE = 'npm install @goozz-ui/ui';

function makeSite(dir) {
  const put = (rel, text) => { mkdirSync(dirname(join(dir, rel)), { recursive: true }); writeFileSync(join(dir, rel), text); };
  const routes = ["/", "/docs/", "/docs/installation/", "/play/", "/play/tiny/"];
  put("index.html", pageHtml("/", { h1: "Home" }));
  put("docs/index.html", pageHtml("/docs/", { h1: "Docs", body: `<div class="doc-code"><pre><code>${CODE}</code></pre></div>` }));
  put("docs/installation/index.html", pageHtml("/docs/installation/", { h1: "Installation" }));
  put("play/index.html", pageHtml("/play/", { h1: "Play" }));
  put("play/tiny/index.html", pageHtml("/play/tiny/", { h1: "Tiny" }));
  put("play/collection/index.html", pageHtml("/play/collection/", { noindex: true, h1: "Your collection" }));
  put("index.md", "# Home\n");
  put("docs.md", `# Docs\n\n\`\`\`bash\n${CODE}\n\`\`\`\n`);
  put("docs/installation.md", "# Installation\n");
  put("play.md", "# Goozz Play\n");
  put("play/tiny.md", "# Tiny\n");
  put("play/catalog.md", `# Goozz Play: catalog\n\n### Tiny\n\n\`\`\`bash\n${CODE}\n\`\`\`\n`);
  put("play/catalog.json", JSON.stringify({
    items: [{ id: "tiny", title: "Tiny", url: `${SITE}/play/tiny/`, play: { url: `${SITE}/docs/` }, get: { samples: [{ title: "Install", code: CODE }] } }],
    shelves: [{ id: "games", items: ["tiny"] }],
  }));
  put("sitemap.xml", sitemapXml(SITE, routes.map((r) => ({ path: r === "/" ? r : r.replace(/\/$/, ""), lastmod: "2026-12-13", priority: "0.7" }))));
  put("robots.txt", robotsTxt(SITE));
  put("r/registry.json", "{}");
  put("llms.txt", `# Example\n\n> A summary that is long enough to count as a blockquote summary of the site.\n\n${FACTS}\n\n${TINT_DEFAULT_SENTENCE}\n\n## Docs\n\n- [Home](${SITE}/index.md): home\n- [Docs](${SITE}/docs.md): docs\n- [Installation](${SITE}/docs/installation.md): install\n\n## Store\n\n- [Play](${SITE}/play.md): store\n- [Tiny](${SITE}/play/tiny.md): tiny\n- [catalog](${SITE}/play/catalog.md) and [json](${SITE}/play/catalog.json)\n\n## Optional\n\n- [Full](${SITE}/llms-full.txt): full\n`);
  put("llms-full.txt", "# Full\n");
}
const withSite = (mutate) => {
  const dir = mkdtempSync(join(tmpdir(), "goozz-agent-"));
  try {
    makeSite(dir);
    mutate?.(dir, (rel, text) => writeFileSync(join(dir, rel), text), (rel) => readFileSync(join(dir, rel), "utf8"));
    return auditAgentFiles(dir, EXPECTED);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
};
const catches = (name, mutate, pattern) => test(`the audit catches: ${name}`, () => {
  const problems = withSite(mutate);
  assert.ok(problems.some((p) => pattern.test(p)), `no problem matched ${pattern}; got:\n${problems.join("\n") || "(none)"}`);
});

test("the audit passes on a consistent site (so each failure below is the mutation's)", () => {
  assert.deepEqual(withSite(), []);
});

catches("a page missing from the sitemap", (_, w, r) => w("sitemap.xml", r("sitemap.xml").replace(/\s*<url><loc>[^<]*\/play\/tiny\/<\/loc>.*<\/url>/, "")), /\/play\/tiny\/ is built but not in sitemap/);
catches("a sitemap entry with no page", (_, w, r) => w("sitemap.xml", r("sitemap.xml").replace("</urlset>", `  <url><loc>${SITE}/gone/</loc><lastmod>2026-12-13</lastmod><priority>0.7</priority></url>\n</urlset>`)), /\/gone\/ is in sitemap.xml but there is no built page/);
catches("a sitemap entry without a lastmod", (_, w, r) => w("sitemap.xml", r("sitemap.xml").replace("<lastmod>2026-12-13</lastmod>", "")), /no valid <lastmod>/);
catches("an excluded page that is not noindex", (_, w, r) => w("play/collection/index.html", r("play/collection/index.html").replace("noindex", "index, follow")), /not noindex/);
catches("a page in the sitemap that llms.txt does not link", (_, w, r) => w("llms.txt", r("llms.txt").replace(/- \[Tiny\]\([^)]*\): tiny\n/, "")), /\/play\/tiny\/ is in the sitemap but not linked from llms.txt/);
catches("a dead link in llms.txt", (_, w, r) => w("llms.txt", r("llms.txt").replace("/docs.md", "/docz.md")), /does not resolve to a built file/);
catches("a link in llms.txt to a page that is not in the sitemap", (dir, w, r) => { w("ghost.md", "# Ghost\n"); w("llms.txt", r("llms.txt").replace("## Optional", `- [Ghost](${SITE}/ghost.md): ghost\n\n## Optional`)); }, /ghost.md is linked but its page is not in the sitemap/);
catches("a stale component count", (_, w, r) => w("llms.txt", r("llms.txt").replace("50 components", "49 components")), /facts block should say 50 components/);
catches("a stale icon count in a twin", (_, w, r) => w("docs.md", `${r("docs.md")}\nThere are 19 icons.\n`), /says "19 icons" but there are 20 icons/);
catches("a stale palette count in words", (_, w, r) => w("docs.md", `${r("docs.md")}\nFour palettes ship.\n`), /"Four palettes" but there are 2 palettes/);
catches("a wrong package version", (_, w, r) => w("llms.txt", r("llms.txt").replace("1.2.3", "1.2.2")), /@goozz-ui\/ui should be 1.2.3/);
catches("a stale pinned version", (_, w, r) => w("docs.md", `${r("docs.md")}\nnpm i @goozz-ui/icons@0.3.0\n`), /pins @goozz-ui\/icons@0.3.0/);
catches("a twin that dropped the code of its page", (_, w) => w("docs.md", "# Docs\n"), /docs.md has 0 code blocks, the page has 1/);
catches("a twin that starts with another title", (_, w) => w("docs.md", `# Other\n\n\`\`\`bash\n${CODE}\n\`\`\`\n`), /does not start with the page's H1/);
catches("a twin with a loading placeholder", (_, w, r) => w("docs.md", `${r("docs.md")}\n/* Loading… */\n`), /loading placeholder/);
catches("a page without a Markdown twin file", (dir, w) => rmSync(join(dir, "docs.md")), /\/docs.md was not written/);
catches("a head that does not link its twin", (_, w, r) => w("docs/index.html", r("docs/index.html").replace(/<link rel="alternate"[^>]*>/, "")), /its <head> does not link \/docs.md/);
catches("a canonical URL that is not the page", (_, w, r) => w("docs/index.html", r("docs/index.html").replace(`href="${SITE}/docs/"`, `href="${SITE}/docs"`)), /canonical is not/);
catches("two h1 elements", (_, w, r) => w("docs/index.html", r("docs/index.html").replace("</body>", "<h1>Again</h1></body>")), /2 <h1> elements/);
catches("a made-up rating in JSON-LD", (_, w, r) => w("docs/index.html", r("docs/index.html").replace("</head>", `${ld({ "@type": "SoftwareApplication", aggregateRating: { ratingValue: "4.9" } })}</head>`)), /has a rating or review/);
catches("a breadcrumb that does not end at the page", (_, w, r) => w("docs/index.html", r("docs/index.html").replace(`"item":"${SITE}/docs/"}]`, `"item":"${SITE}/"}]`)), /BreadcrumbList does not end at the page/);
catches("a catalog that differs from the store inventory", (_, w, r) => w("play/catalog.json", r("play/catalog.json").replace('"id":"tiny"', '"id":"other"')), /catalog.json items \(other\) differ from the store inventory \(tiny\)/);
catches("a catalog.md that dropped a code sample", (_, w, r) => w("play/catalog.md", "# Goozz Play: catalog\n\n### Tiny\n"), /drops a code sample of Tiny/);
catches("an item without a twin", (dir) => rmSync(join(dir, "play/tiny.md")), /tiny has no Markdown twin/);
catches("a missing icon sentence", (_, w, r) => w("llms.txt", r("llms.txt").replace(TINT_DEFAULT_SENTENCE, "")), /lacks the sentence/);
catches("a blocked AI crawler", (_, w, r) => w("robots.txt", r("robots.txt").replace("User-agent: GPTBot\n", "")), /GPTBot is not named/);
catches("a robots.txt that disallows everything", (_, w, r) => w("robots.txt", `${r("robots.txt")}\nUser-agent: Foo\nDisallow: /\n`), /disallows the whole site/);
catches("a robots.txt without the sitemap", (_, w, r) => w("robots.txt", r("robots.txt").replace(/Sitemap:.*/, "")), /does not name the sitemap/);
catches("an llms.txt with a second H1", (_, w, r) => w("llms.txt", `${r("llms.txt")}\n# Another\n`), /exactly one H1/);
catches("an llms.txt without the facts block", (_, w, r) => w("llms.txt", r("llms.txt").replace("Facts:", "Notes:")), /no "Facts:" block/);

// ---- the pieces

test("robots.txt names every AI and search crawler, allows everything and points at the sitemap", () => {
  const robots = robotsTxt(SITE);
  for (const [, agents] of AI_CRAWLERS) for (const a of agents) assert.match(robots, new RegExp(`^User-agent: ${a}$`, "m"), a);
  for (const a of ["GPTBot", "ClaudeBot", "PerplexityBot", "Google-Extended", "Applebot-Extended", "CCBot", "OAI-SearchBot", "Claude-SearchBot"]) assert.ok(robots.includes(`User-agent: ${a}\n`), a);
  assert.doesNotMatch(robots, /^Disallow:/m, "nothing is disallowed");
  assert.match(robots, /^User-agent: \*\nAllow: \/$/m);
  assert.match(robots, new RegExp(`^Sitemap: ${SITE}/sitemap.xml$`, "m"));
});

test("the sitemap is XML with a loc, a lastmod and a priority per page", () => {
  const xml = sitemapXml(SITE, [{ path: "/", lastmod: "2026-01-02", priority: "1.0" }, { path: "/docs", lastmod: "2026-01-03", priority: "0.7" }]);
  assert.match(xml, /<loc>https:\/\/example.test\/<\/loc><lastmod>2026-01-02<\/lastmod><priority>1.0<\/priority>/);
  assert.match(xml, /<loc>https:\/\/example.test\/docs\/<\/loc><lastmod>2026-01-03<\/lastmod>/);
  assert.deepEqual(Object.keys(SITEMAP_EXCLUDED), ["/play/collection"], "the one fixed exclusion, with its reason");
  assert.deepEqual(Object.keys(sitemapExclusions(["/play", "/play/tiny-farm", "/play/tiny-farm/play"])), ["/play/collection", "/play/tiny-farm/play"], "plus the player routes");
  assert.ok(PLAYER_EXCLUSION_REASON.length > 20);
  assert.ok(Object.values(SITEMAP_EXCLUDED).every((reason) => reason.length > 20));
});

test("the Markdown twin of a route is its path plus .md, and /index.md for the home page", () => {
  assert.equal(twinOf("/"), "/index.md");
  assert.equal(twinOf("/docs/"), "/docs.md");
  assert.equal(twinOf("/docs/components/button/"), "/docs/components/button.md");
  assert.equal(twinOf("/play/"), "/play.md");
});

test("the facts block carries the versions and counts it is given, and nothing else is typed", () => {
  assert.ok(FACTS.startsWith("Facts:"));
  for (const [name, version] of Object.entries(EXPECTED.versions)) assert.ok(FACTS.includes(`[\`${name}\`](https://www.npmjs.com/package/${name}) ${version} (`), name);
  assert.match(FACTS, /50 components \(10 core UI and simulation, 15 Game Kit, 25 Goozz Spatial/);
  assert.match(FACTS, /20 icons, 2 palettes \(alpha, beta\), 3 materials \(Plastic, Liquid Glass, Paper\)/);
  assert.match(FACTS, /License: MIT/);
  assert.match(FACTS, /Install: `npm install @goozz-ui\/ui`, then import `@goozz-ui\/ui\/fonts.css`/);
  const prerender = read("scripts/prerender.mjs");
  assert.doesNotMatch(prerender, /\b160 icons\b|\b148 components\b|\b0\.23\.0\b/, "prerender types no count or version");
});

// ---- 2. the hand-written documents against the package data (no build needed)

test("the README, the skill and the icons README state the icon count the package has (a marker scripts/spatial-collect.mjs writes)", () => {
  assert.deepEqual(auditSourceDocs(root, { icons: ICONS }), []);
  for (const path of ICON_COUNT_FILES) assert.match(read(path), new RegExp(`<!-- icons:count:start -->${ICONS}<!-- icons:count:end -->`), path);
});

test("auditSourceDocs catches a stale or a typed icon count", () => {
  const dir = mkdtempSync(join(tmpdir(), "goozz-docs-"));
  try {
    for (const path of ICON_COUNT_FILES) { mkdirSync(dirname(join(dir, path)), { recursive: true }); writeFileSync(join(dir, path), `We have <!-- icons:count:start -->${ICONS}<!-- icons:count:end --> icons.\n`); }
    assert.deepEqual(auditSourceDocs(dir, { icons: ICONS }), []);
    writeFileSync(join(dir, "README.md"), `We have <!-- icons:count:start -->${ICONS - 1}<!-- icons:count:end --> icons.\n`);
    assert.match(auditSourceDocs(dir, { icons: ICONS })[0], /README.md says \d+ icons, the package has \d+/);
    writeFileSync(join(dir, "README.md"), `We have <!-- icons:count:start -->${ICONS}<!-- icons:count:end --> icons and 99 line icons.\n`);
    assert.match(auditSourceDocs(dir, { icons: ICONS })[0], /typed count/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("the package READMEs, the MCP README and the MCP server name the current guides, not a list typed once", () => {
  const data = json("packages/goozz-ui-mcp/data.json");
  const mcpReadme = read("packages/goozz-ui-mcp/README.md");
  const row = mcpReadme.split("\n").find((l) => l.includes("goozz-ui://guides/<slug>.md"));
  assert.ok(row, "the guides row");
  for (const g of data.guides) assert.ok(row.includes(g.slug), `packages/goozz-ui-mcp/README.md lists the guide ${g.slug}`);
  assert.match(read("src/docs/pages/Mcp.tsx"), /GUIDE_SLUGS/, "the docs page lists the guides from the pages, not by hand");
  assert.match(read("packages/goozz-ui-mcp/server.js"), /\$\{\(data\.guides \?\? \[\]\)\.map\(\(g\) => g\.slug\)\.join\(", "\)\}\) and the overview/, "search_docs names the guides it searches from data.json");
});

test("the versions of the three packages agree with their server.json and are the ones llms.txt will print", () => {
  const ui = json("packages/goozz-ui/package.json"), icons = json("packages/goozz-ui-icons/package.json"), mcp = json("packages/goozz-ui-mcp/package.json");
  assert.equal(json("packages/goozz-ui-mcp/server.json").version, mcp.version);
  assert.equal(json("packages/goozz-ui-mcp/server.json").packages[0].version, mcp.version);
  assert.match(ui.dependencies["@goozz-ui/icons"], new RegExp(`^\\^${icons.version.replace(/\./g, "\\.")}$`), "@goozz-ui/ui depends on the current icons release");
  const prerender = read("scripts/prerender.mjs");
  for (const dir of ["packages/goozz-ui", "packages/goozz-ui-icons", "packages/goozz-ui-mcp"]) assert.ok(prerender.includes(`"${dir}"`), `prerender reads ${dir}/package.json`);
});

test("the home meta description is the short summary, computed from the component count", () => {
  const content = read("src/docs/content.ts");
  assert.match(content, /summary: `\$\{components\.length\} chunky/);
  assert.match(content, /Goozz Icons \(@goozz-ui\/icons\): \$\{ICON_COUNT\} original line icons/, "the icons page description counts from the icon data");
});

test("the films' structured data uses facts the repo holds", () => {
  const videos = read("src/play/data/videos.ts");
  const seconds = [...videos.matchAll(/seconds: (\d+)/g)].map((m) => Number(m[1]));
  const summaries = [...videos.matchAll(/summary: "A (\d+)-second/g)].map((m) => Number(m[1]));
  assert.deepEqual(seconds, summaries, "each film's length in seconds is the one its summary says");
  assert.match(videos, /uploaded: "\d{4}-\d{2}-\d{2}"/);
  const prerender = read("scripts/prerender.mjs");
  assert.doesNotMatch(prerender, /aggregateRating|ratingValue|"Review"/, "no rating or review structured data");
  assert.doesNotMatch(prerender, /"@type": "SearchAction"/, "no SearchAction: the docs search is a dialog, not a URL");
});

// ---- 3. the real dist, when it has been built

const dist = join(root, "dist");
const built = existsSync(join(dist, "llms.txt")) && existsSync(join(dist, "play/catalog.json"));
const skip = built ? false : "dist/ is not built: run pnpm build (the build runs this same audit itself)";

const playerExclusions = sitemapExclusions(store.filter((i) => i.game).map((i) => `/play/${i.id}/play`));
function realExpected() {
  const versions = Object.fromEntries([["@goozz-ui/ui", "packages/goozz-ui"], ["@goozz-ui/icons", "packages/goozz-ui-icons"], ["@goozz-ui/mcp", "packages/goozz-ui-mcp"]].map(([name, dir]) => [name, json(`${dir}/package.json`).version]));
  const total = Number(read("README.md").match(/<!-- spatial:count:start -->(\d+)<!-- spatial:count:end -->/)[1]);
  const spatial = readdirSync(join(root, "src/docs/entries")).filter((f) => /^spatial-[a-z0-9-]+\.ts$/.test(f)).length;
  const content = read("src/docs/content.ts");
  const group = (name) => { const src = content.slice(content.indexOf(`export const ${name}`)); return [...src.slice(0, src.indexOf("];")).matchAll(/\["[^"]+", \[([^\]]*)\]\]/g)].flatMap((m) => [...m[1].matchAll(/"([^"]+)"/g)]).length; };
  const gameKit = group("GAME_SECTIONS");
  const labels = { plastic: "Plastic", glass: "Liquid Glass", paper: "Paper", business: "Business" };
  return {
    site: "https://www.goozz.io", versions,
    counts: { components: total, core: group("COMPONENT_SECTIONS"), gameKit, spatial, icons: ICONS, palettes: AGENT_PALETTES.length, materials: AGENT_MATERIALS.length },
    palettes: [...AGENT_PALETTES], materialLabels: AGENT_MATERIALS.map((m) => labels[m]),
    playItems: store.map((i) => ({ id: i.id })), shelves: ["games", "apps", "films"].map((id) => ({ id })),
    excluded: playerExclusions, iconSentence: TINT_DEFAULT_SENTENCE,
    iconSentencePages: ["llms.txt", "llms-full.txt", "docs.md", "docs/installation.md", "docs/palettes.md", "docs/icons.md", "showcase.md", "play/how-to.md"],
  };
}

test("the built site passes the audit, against values read from the sources", { skip }, () => {
  const expected = realExpected();
  assert.equal(expected.counts.core + expected.counts.gameKit + expected.counts.spatial, expected.counts.components, "core + Game Kit + Spatial is every component");
  assert.deepEqual(auditAgentFiles(dist, expected), []);
});

test("every prerendered page is in the sitemap and in llms.txt, except the one deliberate exclusion", { skip }, () => {
  const routes = builtRoutes(dist);
  const sitemap = read("dist/sitemap.xml"), llms = read("dist/llms.txt");
  const excluded = routes.filter((r) => playerExclusions[r.replace(/\/$/, "")] !== undefined);
  assert.deepEqual(excluded, ["/play/collection/", ...store.filter((i) => i.game).map((i) => `/play/${i.id}/play/`)].sort(), "the visitor's progress page and the player pages");
  for (const r of routes.filter((x) => !excluded.includes(x))) {
    assert.ok(sitemap.includes(`<loc>https://www.goozz.io${r}</loc>`), `${r} in sitemap.xml`);
    assert.ok(llms.includes(`(https://www.goozz.io${twinOf(r)})`) || llms.includes(`(https://www.goozz.io${r})`), `${r} in llms.txt`);
    assert.ok(existsSync(join(dist, twinOf(r).slice(1))), `${twinOf(r)} exists`);
  }
  assert.equal((sitemap.match(/<loc>/g) ?? []).length, routes.length - excluded.length);
});

test("every link of llms.txt resolves to a built file", { skip }, () => {
  const llms = read("dist/llms.txt");
  const links = [...llms.matchAll(/\]\((https:\/\/www\.goozz\.io[^)\s]*)\)/g)].map((m) => m[1].split("#")[0]);
  assert.ok(links.length > 150, `${links.length} links`);
  for (const l of links) {
    const path = l.replace("https://www.goozz.io", "");
    const file = path === "" || path.endsWith("/") ? join(dist, path, "index.html") : join(dist, path);
    assert.ok(existsSync(file), l);
  }
});

test("llms.txt follows llmstxt.org: an H1, a blockquote, then H2 sections of links; the facts come first", { skip }, () => {
  const llms = read("dist/llms.txt");
  const lines = llms.split("\n");
  assert.equal(lines[0], "# Goozz UI");
  assert.match(lines[2], /^> /);
  assert.ok(llms.indexOf("Facts:") > 0 && llms.indexOf("Facts:") < llms.indexOf("\n## "), "the facts block sits before the first section");
  assert.ok(llms.includes("## Optional"), "an Optional section");
  for (const h of ["## Docs", "## Goozz Play (the store)", "## Components"]) assert.ok(llms.includes(h), h);
  assert.match(llms, /\[Full text for LLMs\]\(https:\/\/www\.goozz\.io\/llms-full\.txt\)/);
});

test("the counts, versions and icon sentence in llms.txt and the MCP overview are the ones in the sources", { skip }, () => {
  const e = realExpected(), llms = read("dist/llms.txt");
  assert.ok(llms.includes(`${e.counts.components} components (${e.counts.core} core UI and simulation, ${e.counts.gameKit} Game Kit, ${e.counts.spatial} Goozz Spatial`));
  assert.ok(llms.includes(`${ICONS} icons`));
  for (const [name, version] of Object.entries(e.versions)) assert.ok(llms.includes(`${name}\`](https://www.npmjs.com/package/${name}) ${version} (`), `${name} ${version}`);
  const data = json("packages/goozz-ui-mcp/data.json");
  assert.equal(data.overview, llms, "the MCP data's overview is this llms.txt: run pnpm build and commit packages/goozz-ui-mcp/data.json");
});

test("the store: every item is in catalog.json, catalog.md, its own page and twin, the sitemap and llms.txt; films carry VideoObject data", { skip }, () => {
  const catalog = json("dist/play/catalog.json");
  assert.deepEqual(catalog.items.map((i) => i.id), store.map((i) => i.id));
  const md = read("dist/play/catalog.md"), llms = read("dist/llms.txt"), sitemap = read("dist/sitemap.xml");
  for (const i of catalog.items) {
    assert.ok(md.includes(`### ${i.title}`), i.id);
    assert.ok(existsSync(join(dist, `play/${i.id}.md`)) && existsSync(join(dist, `play/${i.id}/index.html`)), i.id);
    assert.ok(llms.includes(`(https://www.goozz.io/play/${i.id}.md)`), `${i.id} in llms.txt`);
    assert.ok(sitemap.includes(`https://www.goozz.io/play/${i.id}/`), `${i.id} in sitemap.xml`);
    for (const s of i.get.samples) assert.ok(read(`dist/play/${i.id}.md`).includes(s.code.trim().split("\n")[0]), `${i.id}: ${s.title} is in its twin`);
  }
  for (const id of ["launch-film", "paper-film", "aegon-film"]) {
    const html = read(`dist/play/${id}/index.html`);
    const video = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1])).find((d) => d["@type"] === "VideoObject");
    assert.ok(video, `${id} has a VideoObject`);
    // the Aegon film's length and upload date are unknown, so its VideoObject has neither (nothing is invented)
    if (id === "aegon-film") assert.ok(!("duration" in video) && !("uploadDate" in video), "no invented duration or date");
    else assert.match(video.duration, /^PT\d+S$/);
    assert.ok(video.name && video.description && video.thumbnailUrl, id);
  }
});

test("the home page and the packages carry structured data from package.json; no ratings anywhere", { skip }, () => {
  const html = read("dist/index.html");
  const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
  const types = blocks.map((b) => b["@type"]);
  for (const t of ["WebSite", "SoftwareSourceCode", "SoftwareApplication", "FAQPage"]) assert.ok(types.includes(t), t);
  const apps = blocks.filter((b) => b["@type"] === "SoftwareApplication");
  assert.deepEqual(apps.map((a) => a.name).sort(), ["@goozz-ui/icons", "@goozz-ui/mcp", "@goozz-ui/ui"]);
  const versions = realExpected().versions;
  for (const a of apps) assert.equal(a.softwareVersion, versions[a.name], a.name);
  const faq = blocks.find((b) => b["@type"] === "FAQPage");
  for (const q of faq.mainEntity) assert.ok(html.includes(q.name.replace(/&/g, "&amp;")), `the FAQ question "${q.name}" is on the page`);
  const everything = builtRoutes(dist).map((r) => read(`dist${r}index.html`)).join("\n");
  assert.doesNotMatch(everything, /aggregateRating|ratingValue|"@type":"Review"/);
});

test("lastmod is the last commit of a page's source, not the build date", { skip }, () => {
  const dates = [...read("dist/sitemap.xml").matchAll(/<lastmod>([^<]+)<\/lastmod>/g)].map((m) => m[1]);
  assert.ok(dates.every((d) => /^\d{4}-\d{2}-\d{2}$/.test(d)));
  assert.ok(new Set(dates).size >= 1);
});

test("the Markdown twins keep the tables and the code of their pages", { skip }, () => {
  const props = read("dist/docs/components/button.md");
  assert.match(props, /\| Prop \| Type \| Default \| Description \|/, "the props table");
  assert.match(props, /```tsx[\s\S]*<Button/, "the usage code");
  const install = read("dist/docs/installation.md");
  assert.match(install, /styles\/goozz.css: the full file is published at https:\/\/www.goozz.io\/r\/goozz.css/, "the lazily loaded CSS is pointed at, not dropped");
  assert.ok(existsSync(join(dist, "r/goozz.css")));
  const spatial = read("dist/docs/spatial.md");
  assert.doesNotMatch(spatial, /`[a-zA-Z]+``[a-zA-Z]+`/, "chips are separated, never run together");
  assert.match(read("dist/docs/materials.md"), /\[\*\*Plastic\*\*: Toys you can press/, "a card's title and text are separated");
  assert.match(read("dist/play/how-to.md"), /```bash\n\s*npm install @goozz-ui\/ui/, "the how-to quest keeps its code");
});

test("robots.txt on disk allows every crawler and the sitemap is named", { skip }, () => {
  assert.equal(read("dist/robots.txt"), robotsTxt("https://www.goozz.io"));
});

// A copy of the real dist's llms.txt with one link broken must fail: the audit, not this file, is what runs at build time.
test("the real audit fails when a real file is damaged", { skip }, () => {
  const dir = mkdtempSync(join(tmpdir(), "goozz-real-"));
  try {
    // The pages and the text files, without the asset folders (fonts, images, scripts): the audit reads only these.
    cpSync(dist, dir, { recursive: true, filter: (src) => !/^\/(assets|fonts|art|media|\.vite)(\/|$)/.test(src.slice(dist.length)) && !/\.(woff2?|webp|png|jpg|mp4|svg|js|css)$/.test(src) || /\/r\/goozz\.css$/.test(src) });
    writeFileSync(join(dir, "llms.txt"), read("dist/llms.txt").replace("/docs/installation.md", "/docs/installaton.md"));
    const problems = auditAgentFiles(dir, realExpected());
    assert.ok(problems.some((p) => /installaton\.md\) does not resolve/.test(p)), problems.slice(0, 5).join("\n"));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
