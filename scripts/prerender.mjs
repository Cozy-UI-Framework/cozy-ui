// Static site generation for GitHub Pages (custom domain https://www.goozz.io/): one real HTML file per route, with its own
// title, description, canonical URL, Open Graph / Twitter tags and JSON-LD, plus
// sitemap.xml, robots.txt, 404.html, llms.txt and llms-full.txt (for AI search engines), and a
// Markdown twin of every docs page (<path>.md, linked from llms.txt and each page's head).
// Run after `vite build` and `vite build --ssr src/entry-server.tsx --outDir dist-ssr`.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { articleToMarkdown } from "./html-to-md.mjs";
import { TINT_DEFAULT_SENTENCE } from "../packages/goozz-ui-icons/src/roles.ts";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");
const base = "/"; // Vite base: the site is served at the root of www.goozz.io (GitHub Pages custom domain)
const ssr = await import(pathToFileURL(join(root, "dist-ssr/entry-server.js")).href);
const { AGENT_PROMPT, AGENT_PROCEDURE, render, pages, SITE, COMPONENT_SECTIONS, GAME_SECTIONS, GAME_COMPONENTS, SPATIAL_SECTIONS, SPATIAL_COMPONENTS, components, demos, blocks, FONT_FAMILIES, faq, REGISTRY_NAMESPACE, REGISTRY_URL, example, exampleFile, loadUiSource, sourceFilePath, PLAY_ITEMS, PLAY_SHELVES, playMeta, playRoutes, playSourceUrl, PLAY_BASE } = ssr;
const manifest = JSON.parse(readFileSync(join(dist, ".vite/manifest.json"), "utf8"));
// The AI agent install prompt (default configuration): one template, src/docs/agent-prompt.ts, shared with the docs pages,
// the landing configurator and the READMEs (scripts/sync-agent-prompt.mjs).
const agentPrompt = AGENT_PROMPT.trim();
// The long procedure the prompt points to: it lives in llms.txt and llms-full.txt, not in the prompt.
const agentProcedure = AGENT_PROCEDURE.trim();
// The READMEs' count of components is written by scripts/spatial-collect.mjs: what the docs list is what it must say.
for (const file of ["README.md", "packages/goozz-ui/README.md"]) {
  const counted = readFileSync(join(root, file), "utf8").match(/<!-- spatial:count:start -->(\d+)<!-- spatial:count:end -->/);
  if (Number(counted?.[1]) !== components.length) throw new Error(`${file} counts ${counted?.[1]} components, the docs have ${components.length}. Run: pnpm spatial:collect`);
}
// A Spatial page offers the foundation of its Manual tab, and that is exactly what the registry's spatial-core installs.
const coreFiles = JSON.parse(readFileSync(join(root, "registry.json"), "utf8")).items.find((item) => item.name === "spatial-core").files.map((file) => file.target).sort();
for (const doc of components.filter((candidate) => candidate.slug.startsWith("spatial-"))) {
  const listed = [...(doc.extraFiles ?? [])].sort();
  if (listed.join() !== coreFiles.join() || listed.length === 0) {
    throw new Error(`${doc.slug}: its Manual tab lists ${listed.length} foundation files (${listed.slice(0, 3).join(", ")}…), the registry's spatial-core has ${coreFiles.length}. Run: pnpm spatial:collect`);
  }
}

// ---- performance: inline the (single, global) stylesheet so the first paint needs no extra request,
//      and preload the body font. Pages are ~20 KB gzip heavier, but nothing blocks rendering.
let template = readFileSync(join(dist, "index.html"), "utf8");
template = template.replace(/<link rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/, (_, href) => {
  const css = readFileSync(join(dist, href.replace(base, "")), "utf8");
  return `<style>${css}</style>`;
});
// Both faces are above the fold in the default material: Goozz Sans Display Regular for the h1 (the LCP element), Goozz Sans
// Text Regular for everything else. (The Paper material's Goozz Paper loads from the stylesheet when it is picked.)
const fontPreload = readdirSync(join(dist, "assets"))
  .filter((f) => /^GoozzSans(Text|Display)-Regular.*\.woff2$/.test(f))
  .map((f) => `<link rel="preload" href="${base}assets/${f}" as="font" type="font/woff2" crossorigin />`)
  .join("\n    ");

