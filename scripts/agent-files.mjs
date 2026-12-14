// Everything an AI agent or a crawler reads that is not a page: robots.txt, sitemap.xml, the facts block of llms.txt,
// and the audit that fails the build (scripts/prerender.mjs) and the tests (tests/agent-files.test.mjs) when one of
// these outputs drifts from the pages, the packages or the store. Plain Node, no dependencies, so the tests load it
// without node_modules.
//
// The rule behind it: a number, a version or a link in an agent-facing file is computed from the same data as the pages
// (components.length, the icon data, package.json, the store's inventory) and then CHECKED here against the files that
// were actually written. Nothing in llms.txt is a hand-typed count.
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

// ---- robots.txt

/** AI and search crawlers named in robots.txt. The repo blocks none of them: the docs and the store are public, MIT licensed
 *  and meant to be read, quoted and installed from. Naming them is documentation (and survives a future `User-agent: *` rule
 *  being tightened), not a change of policy: `User-agent: *` allows everything too. */
export const AI_CRAWLERS = [
  ["OpenAI", ["GPTBot", "OAI-SearchBot", "ChatGPT-User"]],
  ["Anthropic", ["ClaudeBot", "Claude-User", "Claude-SearchBot", "anthropic-ai"]],
  ["Perplexity", ["PerplexityBot", "Perplexity-User"]],
  ["Google", ["Googlebot", "Google-Extended", "GoogleOther"]],
  ["Microsoft", ["Bingbot"]],
  ["Apple", ["Applebot", "Applebot-Extended"]],
  ["Meta", ["meta-externalagent", "FacebookBot"]],
  ["Amazon", ["Amazonbot"]],
  ["DuckDuckGo", ["DuckAssistBot"]],
  ["Mistral", ["MistralAI-User"]],
  ["Cohere", ["cohere-ai"]],
  ["Common Crawl", ["CCBot"]],
];

export const robotsTxt = (siteUrl) => `# Goozz UI is open source (MIT) and its docs are written to be read by people and by AI agents.
# No crawler is blocked. llms.txt is the index for agents; every docs page and every store page has a Markdown twin.
# Pages that must not be indexed say so with <meta name="robots" content="noindex"> (a crawler has to be able to read it).

${AI_CRAWLERS.map(([vendor, agents]) => `# ${vendor}\n${agents.map((a) => `User-agent: ${a}`).join("\n")}\nAllow: /\n`).join("\n")}
User-agent: *
Allow: /

