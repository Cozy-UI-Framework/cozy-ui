#!/usr/bin/env node
// Goozz UI MCP server (stdio). Everything it serves is bundled in data.json, built from the docs site,
// so it works offline and always matches the published version.
//
// Resources (mcpfs: resources/…): goozz-ui://overview.md, goozz-ui://install.md, goozz-ui://palettes.md,
//   goozz-ui://tokens.json, one goozz-ui://guides/<slug>.md per guide (materials, motion, game UI, …)
//   and one goozz-ui://components/<slug>.md per component.
// Tools (mcpfs: tools/…): list_components, get_component, get_guide, search_docs, get_install_command.
import { readFileSync } from "node:fs";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

const data = JSON.parse(readFileSync(new URL("./data.json", import.meta.url), "utf8"));
const pkg = JSON.parse(readFileSync(new URL("./package.json", import.meta.url), "utf8"));
const toSlug = (s) => String(s).trim().replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase().replace(/[\s_]+/g, "-");
const bySlug = new Map(data.components.map((c) => [c.slug, c]));
const byExport = new Map();
for (const c of data.components) {
  for (const ex of c.exports ?? []) byExport.set(ex.toLowerCase(), c);
}
const text = (t, isError = false) => (isError ? { content: [{ type: "text", text: t }], isError: true } : { content: [{ type: "text", text: t }] });
const readOnly = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false };
const findComponent = (name) => {
  const cleaned = String(name).trim().replace(/^(?:goozz-ui:\/\/components\/|@goozz\/|(?:0xtrou|goozz-ui)\/goozz-ui\/|@0xtrou\/goozz-ui\/)/i, "").replace(/#.*$/, "").replace(/\.md$/i, "");
  const raw = cleaned.toLowerCase();
  if (!raw) return undefined;
  const slug = toSlug(cleaned);
  return bySlug.get(slug)
    ?? data.components.find((c) => c.file === slug || c.title.toLowerCase() === raw)
    ?? byExport.get(raw);
};
const GUIDE_ALIASES = { install: "installation", intro: "introduction", glass: "materials", "liquid-glass": "materials" };
const findGuide = (name) => {
  const cleaned = String(name).trim().replace(/^goozz-ui:\/\/guides\//i, "").replace(/\.md$/i, "");
  const raw = cleaned.toLowerCase();
  if (!raw) return undefined;
  const slug = GUIDE_ALIASES[toSlug(cleaned)] ?? toSlug(cleaned);
  return (data.guides ?? []).find((x) => x.slug === slug || x.title.toLowerCase() === raw);
};

const server = new McpServer({ name: "goozz-ui", title: "Goozz UI", version: pkg.version });

const md = (uri, name, title, description, body) =>
  server.registerResource(name, uri, { title, description, mimeType: "text/markdown" }, async (u) => ({ contents: [{ uri: u.href, mimeType: "text/markdown", text: body }] }));

md("goozz-ui://overview.md", "overview", "Goozz UI overview", "What Goozz UI is, the component list and where the docs live.", data.overview);
md("goozz-ui://install.md", "install", "Install Goozz UI", "npm package and shadcn CLI install steps.", data.install);
md("goozz-ui://palettes.md", "palettes", "Palettes", "The five colour palettes and their roles.", data.palettes);
server.registerResource("tokens", "goozz-ui://tokens.json", { title: "Design tokens", description: "Base tokens and palette colour roles (tokens.json).", mimeType: "application/json" },
  async (u) => ({ contents: [{ uri: u.href, mimeType: "application/json", text: JSON.stringify(data.tokens, null, 2) }] }));
for (const g of data.guides ?? []) {
  md(`goozz-ui://guides/${g.slug}.md`, `guide-${g.slug}`, g.title, g.description, g.markdown);
}
for (const c of data.components) {
  md(`goozz-ui://components/${c.slug}.md`, `component-${c.slug}`, c.title, c.description, c.markdown);
}

server.registerTool("list_components", {
  title: "List components",
  description: "Lists every Goozz UI component, grouped by section (game kit sections first), with a one-line description and its exports.",
  inputSchema: {},
  annotations: readOnly,
}, async () => {
  const groups = new Map();
  for (const c of data.components) {
    const g = c.section ?? "Components";
    if (!groups.has(g)) groups.set(g, []);
    groups.get(g).push(`- ${c.title} (${c.slug}): ${c.description}${c.exports?.length ? ` Exports: ${c.exports.join(", ")}.` : ""}`);
  }
  return text([...groups].map(([g, lines]) => `## ${g}\n${lines.join("\n")}`).join("\n\n"));
});

server.registerTool("get_guide", {
  title: "Get a guide",
  description: `A docs guide as Markdown. Guides: ${(data.guides ?? []).map((g) => `${g.slug} (${g.title})`).join(", ")}.`,
  inputSchema: { name: z.string().describe("Guide slug or title, e.g. \"materials\", \"game-ui\", \"installation\"") },
  annotations: readOnly,
}, async ({ name }) => {
  const g = findGuide(name);
  return g ? text(g.markdown) : text(`No guide named "${name}". Available: ${(data.guides ?? []).map((x) => x.slug).join(", ")}`, true);
});

server.registerTool("get_component", {
  title: "Get a component",
  description: "Full docs for one component: description, install commands, usage, props, an example and the source.",
  inputSchema: { name: z.string().describe("Component name, slug or exported symbol, e.g. \"button\", \"Data Table\", \"data-table\", \"MiniMap\"") },
  annotations: readOnly,
}, async ({ name }) => {
  const c = findComponent(name);
  return c ? text(c.markdown) : text(`No component named "${name}". Available: ${data.components.map((x) => x.slug).join(", ")}`, true);
});

// ---- Full-text search: BM25 over heading-sized chunks of every document.
const STOP = new Set("a an and are as at be by can do does for from has have how i if in into is it its me my of on or our so that the their them then there these this to use using want was we what when where which who why will with you your".split(" "));
const stem = (w) => (w.length <= 3 ? w : w.endsWith("ies") ? `${w.slice(0, -3)}y` : w.endsWith("ing") && w.length > 5 ? w.slice(0, -3) : w.endsWith("ed") && w.length > 4 ? w.slice(0, -2) : w.endsWith("es") && /(ch|sh|x|s)es$/.test(w) ? w.slice(0, -2) : w.endsWith("s") && !w.endsWith("ss") ? w.slice(0, -1) : w);
const tokenize = (s) => {
  const raw = String(s).replace(/([a-z])([A-Z])/g, "$1 $2").toLowerCase().match(/[a-z0-9]+/g) ?? [];
  return raw.filter((w) => !STOP.has(w)).map(stem);
};
const chunks = [];
const addDoc = (uri, title, body, { weight = 1, summary = "" } = {}) => {
  // Split on Markdown headings, keep fenced code with its section.
  const parts = [];
  let head = title, buf = [], fenced = false;
  for (const line of String(body).split("\n")) {
    if (/^(```|~~~~)/.test(line)) fenced = !fenced;
    const h = !fenced && line.match(/^#{1,4} (.+)/);
    if (h) { if (buf.join("").trim()) parts.push([head, buf.join("\n")]); head = h[1].trim(); buf = []; } else buf.push(line);
  }
  if (buf.join("").trim()) parts.push([head, buf.join("\n")]);
  for (const [heading, text] of parts) {
    const isCode = /^source\b/i.test(heading) || /^example\b/i.test(heading);
    const body = tokenize(text);
    chunks.push({ uri, title, heading, text, weight: weight * (isCode ? 0.35 : 1), tf: counts(body), len: body.length, head: counts(tokenize(`${title} ${heading} ${summary}`)) });
  }
};
const counts = (toks) => { const m = new Map(); for (const t of toks) m.set(t, (m.get(t) ?? 0) + 1); return m; };
const guideSlugs = new Set((data.guides ?? []).map((g) => g.slug));
for (const c of data.components) addDoc(`goozz-ui://components/${c.slug}.md`, c.title, c.markdown, { summary: `${c.slug} ${c.section ?? ""} ${c.description}` });
for (const g of data.guides ?? []) addDoc(`goozz-ui://guides/${g.slug}.md`, g.title, g.markdown, { summary: g.description });
if (!guideSlugs.has("installation")) addDoc("goozz-ui://install.md", "Install", data.install);
if (!guideSlugs.has("palettes")) addDoc("goozz-ui://palettes.md", "Palettes", data.palettes);
addDoc("goozz-ui://overview.md", "Overview", data.overview, { weight: 0.5 });
const avgLen = chunks.length ? chunks.reduce((s, c) => s + c.len, 0) / chunks.length : 1;
const df = new Map();
for (const c of chunks) for (const t of new Set([...c.tf.keys(), ...c.head.keys()])) df.set(t, (df.get(t) ?? 0) + 1);
const idf = (t) => Math.log(1 + (chunks.length - (df.get(t) ?? 0) + 0.5) / ((df.get(t) ?? 0) + 0.5));
const bm25 = (tf, len, k1 = 1.2, b = 0.75) => (tf * (k1 + 1)) / (tf + k1 * (1 - b + (b * len) / avgLen));

function search(query, limit) {
  const terms = [...new Set(tokenize(query))];
  if (!terms.length) return [];
  const phrase = String(query).toLowerCase().trim();
  const byDoc = new Map();
  for (const c of chunks) {
    let score = 0, matched = 0;
    for (const t of terms) {
      const tf = c.tf.get(t) ?? 0, h = c.head.get(t) ?? 0;
      if (!tf && !h) continue;
      matched++;
      score += idf(t) * (bm25(tf, c.len) + 2.5 * Math.min(h, 2));
    }
    if (!matched) continue;
    score *= c.weight * (0.4 + 0.6 * (matched / terms.length)) ** 2; // reward chunks that cover more of the query
    if (terms.length > 1 && c.text.toLowerCase().includes(phrase)) score *= 1.5;
    const d = byDoc.get(c.uri) ?? { uri: c.uri, title: c.title, score: 0, best: null, hits: [] };
    d.hits.push(score);
    if (!d.best || score > d.best.score) d.best = { score, chunk: c };
    byDoc.set(c.uri, d);
  }
  const docs = [...byDoc.values()].map((d) => {
    const rest = d.hits.sort((a, b) => b - a).slice(1, 4).reduce((s, x) => s + x, 0);
    return { ...d, score: d.best.score + 0.2 * rest };
  }).sort((a, b) => b.score - a.score).slice(0, limit);
  return docs.map((d) => ({ ...d, excerpt: excerpt(d.best.chunk.text, terms) }));
}
function excerpt(body, terms) {
  const flat = body.replace(/\s+/g, " ").trim();
  const words = flat.split(" ");
  let bestAt = 0, best = -1;
  for (let i = 0; i < words.length; i++) {
    const win = new Set(tokenize(words.slice(i, i + 40).join(" ")));
    const n = terms.filter((t) => win.has(t)).length;
    if (n > best) { best = n; bestAt = i; }
    if (n === terms.length) break;
  }
  const from = Math.max(0, bestAt - 6);
  return `${from > 0 ? "…" : ""}${words.slice(from, from + 55).join(" ")}${from + 55 < words.length ? "…" : ""}`;
}

server.registerTool("search_docs", {
  title: "Search the docs",
  description: "Full-text search (BM25) over every component page (description, usage, props, notes, example, source), the guides (installation, palettes, materials (Plastic, Liquid Glass, Paper), motion, tokens, game UI, Unity, MCP) and the overview. Returns the best documents with the matching section and an excerpt; open one with get_component or the resource URI.",
  inputSchema: {
    query: z.string().describe("Words or a phrase, e.g. \"farming game plots\", \"pause menu settings\", \"onTileAction\" or \"dark palette\""),
    limit: z.number().int().min(1).max(20).optional().describe("Maximum results (default 5)"),
  },
  annotations: readOnly,
}, async ({ query, limit = 5 }) => {
  const results = search(query, limit);
  return text(results.length
    ? results.map((r) => `## ${r.title} › ${r.best.chunk.heading}\n${r.uri}\n${r.excerpt}`).join("\n\n")
    : `No results for "${query}". Try fewer or different words, or list_components.`);
});

server.registerTool("get_install_command", {
  title: "Install command",
  description: "The command to add one or more components, with the npm package or the shadcn CLI.",
  inputSchema: {
    components: z.array(z.string()).min(1).describe("Component names, slugs or exported symbols"),
    method: z.enum(["npm", "shadcn"]).optional().describe("npm (prebuilt package) or shadcn (copy source). Default shadcn."),
  },
  annotations: readOnly,
}, async ({ components, method = "shadcn" }) => {
  const found = components.map(findComponent);
  const missing = components.filter((_, i) => !found[i]);
  if (missing.length) return text(`Unknown component(s): ${missing.join(", ")}`, true);
  const unique = [];
  const seen = new Set();
  for (const c of found) {
    if (seen.has(c.slug)) continue;
    seen.add(c.slug);
    unique.push(c);
  }
  if (method === "npm") {
    const core = unique.filter((c) => c.subpath !== "/spatial");
    const spatial = unique.filter((c) => c.subpath === "/spatial");
    const coreNames = [...new Set(core.flatMap((c) => c.exports))];
    const spatialNames = [...new Set(spatial.flatMap((c) => c.exports))];
    const installLine = spatialNames.length
      ? "npm install @0xtrou/goozz-ui three @react-three/fiber @react-three/xr"
      : "npm install @0xtrou/goozz-ui";
    const imports = [
      coreNames.length ? `import { ${coreNames.join(", ")} } from "@0xtrou/goozz-ui";` : "",
      spatialNames.length ? `import { ${spatialNames.join(", ")} } from "@0xtrou/goozz-ui/spatial";` : "",
    ].filter(Boolean).join("\n");
    return text(`${installLine}\n\n// once, at the root\nimport "@0xtrou/goozz-ui/fonts.css";\nimport "@0xtrou/goozz-ui/styles.css"; // or "@0xtrou/goozz-ui/goozz.css" on Tailwind CSS v4\n\n${imports}`);
  }
  const ns = data.namespace || "goozz-ui/goozz-ui";
  if (ns.includes("/")) {
    return text(`# Zero-config shadcn GitHub Registry (no components.json registries entry needed)\nnpx shadcn@latest add ${ns}/goozz-theme ${unique.map((c) => `${ns}/${c.file}`).join(" ")}`);
  }
  return text(`# components.json → "registries": { "${ns}": "${data.registryUrl}/{name}.json" }\nnpx shadcn@latest add ${ns}/goozz-theme ${unique.map((c) => `${ns}/${c.file}`).join(" ")}`);
});

await server.connect(new StdioServerTransport());