// ---- modulepreload: the JS chunks a route needs, from the build manifest, so they download in parallel
const pageFile = {
  "/": "src/docs/pages/Home.tsx", "/docs": "src/docs/pages/Introduction.tsx", "/docs/installation": "src/docs/pages/Installation.tsx",
  "/docs/palettes": "src/docs/pages/Palettes.tsx", "/docs/motion": "src/docs/pages/Motion.tsx", "/docs/materials": "src/docs/pages/Materials.tsx", "/docs/tokens": "src/docs/pages/Tokens.tsx", "/docs/sound": "src/docs/pages/Sound.tsx", "/docs/spatial": "src/docs/pages/Spatial.tsx",
  "/docs/unity": "src/docs/pages/Unity.tsx", "/docs/game-ui": "src/docs/pages/GameUi.tsx", "/docs/mcp": "src/docs/pages/Mcp.tsx", "/docs/fonts": "src/docs/pages/Fonts.tsx",
};
function routeFiles(path) {
  if (path === PLAY_BASE || path.startsWith(`${PLAY_BASE}/`)) return ["src/play/PlayApp.tsx", ...(path.endsWith("/collection") ? ["src/play/pages/CollectionPage.tsx"] : path.endsWith("/how-to") ? ["src/play/pages/HowToPage.tsx"] : [])];
  if (pageFile[path]) return [pageFile[path], ...(path === "/" ? [exampleFile("block-village-hud")] : [])];
  if (FONT_FAMILIES.some((f) => `/docs/fonts/${f.slug}` === path)) return ["src/docs/pages/FontFamily.tsx"];
  const comp = components.find((c) => `/docs/components/${c.slug}` === path);
  if (comp) return ["src/docs/pages/ComponentPage.tsx", ...comp.examples.map((e) => exampleFile(e.id))];
  const demo = demos.find((d) => `/demos/${d.slug}` === path);
  if (demo) return ["src/docs/pages/ExamplePage.tsx", exampleFile(demo.example)];
  const block = blocks.find((b) => `/blocks/${b.slug}` === path);
  if (block) return ["src/docs/pages/ExamplePage.tsx", exampleFile(block.example)];
  return [];
}
const entryKey = Object.keys(manifest).find((k) => manifest[k].isEntry);
const entryChunks = new Set([manifest[entryKey].file, ...(manifest[entryKey].imports ?? []).map((k) => manifest[k].file)]);
function preloads(path) {
  const seen = new Set();
  const walk = (key) => {
    const m = manifest[key];
    if (!m || seen.has(m.file)) return;
    seen.add(m.file);
    (m.imports ?? []).forEach(walk);
  };
  routeFiles(path).forEach(walk);
  return [...seen].filter((f) => !entryChunks.has(f) && f.endsWith(".js")).map((f) => `<link rel="modulepreload" href="${base}${f}" />`).join("\n    ");
}
const today = new Date().toISOString().slice(0, 10);

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const url = (path) => `${SITE.url}${path === "/" ? "/" : `${path}/`}`;
const json = (o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, "\\u003c")}</script>`;

const mdUrl = (path) => `${SITE.url}${path}.md`;

function head({ path, title, description, noindex, type = "website", crumbs = [], extra = [], md = false }) {
  const image = `${SITE.url}/og.png`;
  return [
    `<title>${esc(title)}</title>`,
    `<meta name="description" content="${esc(description)}" />`,
    `<link rel="canonical" href="${url(path)}" />`,
    noindex ? `<meta name="robots" content="noindex" />` : `<meta name="robots" content="index, follow, max-image-preview:large" />`,
    `<meta property="og:type" content="${type}" />`,
    `<meta property="og:site_name" content="${SITE.name}" />`,
    `<meta property="og:title" content="${esc(title)}" />`,
    `<meta property="og:description" content="${esc(description)}" />`,
    `<meta property="og:url" content="${url(path)}" />`,
    `<meta property="og:image" content="${image}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="${SITE.name}: ${SITE.tagline}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:site" content="@_solo_engineer" />`,
    `<meta name="twitter:title" content="${esc(title)}" />`,
    `<meta name="twitter:description" content="${esc(description)}" />`,
    `<meta name="twitter:image" content="${image}" />`,
    `<link rel="alternate" type="text/plain" title="llms.txt" href="${SITE.url}/llms.txt" />`,
    md ? `<link rel="alternate" type="text/markdown" title="Markdown" href="${mdUrl(path)}" />` : "",
    crumbs.length
      ? json({
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: url(c.path) })),
        })
      : "",
    ...extra,
  ].filter(Boolean).join("\n    ");
}

function write(path, html) {
  const file = path === "/" ? join(dist, "index.html") : join(dist, path.slice(1), "index.html");
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html);
}
// The store's stylesheet is its own chunk (src/play/play.css): inlined into the store\'s pages, so their first paint needs no request either.
const playCss = (path) => {
  if (!(path === PLAY_BASE || path.startsWith(`${PLAY_BASE}/`))) return "";
  const css = new Set();
  const walk = (key, seen = new Set()) => { const m = manifest[key]; if (!m || seen.has(key)) return; seen.add(key); (m.css ?? []).forEach((c) => css.add(c)); (m.imports ?? []).forEach((k) => walk(k, seen)); };
  routeFiles(path).forEach((f) => walk(f));
  const entryCss = new Set(manifest[entryKey].css ?? []);
  return [...css].filter((c) => !entryCss.has(c)).map((c) => `<style>${readFileSync(join(dist, c), "utf8")}</style>`).join("\n    ");
};
const page = async (path, h, body) => template.replace("<!--app-head-->", `${h}\n    ${fontPreload}\n    ${preloads(path)}\n    ${playCss(path)}`).replace("<!--app-html-->", body ?? (await render(path)));