Sitemap: ${siteUrl}/sitemap.xml
`;

// ---- sitemap.xml

/** Routes that are prerendered but deliberately not in the sitemap, with the reason. Each one is also `noindex`. */
export const SITEMAP_EXCLUDED = {
  "/play/collection": "Per-visitor progress kept on the visitor's device: nothing to index, nothing for an agent to read.",
};

/** The in-store player pages (/play/<id>/play): a full-viewport game shell with nothing to read, so prerendered (a direct visit works) but not indexed. */
export const PLAYER_ROUTE = /^\/play\/[a-z0-9-]+\/play$/;
export const PLAYER_EXCLUSION_REASON = "The in-store game player: a full-viewport game shell with a Start button, nothing to read or index. Its item page, which is in the sitemap, describes the game.";
/** SITEMAP_EXCLUDED plus the player route of each of `ids`, for the build and its audit. */
export const sitemapExclusions = (playPaths) => ({ ...SITEMAP_EXCLUDED, ...Object.fromEntries(playPaths.filter((p) => PLAYER_ROUTE.test(p)).map((p) => [p, PLAYER_EXCLUSION_REASON])) });

export const sitemapXml = (siteUrl, entries) => `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.map((e) => `  <url><loc>${siteUrl}${e.path === "/" ? "/" : `${e.path}/`}</loc><lastmod>${e.lastmod}</lastmod><priority>${e.priority}</priority></url>`).join("\n")}
</urlset>
`;

/** The date (YYYY-MM-DD) of the last commit that touched any of `files`, so a page's lastmod says when its source changed and not
 *  when the site was last built. Falls back to `fallback` outside a git checkout. In a shallow clone every file gets the date of
 *  the one commit, which is still true: it is the latest the page can have changed. */
export function lastModified(root, files, fallback) {
  const existing = files.filter((f) => f && existsSync(join(root, f)));
  if (!existing.length) return fallback;
  try {
    const out = execFileSync("git", ["log", "-1", "--format=%cs", "--", ...existing], { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
    return /^\d{4}-\d{2}-\d{2}$/.test(out) ? out : fallback;
  } catch {
    return fallback;
  }
}

// ---- facts

const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/** The "facts" block of llms.txt: what it is, the packages with their current versions, the counts, install, licence and the
 *  links that matter. Every number comes in through `f`, which prerender fills from the data the pages are rendered from. */
export function factsMarkdown(f) {
  const pkg = (p) => `[\`${p.name}\`](https://www.npmjs.com/package/${p.name}) ${p.version}`;
  return `Facts:

- What it is: ${f.what}
- Packages: ${f.packages.map((p) => `${pkg(p)} (${p.role})`).join("; ")}. Current versions, read from each package.json at build time.
- Size: ${plural(f.components, "component")} (${f.core} core UI and simulation, ${f.gameKit} Game Kit, ${f.spatial} Goozz Spatial for 3D / VR / AR), ${plural(f.icons, "icon")}, ${plural(f.palettes.length, "palette")} (${f.palettes.join(", ")}), ${plural(f.materials.length, "material")} (${f.materials.join(", ")}), ${plural(f.guides, "guide page")}, ${plural(f.storeItems, "store item")} on ${plural(f.shelves, "shelf", "shelves")}.
- Requires: React 18 or 19. Tailwind CSS is not required (v4 for the shadcn registry path). Goozz Spatial needs the optional peers \`three\` (r159+), \`@react-three/fiber\` v9 and \`@react-three/xr\` v6.
- Install: \`npm install @goozz-ui/ui\`, then import \`@goozz-ui/ui/fonts.css\` and \`@goozz-ui/ui/styles.css\` once; the shadcn registry and CSS-only paths are in the [installation guide](${f.site}/docs/installation.md).
- License: MIT. The fonts (Goozz Sans, Goozz Paper) are under the SIL Open Font License 1.1.
- Key links: [docs](${f.site}/docs.md), [llms-full.txt](${f.site}/llms-full.txt), [store](${f.site}${f.playBase}.md) (and its [catalog.json](${f.site}${f.playBase}/catalog.json)), [registry](${f.site}/r/registry.json), [source](${f.repo}).`;
}

// ---- audit