// ---- home
const software = {
  "@context": "https://schema.org",
  "@type": "SoftwareSourceCode",
  name: SITE.name,
  description: SITE.description,
  url: url("/"),
  codeRepository: SITE.repo,
  license: "https://opensource.org/licenses/MIT",
  programmingLanguage: ["TypeScript", "React", "CSS"],
  runtimePlatform: "Web browser",
  keywords: "shadcn/ui, React components, Radix UI, Tailwind CSS, 3D UI, VR UI, AR UI, WebXR, React Three Fiber, goozz UI, spatial UI, game UI, simulation UI, design system, data table",
};
const website = { "@context": "https://schema.org", "@type": "WebSite", name: SITE.name, url: url("/"), description: SITE.description };
const faqLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
};
write("/", await page("/", head({ path: "/", title: `${SITE.name}: ${SITE.tagline}`, description: SITE.description, extra: [json(website), json(software), json(faqLd)] })));

// ---- docs pages
const bodies = new Map(); // path -> rendered HTML, reused for the Markdown twins
for (const p of pages) {
  const game = p.group === "Blocks" || (p.group === "Components" && GAME_COMPONENTS.includes(p.slug));
  const spatial = p.group === "Components" && SPATIAL_COMPONENTS.includes(p.slug);
  const crumbs = [
    { name: p.group === "Demos" ? "Playground" : "Docs", path: p.group === "Demos" ? "/playground" : "/docs" },
    ...(game ? [{ name: "Game kit", path: "/docs/game-ui" }] : []),
    ...(spatial ? [{ name: "Spatial (3D / VR / AR)", path: "/docs/spatial" }] : []),
  ];
  if (p.group === "Fonts" && p.path !== "/docs/fonts") crumbs.push({ name: "Fonts", path: "/docs/fonts" });
  if (p.group === "Components" && !spatial) crumbs.push({ name: "Components", path: "/docs/components/button" });
  if (p.path !== "/docs") crumbs.push({ name: p.title, path: p.path });
  const article = {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    headline: `${p.title} · ${SITE.name}`,
    description: p.description,
    url: url(p.path),
    dateModified: today,
    isPartOf: { "@type": "WebSite", name: SITE.name, url: url("/") },
    about: p.group === "Components" ? `${p.title} React component for shadcn/ui` : p.title,
  };
  const title = p.group === "Components" ? `${p.title}: playful 3D React component for shadcn/ui · ${SITE.name}` : `${p.title} · ${SITE.name}`;
  const body = await render(p.path);
  bodies.set(p.path, body);
  write(p.path, await page(p.path, head({ path: p.path, title, description: p.description, type: "article", crumbs, extra: [json(article)], md: true }), body));
}