/** Top-level folders of dist that hold assets, not pages. */
const IGNORED_DIRS = new Set(["assets", "r", "art", "fonts", "media", ".vite"]);
const walk = (dir, out = []) => {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path, out);
    else out.push(path);
  }
  return out;
};
const read = (path) => readFileSync(path, "utf8");
const NUMBER_WORDS = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10 };
const decode = (s) => s.replace(/&quot;/g, '"').replace(/&#x27;|&apos;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
const strip = (s) => s.replace(/```[\s\S]*?```/g, "").replace(/~~~~[\s\S]*?~~~~/g, "");

/** Every page the build wrote, as a route: "/" or "/docs/palettes/". */
export function builtRoutes(dist) {
  return walk(dist)
    .map((f) => f.slice(dist.length))
    .filter((f) => f.endsWith("/index.html") && !IGNORED_DIRS.has(f.split("/")[1]))
    .map((f) => f.slice(0, -"index.html".length));
}

/** The URL of a route's Markdown twin, relative to the site root. */
export const twinOf = (route) => (route === "/" ? "/index.md" : `${route.replace(/\/$/, "")}.md`);

/** Checks the files in `dist` against each other and against `expected` (what the data says). Returns a list of problems; empty is good.
 *  expected: { site, versions: {name: version}, counts: {components, core, gameKit, spatial, icons, palettes, materials},
 *  palettes, materialLabels, playItems: [{id, title}], shelves: [{id}], excluded: {route: reason}, iconSentence, iconSentencePages: [paths relative to dist] } */
export function auditAgentFiles(dist, expected) {
  const problems = [];
  const bad = (area, message) => problems.push(`${area}: ${message}`);
  const { site } = expected;
  const excluded = expected.excluded ?? {};
  const file = (rel) => join(dist, rel);
  const has = (rel) => existsSync(file(rel));

  // -- sitemap against the built pages
  const routes = builtRoutes(dist);
  const sitemapText = has("sitemap.xml") ? read(file("sitemap.xml")) : "";
  if (!sitemapText) bad("sitemap", "sitemap.xml is missing");
  const entries = [...sitemapText.matchAll(/<url><loc>([^<]+)<\/loc>(?:<lastmod>([^<]*)<\/lastmod>)?/g)].map((m) => ({ loc: m[1], lastmod: m[2] }));
  const locRoutes = entries.map((e) => (e.loc.startsWith(site) ? e.loc.slice(site.length) : e.loc));
  if (new Set(locRoutes).size !== locRoutes.length) bad("sitemap", "a URL is listed twice");
  for (const e of entries) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(e.lastmod ?? "")) bad("sitemap", `${e.loc} has no valid <lastmod>`);
    else if (e.lastmod > new Date(Date.now() + 864e5).toISOString().slice(0, 10)) bad("sitemap", `${e.loc} has a <lastmod> in the future`);
  }
  for (const r of routes) {
    const bare = r === "/" ? r : r.replace(/\/$/, "");
    if (excluded[bare] !== undefined) {
      if (locRoutes.includes(r)) bad("sitemap", `${r} is excluded (${excluded[bare]}) but listed`);
      if (!/<meta name="robots" content="[^"]*noindex/.test(read(file(`${r.slice(1)}index.html`)))) bad("sitemap", `${r} is excluded from the sitemap but is not noindex`);
    } else if (!locRoutes.includes(r)) bad("sitemap", `${r} is built but not in sitemap.xml (list it, or exclude it in SITEMAP_EXCLUDED with a reason)`);
  }
  for (const r of locRoutes) if (!routes.includes(r)) bad("sitemap", `${r} is in sitemap.xml but there is no built page`);
  for (const bare of Object.keys(excluded)) if (!routes.includes(`${bare}/`)) bad("sitemap", `${bare} is in SITEMAP_EXCLUDED but is not a built page (remove the exception)`);

  const indexed = routes.filter((r) => excluded[r === "/" ? r : r.replace(/\/$/, "")] === undefined);

  // -- per-page head, h1, structured data, Markdown twin
  for (const r of indexed) {
    const html = read(file(`${r.slice(1)}index.html`));
    const url = `${site}${r}`;
    const at = (m) => `${r}: ${m}`;
    if (!/<title>[^<]+<\/title>/.test(html)) bad("head", at("no <title>"));
    if (!/<meta name="description" content="[^"]{20,}"/.test(html)) bad("head", at("no meta description"));
    if (!html.includes(`<link rel="canonical" href="${url}"`)) bad("head", at(`canonical is not ${url}`));
    for (const p of ["og:title", "og:description", "og:image"]) if (!html.includes(`property="${p}"`)) bad("head", at(`no ${p}`));
    if (!html.includes(`property="og:url" content="${url}"`)) bad("head", at("og:url is not the canonical URL"));
    const h1 = html.match(/<h1[ >]/g)?.length ?? 0;
    if (h1 !== 1) bad("head", at(`${h1} <h1> elements (want one)`));
    const twin = twinOf(r);
    if (!html.includes(`type="text/markdown" title="Markdown" href="${site}${twin}"`)) bad("twin", at(`its <head> does not link ${twin}`));
    if (!has(twin.slice(1))) bad("twin", at(`${twin} was not written`));
    for (const [i, m] of [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].entries()) {
      let data;
      try { data = JSON.parse(m[1].replace(/\\u003c/g, "<")); } catch { bad("json-ld", at(`block ${i + 1} is not valid JSON`)); continue; }
      const text = JSON.stringify(data);
      if (/"(aggregateRating|review|ratingValue|reviewRating)"/.test(text)) bad("json-ld", at("has a rating or review: none of it is real data"));
      if (data["@type"] === "BreadcrumbList") {
        const items = data.itemListElement ?? [];
        if (!items.length || items.some((it, k) => it.position !== k + 1 || !it.item || !it.name)) bad("json-ld", at("BreadcrumbList items are not numbered with a name and a URL"));
        else if (items.at(-1).item !== url && r !== "/") bad("json-ld", at(`BreadcrumbList does not end at the page (${items.at(-1).item})`));
      }
      if (data["@type"] === "FAQPage") {
        for (const q of data.mainEntity ?? []) if (!html.includes(decode(q.name).slice(0, 40).replace(/&/g, "&amp;")) && !html.includes(q.name.slice(0, 40))) bad("json-ld", at(`FAQ question "${q.name.slice(0, 40)}" is not on the page`));
      }
    }
  }

  // -- llms.txt
  const llms = has("llms.txt") ? read(file("llms.txt")) : "";
  if (!llms) bad("llms", "llms.txt is missing");
  const lines = llms.split("\n");
  if (!/^# [^#\n]/.test(lines[0] ?? "")) bad("llms", "the first line is not a single H1");
  if ((strip(llms).match(/^# /gm) ?? []).length !== 1) bad("llms", "there must be exactly one H1");
  if (!/^> .{40,}/m.test(lines.slice(1, 4).join("\n"))) bad("llms", "the H1 is not followed by a blockquote summary");
  const linkRe = /\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g;
  const links = [...strip(llms).matchAll(linkRe)].map((m) => ({ text: m[1], url: m[2] }));
  const resolvable = (u) => {
    if (!u.startsWith(site)) return true; // an external URL: not ours to resolve
    const [path] = u.slice(site.length).split("#");
    if (!path || path === "/") return has("index.html");
    if (path.endsWith("/")) return has(`${path.slice(1)}index.html`);
    return has(path.slice(1)) && statSync(file(path.slice(1))).isFile();
  };
  for (const l of links) if (!resolvable(l.url)) bad("llms", `the link [${l.text.slice(0, 40)}](${l.url}) does not resolve to a built file`);
  const linked = new Set(links.map((l) => l.url));
  for (const r of indexed) {
    const html = `${site}${r}`, md = `${site}${twinOf(r)}`;
    if (!linked.has(md) && !linked.has(html)) bad("llms", `${r} is in the sitemap but not linked from llms.txt (its twin is ${twinOf(r)})`);
  }
  for (const u of linked) {
    if (!u.startsWith(site) || !u.endsWith(".md") || u.includes("#")) continue;
    if (!indexed.some((r) => `${site}${twinOf(r)}` === u) && !/\/play\/catalog\.md$/.test(u)) bad("llms", `${u} is linked but its page is not in the sitemap`);
  }
  if (!linked.has(`${site}/llms-full.txt`)) bad("llms", "llms-full.txt is not linked");
  if (!linked.has(`${site}/play/catalog.json`) || !linked.has(`${site}/play/catalog.md`)) bad("llms", "the store catalog (catalog.md and catalog.json) is not linked");

  // -- facts: versions and counts, in every agent-facing text
  const factsAt = llms.indexOf("Facts:");
  if (factsAt < 0) bad("llms", 'there is no "Facts:" block');
  const facts = factsAt < 0 ? "" : llms.slice(factsAt, llms.indexOf("\n\n", llms.indexOf("\n\n", factsAt) + 2));
  for (const [name, version] of Object.entries(expected.versions)) {
    if (!facts.includes(`[\`${name}\`](https://www.npmjs.com/package/${name}) ${version} (`)) bad("facts", `${name} should be ${version} in the facts block`);
  }
  const { counts } = expected;
  const factNumbers = { components: counts.components, icons: counts.icons };
  for (const [what, n] of [["components", counts.components], ["icons", counts.icons], ["palettes", counts.palettes], ["materials", counts.materials]]) {
    if (!new RegExp(`\\b${n} ${what.replace(/s$/, "")}s?\\b`).test(facts)) bad("facts", `the facts block should say ${n} ${what}`);
  }
  const written = [file("llms.txt"), file("llms-full.txt"), ...walk(dist).filter((f) => f.endsWith(".md"))].filter((f) => existsSync(f));
  const allowedComponents = new Set([counts.components, counts.core, counts.gameKit, counts.spatial]);
  const rel = (f) => f.slice(dist.length);
  for (const f of written) {
    const text = strip(read(f));
    for (const m of text.matchAll(/\b(\d[\d,]*)\+?\s+((?:[A-Za-z][\w-]*,?\s+){0,3}?)(components?|icons|palettes|materials)\b/g)) {
      const n = Number(m[1].replace(/,/g, "")), what = m[3];
      if (/^(px|ms|s|seconds?|px,)\b/.test(m[2].trim())) continue;
      if (what === "icons" && n !== factNumbers.icons) bad("counts", `${rel(f)} says "${m[0]}" but there are ${counts.icons} icons`);
      if (/^components?$/.test(what) && n > 20 && !allowedComponents.has(n)) bad("counts", `${rel(f)} says "${m[0]}" but there are ${counts.components} (${counts.core} core, ${counts.gameKit} Game Kit, ${counts.spatial} Spatial)`);
      if (what === "palettes" && n !== counts.palettes) bad("counts", `${rel(f)} says "${m[0]}" but there are ${counts.palettes} palettes`);
      if (what === "materials" && n !== counts.materials) bad("counts", `${rel(f)} says "${m[0]}" but there are ${counts.materials} materials`);
    }
    for (const m of text.matchAll(/\b(one|two|three|four|five|six|seven|eight|nine|ten) (?:colou?r )?(palettes|materials)\b/gi)) {
      const n = NUMBER_WORDS[m[1].toLowerCase()];
      if (n !== counts[m[2].toLowerCase()]) bad("counts", `${rel(f)} says "${m[0]}" but there are ${counts[m[2].toLowerCase()]} ${m[2].toLowerCase()}`);
    }
    for (const m of text.matchAll(/(@goozz-ui\/(?:ui|icons|mcp))@(\d+\.\d+\.\d+)/g)) {
      if (expected.versions[m[1]] !== m[2]) bad("versions", `${rel(f)} pins ${m[0]} but the current version is ${expected.versions[m[1]]}`);
    }
  }
  for (const name of expected.palettes) if (!facts.includes(name)) bad("facts", `palette ${name} is missing from the facts block`);
  for (const name of expected.materialLabels) if (!facts.includes(name)) bad("facts", `material ${name} is missing from the facts block`);

  // -- the store: catalog.json, catalog.md, per-item pages
  if (!has("play/catalog.json")) bad("catalog", "play/catalog.json is missing");
  else {
    const catalog = JSON.parse(read(file("play/catalog.json")));
    const ids = catalog.items.map((i) => i.id);
    const want = expected.playItems.map((i) => i.id);
    if (ids.join() !== want.join()) bad("catalog", `catalog.json items (${ids.join(", ")}) differ from the store inventory (${want.join(", ")})`);
    const shelved = catalog.shelves.flatMap((s) => s.items);
    if ([...shelved].sort().join() !== [...ids].sort().join()) bad("catalog", "the shelves do not hold every item exactly once");
    if (catalog.shelves.map((s) => s.id).join() !== expected.shelves.map((s) => s.id).join()) bad("catalog", "the shelves differ from the store's shelves");
    const md = has("play/catalog.md") ? read(file("play/catalog.md")) : "";
    for (const i of catalog.items) {
      if (!md.includes(`### ${i.title}`)) bad("catalog", `catalog.md has no section for ${i.title}`);
      for (const s of i.get.samples) if (!md.includes(s.code.trim().split("\n")[0])) bad("catalog", `catalog.md drops a code sample of ${i.title} (${s.title})`);
      for (const u of [i.url, i.play.url, i.docs?.url].filter(Boolean)) if (!resolvable(u)) bad("catalog", `${i.id}: ${u} does not resolve`);
      if (!has(`play/${i.id}.md`)) bad("catalog", `${i.id} has no Markdown twin`);
      if (!indexed.includes(`/play/${i.id}/`)) bad("catalog", `${i.id} has no indexed store page`);
    }
    if (!facts.includes(`${catalog.items.length} store item`)) bad("facts", `the facts block should say ${catalog.items.length} store items`);
  }

  // -- Markdown twins keep the code of their pages
  for (const r of indexed) {
    if (r === "/" || r.startsWith("/play")) continue;
    const html = read(file(`${r.slice(1)}index.html`));
    const md = has(twinOf(r).slice(1)) ? read(file(twinOf(r).slice(1))) : "";
    const blocks = [...html.matchAll(/<div class="doc-code[^"]*"[\s\S]*?<pre[^>]*>([\s\S]*?)<\/pre>/g)].filter((m) => !/Loading…/.test(m[1]));
    const fences = (md.match(/^(```|~~~~)/gm) ?? []).length / 2;
    if (fences < blocks.length) bad("twin", `${twinOf(r)} has ${fences} code blocks, the page has ${blocks.length}`);
    const h1 = decode((html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1] ?? "").replace(/<[^>]+>/g, "")).replace(/\s+/g, " ").trim();
    if (h1 && !md.startsWith(`# ${h1}`)) bad("twin", `${twinOf(r)} does not start with the page's H1 "${h1}"`);
    if (/Loading…/.test(md)) bad("twin", `${twinOf(r)} contains a loading placeholder`);
  }

  // -- the icon sentence, wherever the icons are described
  for (const rel of expected.iconSentencePages ?? []) {
    if (!has(rel)) bad("icons", `${rel} was not written`);
    else if (!read(file(rel)).includes(expected.iconSentence)) bad("icons", `${rel} describes the icons but lacks the sentence "${expected.iconSentence.slice(0, 40)}…"`);
  }

  // -- robots.txt
  const robots = has("robots.txt") ? read(file("robots.txt")) : "";
  if (!robots.includes(`Sitemap: ${site}/sitemap.xml`)) bad("robots", "robots.txt does not name the sitemap");
  if (/^\s*Disallow:\s*\/\s*$/m.test(robots)) bad("robots", "robots.txt disallows the whole site");
  for (const [, agents] of AI_CRAWLERS) for (const a of agents) if (!robots.includes(`User-agent: ${a}\n`) && !robots.includes(`User-agent: ${a}\r`)) bad("robots", `${a} is not named (the policy is to allow every major AI and search crawler)`);
  return problems;
}

// ---- the docs in the repo that state a number or a version

/** The files in the repo that say how many icons there are: the count is a marker written by scripts/spatial-collect.mjs. */
export const ICON_COUNT_FILES = ["README.md", "skills/goozz-ui/SKILL.md", "packages/goozz-ui-icons/README.md"];

/** Checks the hand-written documents of the repo against the package data. Returns problems. */
export function auditSourceDocs(root, expected) {
  const problems = [];
  for (const path of ICON_COUNT_FILES) {
    const text = read(join(root, path));
    const marked = text.match(/<!-- icons:count:start -->(\d+)<!-- icons:count:end -->/);
    if (!marked) problems.push(`${path}: the icon count marker is missing`);
    else if (Number(marked[1]) !== expected.icons) problems.push(`${path} says ${marked[1]} icons, the package has ${expected.icons}. Run: pnpm spatial:collect`);
    const bare = [...strip(text.replace(/<!-- icons:count:start -->\d+<!-- icons:count:end -->/g, "")).matchAll(/\b(\d{2,3}) (?:[a-z-]+ ){0,2}icons\b/g)].filter((m) => Number(m[1]) !== expected.icons && !/^(px)/.test(m[0]));
    for (const m of bare) problems.push(`${path}: "${m[0]}" is a typed count that differs from ${expected.icons}; use the <!-- icons:count --> marker`);
  }
  return problems;
}