// ---- Goozz Play (src/play): the store, its own layout, one prerendered page per route
const playPaths = playRoutes(PLAY_ITEMS).map((r) => (r === "/" ? PLAY_BASE : `${PLAY_BASE}${r}`));
const playAbs = (path) => `${SITE.url}${path}/`;
const catalogItem = (i) => {
  const shelf = PLAY_SHELVES.find((x) => x.id === i.category);
  return {
    id: i.id, title: i.title, shelf: shelf.title, tagline: i.tagline, pitch: i.pitch, description: i.description, tags: i.tags, inside: i.inside,
    url: playAbs(`${PLAY_BASE}/${i.id}`),
    play: { label: i.play.label, url: i.play.store ? playAbs(`${PLAY_BASE}${i.play.to}`) : `${SITE.url}${i.play.to.split("#")[0]}${i.play.to.includes("#") ? "/#" + i.play.to.split("#")[1] : "/"}` },
    ...(i.docs ? { docs: { label: i.docs.label, url: `${SITE.url}${i.docs.to}` } } : {}),
    source: { path: i.source, url: playSourceUrl(i.source) },
    ...(i.external ? { external: { label: i.external.label, url: i.external.href } } : {}),
    license: "MIT",
    get: { ...(i.get.install ? { install: i.get.install } : {}), samples: i.get.samples.map((x) => ({ title: x.title, code: x.code })), ...(i.get.note ? { note: i.get.note } : {}) },
  };
};
const catalog = {
  name: "Goozz Play", description: playMeta("/", PLAY_ITEMS).description, url: playAbs(PLAY_BASE), license: "MIT", repository: SITE.repo,
  howTo: playAbs(`${PLAY_BASE}/how-to`), note: "Every item is in the goozz-ui repository and on this site. No ratings, download counts or third-party projects are listed.",
  shelves: PLAY_SHELVES.map((s) => ({ id: s.id, title: s.title, description: s.blurb, items: PLAY_ITEMS.filter((i) => i.category === s.id).map((i) => i.id) })),
  items: PLAY_ITEMS.map(catalogItem),
};
const catalogMd = `# Goozz Play: catalog\n\n${catalog.description}\n\nStore: ${catalog.url}\nHow to use Goozz: ${catalog.howTo}\nMachine-readable: ${SITE.url}${PLAY_BASE}/catalog.json\n\n${PLAY_SHELVES.map((s) => `## ${s.title}\n\n${s.blurb}\n\n${PLAY_ITEMS.filter((i) => i.category === s.id).map((i) => `### ${i.title}\n\n${i.pitch}\n\n- Store page: ${playAbs(`${PLAY_BASE}/${i.id}`)}\n- ${i.play.label}: ${catalogItem(i).play.url}\n${i.docs ? `- ${i.docs.label}: ${SITE.url}${i.docs.to}\n` : ""}- Source: ${playSourceUrl(i.source)}\n- Tags: ${i.tags.join(", ")}\n${i.get.install ? `- Install: \`${i.get.install}\`\n` : ""}- Inside: ${i.inside.join("; ")}\n`).join("\n")}`).join("\n")}`;
for (const path of playPaths) {
  const rel = path === PLAY_BASE ? "/" : path.slice(PLAY_BASE.length);
  const m = playMeta(rel, PLAY_ITEMS);
  const item = PLAY_ITEMS.find((i) => `/${i.id}` === rel);
  const crumbs = [{ name: "Goozz Play", path: PLAY_BASE }, ...(rel === "/" ? [] : [{ name: item ? item.title : rel === "/how-to" ? "How to use Goozz" : "Your collection", path }])];
  const ld = rel === "/"
    ? [json({ "@context": "https://schema.org", "@type": "CollectionPage", name: m.title, description: m.description, url: url(path), hasPart: PLAY_ITEMS.map((i) => ({ "@type": "CreativeWork", name: i.title, description: i.pitch, url: playAbs(`${PLAY_BASE}/${i.id}`) })) })]
    : item ? [json({ "@context": "https://schema.org", "@type": "CreativeWork", name: item.title, description: item.pitch, url: url(path), isPartOf: { "@type": "CollectionPage", name: "Goozz Play", url: url(PLAY_BASE) }, license: "https://opensource.org/licenses/MIT", codeRepository: SITE.repo })]
    : [];
  write(path, await page(path, head({ path, title: m.title, description: m.description, crumbs, extra: ld }), await render(path)));
}
mkdirSync(join(dist, PLAY_BASE.slice(1)), { recursive: true });
writeFileSync(join(dist, PLAY_BASE.slice(1), "catalog.json"), `${JSON.stringify(catalog, null, 2)}\n`);
writeFileSync(join(dist, PLAY_BASE.slice(1), "catalog.md"), `${catalogMd}\n`);

// ---- 404 (GitHub Pages serves it for unknown paths; the client router takes over)
writeFileSync(join(dist, "404.html"), await page("/404", head({ path: "/404", title: `Page not found · ${SITE.name}`, description: SITE.description, noindex: true })));

// ---- sitemap, robots
const all = ["/", ...pages.map((p) => p.path), ...playPaths];
writeFileSync(join(dist, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${all.map((p) => `  <url><loc>${url(p)}</loc><lastmod>${today}</lastmod><priority>${p === "/" ? "1.0" : p.startsWith("/docs/components") ? "0.8" : "0.7"}</priority></url>`).join("\n")}
</urlset>
`);
// ---- the public page catalogue of the stats API (workers/site-stats): the only paths its endpoints may name.
// Committed, because the Worker deploys on its own. A stale copy fails the build; refresh it with
// WRITE_STATS_CATALOGUE=1 pnpm build.
{
  const file = join(root, "workers/site-stats/catalogue.json");
  const catalogue = `${JSON.stringify({
    $comment: "Generated by scripts/prerender.mjs from the docs pages. Do not edit by hand.",
    pages: [{ path: "/", title: "Home", group: "Home" }, ...pages.map((p) => ({ path: p.path, title: p.title, group: p.group }))],
  }, null, 2)}\n`;
  let committed = "";
  try { committed = readFileSync(file, "utf8"); } catch {}
  if (committed !== catalogue) {
    if (!process.env.WRITE_STATS_CATALOGUE) throw new Error("workers/site-stats/catalogue.json is out of date with the docs pages. Run: WRITE_STATS_CATALOGUE=1 pnpm build");
    writeFileSync(file, catalogue);
  }
}
writeFileSync(join(dist, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${SITE.url}/sitemap.xml\n`);

// ---- llms.txt (https://llmstxt.org) and the full text version
const gs = pages.filter((p) => p.group === "Getting started");
const fontPages = pages.filter((p) => p.group === "Fonts");
const comps = pages.filter((p) => p.group === "Components");


const full = [`# ${SITE.name} — full reference\n\n${SITE.description}\n\nRegistry: ${REGISTRY_URL}/{name}.json (namespace ${REGISTRY_NAMESPACE}). License: MIT.\n`];
full.push(`## Installation

### npm package (React 18 or 19, no Tailwind needed — core UI, Game Kit, simulation controls, UI sound & optional 3D/VR/AR Spatial)

1. \`npm install @goozz-ui/ui\` (for 3D / VR / AR Spatial controls also install optional peers: \`npm install three @react-three/fiber @react-three/xr\`).
2. In the root entry file (Vite: src/main.tsx; Next.js App Router: app/layout.tsx; Pages Router: pages/_app.tsx; Remix / React Router: app/root.tsx): \`import "@goozz-ui/ui/fonts.css";\` and \`import "@goozz-ui/ui/styles.css";\`. On Tailwind CSS v4, import \`@goozz-ui/ui/goozz.css\` instead of \`styles.css\`.
3. 2D UI, Game Kit, simulation & sound: \`import { Button, GameShell, Knob, Gauge, TimeSeriesChart, SelectionProvider, GoozzSoundProvider, Toaster, TooltipProvider, toast } from "@goozz-ui/ui";\` (or per component: \`@goozz-ui/ui/button\`, \`@goozz-ui/ui/game-shell\`).
4. 3D / VR / AR Spatial: \`import { SpatialProvider, SpatialA11yMirror, SpatialButton, SpatialGauge, SpatialLabel, SpatialPanel, SpatialOrbitControls, SpatialArPlacementRig } from "@goozz-ui/ui/spatial";\` (zero Three.js footprint in 2D apps).

### shadcn GitHub Registry (shadcn/ui with Tailwind CSS v4; zero components.json setup, source copied into your repo)

1. \`npx shadcn@latest init\` if there is no components.json.
2. \`npx shadcn@latest add ${REGISTRY_NAMESPACE}/goozz-theme\` and \`npm install @goozz-ui/ui\` (for the font files).
3. In the global CSS file (for example app/globals.css) after the shadcn variables: \`@import "@goozz-ui/ui/fonts.css"; @import "./styles/goozz.css";\` (goozz-theme writes styles/goozz.css; use the relative path to it).
4. Add components directly:
   - Core UI: \`npx shadcn@latest add ${REGISTRY_NAMESPACE}/button ${REGISTRY_NAMESPACE}/card\`
   - Game Kit & GameShell: \`npx shadcn@latest add ${REGISTRY_NAMESPACE}/game-shell ${REGISTRY_NAMESPACE}/inventory ${REGISTRY_NAMESPACE}/game-map\`
   - Simulation controls & sound: \`npx shadcn@latest add ${REGISTRY_NAMESPACE}/selection-core ${REGISTRY_NAMESPACE}/knob ${REGISTRY_NAMESPACE}/gauge ${REGISTRY_NAMESPACE}/status-indicator ${REGISTRY_NAMESPACE}/time-series-chart ${REGISTRY_NAMESPACE}/sound\`
   - Goozz Spatial (3D / VR / AR): \`npx shadcn@latest add ${REGISTRY_NAMESPACE}/spatial-button ${REGISTRY_NAMESPACE}/spatial-gauge ${REGISTRY_NAMESPACE}/spatial-label ${REGISTRY_NAMESPACE}/spatial-panel\`

### CSS only (Vue, Svelte, plain HTML)

\`<link rel="stylesheet" href="https://unpkg.com/@goozz-ui/ui/dist/fonts.css" />\` and \`<link rel="stylesheet" href="https://unpkg.com/@goozz-ui/ui/dist/goozz.css" />\`, then classes such as \`<button class="gz-button gz-button--reward">\`.

### Every path

New project: let the kit own the page with \`body { background: var(--gz-page); color: var(--gz-text); font-family: var(--gz-font-family); }\`. Existing project: leave body, global styles and fonts alone, and put the look on the wrapper that uses Goozz UI. Palettes: \`data-palette="village|meadow|lotus|river|lantern"\` on \`<html>\` or on a wrapper. Materials: Plastic is the default (no attribute), Liquid Glass is \`data-material="glass"\`, Paper is \`data-material="paper"\`. Type: Goozz Sans by default (Plastic, Glass), Goozz Paper in the Paper material; \`data-font="sans|paper"\` picks one over the material.

### Agent install prompt

~~~~text
${agentPrompt}
~~~~

### Agent install procedure

~~~~text
${agentProcedure}
~~~~
`);
full.push(`## FAQ\n\n${faq.map((f) => `### ${f.q}\n\n${f.a}`).join("\n\n")}\n`);
const mcpComponents = [];
const exportsBySlug = new Map(); // slug -> exported names and types, for llms.txt
const sectionBySlug = new Map([
  ...GAME_SECTIONS.flatMap(([section, slugs]) => slugs.map((slug) => [slug, `Game kit: ${section}`])),
  ...SPATIAL_SECTIONS.flatMap(([section, slugs]) => slugs.map((slug) => [slug, `Spatial (3D / VR / AR): ${section}`])),
  ...COMPONENT_SECTIONS.flatMap(([section, slugs]) => slugs.map((slug) => [slug, section])),
]);
for (const c of components) {
  const isSpatial = SPATIAL_COMPONENTS.includes(c.slug);
  const sourcePath = sourceFilePath(c.file);
  const parts = [`## ${c.title}\n\n${c.description}\n\nDocs: ${url(`/docs/components/${c.slug}`)}\n\nInstall: \`npx shadcn@latest add ${REGISTRY_NAMESPACE}/${c.file}\``];
  parts.push(`### Usage\n\n\`\`\`tsx\n${c.usage}\n\`\`\``);
  if (c.props?.length) parts.push(`### Props\n\n| Prop | Type | Default | Description |\n|---|---|---|---|\n${c.props.map((p) => `| ${p.name} | \`${p.type.replace(/\|/g, "\\|")}\` | ${p.default ? `\`${p.default}\`` : "–"} | ${p.description} |`).join("\n")}`);
  if (c.notes?.length) parts.push(c.notes.join("\n\n"));
  parts.push(`### Example\n\n\`\`\`tsx\n${await example(c.examples[0].id).loadCode()}\n\`\`\``);
  parts.push(`### Source (${sourcePath})\n\n\`\`\`tsx\n${await loadUiSource(c.file)}\n\`\`\``);
  full.push(parts.join("\n\n") + "\n");
  const src = await loadUiSource(c.file);
  const exportedName = (spec) => {
    const parts = spec.trim().split(/\s+as\s+/);
    return (parts[1] ?? parts[0]).trim();
  };
  const listed = [...src.matchAll(/^export \{([^}]*)\}/gm)]
    .flatMap((m) => m[1].split(",").map((x) => x.trim()).filter(Boolean));
  const exportNames = [
    ...listed.filter((x) => !x.startsWith("type ")).map(exportedName),
    ...[...src.matchAll(/^export (?:function|const) ([A-Za-z]\w*)/gm)].map((m) => m[1]),
  ].filter((x, i, a) => a.indexOf(x) === i);
  const typeNames = [
    ...listed.filter((x) => x.startsWith("type ")).map((x) => exportedName(x.slice(5))),
    ...[...src.matchAll(/^export (?:type|interface) ([A-Z]\w*)/gm)].map((m) => m[1]),
  ].filter((x, i, a) => a.indexOf(x) === i && !/Props$|Labels$/.test(x));
  const publicExports = exportNames.filter((x) => !/Variants$/.test(x));
  const exportsLine = exportNames.join(", ");
  const pkgImport = isSpatial ? "@goozz-ui/ui/spatial" : "@goozz-ui/ui";
  const npmInstallCmd = isSpatial
    ? "npm install @goozz-ui/ui three @react-three/fiber @react-three/xr"
    : "npm install @goozz-ui/ui";
  exportsBySlug.set(c.slug, { values: publicExports, types: typeNames });
  mcpComponents.push({
    slug: c.slug, title: c.title, file: c.file, description: c.description, section: sectionBySlug.get(c.slug) ?? "Components",
    ...(isSpatial ? { subpath: "/spatial" } : {}),
    exports: publicExports, types: typeNames,
    markdown: parts.join("\n\n").replace(/^## /, "# ") + `\n\nnpm: \`import { ${exportsLine} } from "${pkgImport}"\` (after \`${npmInstallCmd}\`, \`import "@goozz-ui/ui/fonts.css"\` and \`import "@goozz-ui/ui/styles.css"\`, or \`"@goozz-ui/ui/goozz.css"\` on Tailwind CSS v4).` + (typeNames.length ? `\n\nTypes: \`import type { ${typeNames.join(", ")} } from "${pkgImport}"\`` : ""),
  });
}

// ---- data for the MCP server package (packages/goozz-ui-mcp/data.json)
const palettesMd = `# Palettes\n\nSet one with \`<html data-palette="…">\` or on any element to theme a section. With no attribute the page follows the system (Village in light mode, Lantern in dark mode).\n\n${Object.entries(ssr.tokens.palettes).map(([k, p]) => `## ${p.label} (\`${k}\`, ${p.scheme})\n\n${p.description}\n\n${Object.entries(p.colors).map(([r, v]) => `- \`--gz-${r}\`: ${v}`).join("\n")}`).join("\n\n")}\n`;
// ---- Markdown twins of every docs page (<path>.md). Components reuse the MCP / llms-full markdown;
//      the other pages are converted from their prerendered HTML.
const link = (href) => (href.startsWith("#") ? href : href.startsWith(base) ? `${SITE.url}/${href.slice(base.length)}` : href);
let twins = 0;
const guideMd = new Map(); // path -> Markdown, for llms-full.txt
for (const p of pages) {
  const comp = mcpComponents.find((c) => `/docs/components/${c.slug}` === p.path);
  let md;
  if (comp) md = `${comp.markdown}\n`;
  else {
    md = articleToMarkdown(bodies.get(p.path), (h) => (h.startsWith("#") ? `${url(p.path)}${h}` : link(h)));
    if (p.path === "/docs/palettes") md += `\n## Colour roles\n\n${palettesMd.split("\n## ").slice(1).map((x) => `### ${x}`).join("\n")}`;
    const ex = demos.find((d) => `/demos/${d.slug}` === p.path) ?? blocks.find((b) => `/blocks/${b.slug}` === p.path);
    if (ex) md += `\n## Source\n\n\`\`\`tsx\n${await example(ex.example).loadCode()}\n\`\`\`\n`;
    md += `\nDocs: ${url(p.path)}\n`;
  }
  guideMd.set(p.path, md);
  writeFileSync(join(dist, `${p.path.slice(1)}.md`), md);
  twins++;
}

// The guide pages (palettes, materials, motion, tokens, …) go into llms-full.txt too, one heading level down.
const demote = (md) => { let fenced = false; return md.split("\n").map((l) => { if (/^(```|~~~~)/.test(l)) fenced = !fenced; return !fenced && /^#{1,5} /.test(l) ? `#${l}` : l; }).join("\n"); };
full.splice(2, 0, `## Guides\n\n${[...gs, ...fontPages].filter((p) => p.path !== "/docs/installation").map((p) => demote(guideMd.get(p.path))).join("\n")}`);
full.push(demote(catalogMd) + "\n");
writeFileSync(join(dist, "llms-full.txt"), full.join("\n"));

const others = pages.filter((p) => p.group === "Playground" || p.group === "Demos" || p.group === "Blocks");
const item = (p) => `- [${p.title}](${mdUrl(p.path)}): ${p.description}`;
const llms = `# ${SITE.name}

> ${SITE.description}

Every docs page below links to its Markdown version (\`<page>.md\`). The HTML page is the same URL without \`.md\`, with a trailing slash. License: MIT. Source: ${SITE.repo}

Quick install:

- npm (React 18 or 19, no Tailwind needed): \`npm install @goozz-ui/ui\`, then in the root entry file \`import "@goozz-ui/ui/fonts.css"\` and \`import "@goozz-ui/ui/styles.css"\` (on Tailwind CSS v4 import \`@goozz-ui/ui/goozz.css\` instead of \`styles.css\`). Components: \`import { Button, GameShell, Knob, Gauge, GoozzSoundProvider } from "@goozz-ui/ui"\`; 3D / VR / AR Spatial: \`npm install three @react-three/fiber @react-three/xr\` and \`import { SpatialProvider, SpatialButton, SpatialGauge, SpatialLabel, SpatialPanel } from "@goozz-ui/ui/spatial"\`. Mount \`<Toaster />\` once for \`toast\`; wrap the app in \`<TooltipProvider>\` for tooltips.
- shadcn GitHub Registry (components.json and Tailwind CSS v4, zero registry config): run \`npx shadcn@latest add ${REGISTRY_NAMESPACE}/goozz-theme ${REGISTRY_NAMESPACE}/<component>\` (including \`game-shell\`, \`knob\`, \`gauge\`, \`sound\`, \`spatial-button\`, \`spatial-gauge\`, \`spatial-label\`, \`spatial-panel\`) and \`npm install @goozz-ui/ui\` (for the font files), then in the global CSS after the shadcn variables: \`@import "@goozz-ui/ui/fonts.css"; @import "./styles/goozz.css";\`.
- CSS only (any stack): \`<link rel="stylesheet" href="https://unpkg.com/@goozz-ui/ui/dist/fonts.css" />\` and \`<link rel="stylesheet" href="https://unpkg.com/@goozz-ui/ui/dist/goozz.css" />\`, then classes such as \`gz-button gz-button--reward\`.
- Palettes: \`data-palette="village|meadow|lotus|river|lantern"\` on \`<html>\` or on a section. Three materials, set with \`data-material\` on the page or a section: Plastic (the default, no attribute), Liquid Glass (\`glass\`) and Paper (\`paper\`).
- Icons (\`npm install @goozz-ui/icons\`, 160 icons, MIT): lucide-react names and props on Lucide's grid (swap the import line), small details dropped below 20 px, with a tint layer in four colour roles (\`colors\` prop, then \`--gz-icon-primary|secondary|accent|soft\` on an ancestor, then the icon's own colour). ${TINT_DEFAULT_SENTENCE} Docs: ${SITE.url}/docs/icons.md
- MCP server: \`claude mcp add goozz-ui -- npx -y @goozz-ui/mcp\`, or \`{ "command": "npx", "args": ["-y", "@goozz-ui/mcp"] }\` in other clients.

## Agent install prompt

Paste this into an AI coding agent to install Goozz UI in a project:

~~~~text
${agentPrompt}
~~~~

## Agent install procedure

The steps an agent follows after reading the prompt (new or existing project, any stack, baseline build and tests, no overwrites, three materials):

~~~~text
${agentProcedure}
~~~~

## Docs

${[...gs, ...fontPages].map(item).join("\n")}

## Goozz Play (the store)

${SITE.url}${PLAY_BASE}/ is a game-store style showcase of the finished games, apps, 3D scenes, films and artworks made with Goozz UI (the library pieces they are made from are on ${SITE.url}/showcase): ${PLAY_ITEMS.length} items on ${PLAY_SHELVES.length} shelves (${PLAY_SHELVES.map((s) => s.title).join(", ")}), each with its own page, a "Get" panel with install commands and verified code, and links to the live demo, the docs and the source. Free and open source (MIT); no ratings, download counts or third-party projects.

- [Goozz Play catalog (Markdown)](${SITE.url}${PLAY_BASE}/catalog.md) and [catalog.json](${SITE.url}${PLAY_BASE}/catalog.json): every item with its pitch, tags, what is inside, install command and source.
- [How to use Goozz](${playAbs(`${PLAY_BASE}/how-to`)}): install paths (npm, shadcn registry, CSS, icons, MCP, the one-prompt setup), a seven-step quest, theming and the agent prompt.

## Components

${[...GAME_SECTIONS.map(([section, slugs]) => [`Game kit: ${section}`, slugs]), ...SPATIAL_SECTIONS.map(([section, slugs]) => [`Spatial (3D / VR / AR): ${section}`, slugs]), ...COMPONENT_SECTIONS].map(([section, slugs]) => `### ${section}\n\n${slugs.map((slug) => {
  const ex = exportsBySlug.get(slug);
  return `${item(comps.find((p) => p.slug === slug))} Exports: ${ex.values.map((x) => `\`${x}\``).join(", ")}.${ex.types.length ? ` Types: ${ex.types.map((x) => `\`${x}\``).join(", ")}.` : ""}`;
}).join("\n")}`).join("\n\n")}

## Optional

- [Full text for LLMs](${SITE.url}/llms-full.txt): every component with install command, usage, props, an example and source.
- [Registry index](${REGISTRY_URL}/registry.json)
${others.map((p) => `- [${p.title} (${p.group === "Playground" ? (p.slug === "showcase" ? "library showcase" : "playground") : p.group === "Demos" ? "demo" : "screen block"})](${mdUrl(p.path)}): ${p.description}`).join("\n")}
`;
writeFileSync(join(dist, "llms.txt"), llms);

const sectionOrder = [...GAME_SECTIONS.map(([s]) => `Game kit: ${s}`), ...SPATIAL_SECTIONS.map(([s]) => `Spatial (3D / VR / AR): ${s}`), ...COMPONENT_SECTIONS.map(([s]) => s), "Components"];
writeFileSync(join(root, "packages/goozz-ui-mcp/data.json"), JSON.stringify({
  version: today, namespace: REGISTRY_NAMESPACE, registryUrl: REGISTRY_URL, site: SITE.url,
  overview: llms, install: full[1], palettes: palettesMd, tokens: ssr.tokens,
  // Components in sidebar order: game kit sections first, then the base components.
  components: [...mcpComponents].sort((a, b) => sectionOrder.indexOf(a.section) - sectionOrder.indexOf(b.section)),
  guides: [...gs, ...fontPages].map((p) => ({ slug: p.path === "/docs" ? "introduction" : p.path.split("/").pop(), title: p.title, description: p.description, markdown: guideMd.get(p.path) })),
}));

console.log(`prerendered ${all.length} pages + 404, ${twins} Markdown twins, sitemap.xml, robots.txt, llms.txt, llms-full.txt`);
