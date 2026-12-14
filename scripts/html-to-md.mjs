// A small HTML to Markdown converter for the prerendered docs pages (scripts/prerender.mjs).
// It only needs to read React's server output for our own pages: headings, paragraphs, lists,
// tables, code blocks (CodeBlock), cards and links. Live previews, buttons and art are dropped.
const VOID = new Set(["area", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"]);
const BLOCK = new Set(["p", "h1", "h2", "h3", "h4", "h5", "h6", "ul", "ol", "li", "table", "pre", "div", "section", "header", "footer", "article", "details", "summary", "figure", "figcaption", "blockquote", "nav", "aside", "main"]);
const SKIP_TAGS = new Set(["script", "style", "svg", "button", "input", "textarea", "select", "figure", "noscript", "template"]);
const SKIP_CLASSES = ["doc-stage", "doc-seg", "doc-mdbar", "doc-swatch-grid"];

const decode = (s) =>
  s.replace(/&(#x[0-9a-f]+|#\d+|amp|lt|gt|quot|apos|nbsp);/gi, (_, e) => {
    const k = e.toLowerCase();
    if (k[0] === "#") return String.fromCodePoint(k[1] === "x" ? parseInt(k.slice(2), 16) : parseInt(k.slice(1), 10));
    return { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " }[k];
  });

export function parseHtml(html) {
  const root = { tag: "#root", attrs: {}, children: [] };
  const stack = [root];
  const re = /<!--[\s\S]*?-->|<\/([a-zA-Z][\w-]*)\s*>|<([a-zA-Z][\w-]*)((?:\s+[^\s=>/]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+))?)*)\s*(\/?)>|([^<]+)/g;
  for (const m of html.matchAll(re)) {
    const top = stack[stack.length - 1];
    if (m[5] !== undefined) top.children.push({ text: decode(m[5]) });
    else if (m[2]) {
      const attrs = {};
      for (const a of m[3].matchAll(/([^\s=>/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)) attrs[a[1]] = decode(a[2] ?? a[3] ?? a[4] ?? "");
      const node = { tag: m[2].toLowerCase(), attrs, children: [] };
      top.children.push(node);
      if (!m[4] && !VOID.has(node.tag)) stack.push(node);
    } else if (m[1]) {
      const tag = m[1].toLowerCase();
      const i = stack.findLastIndex((n) => n.tag === tag);
      if (i > 0) stack.length = i;
    }
  }
  return root;
}

const cls = (n) => (n.attrs?.class ?? "").split(/\s+/);
const has = (n, c) => cls(n).includes(c);
const textOf = (n) => (n.text !== undefined ? n.text : n.children.map(textOf).join(""));
const find = (n, pred) => {
  if (n.text !== undefined) return null;
  if (pred(n)) return n;
  for (const c of n.children) {
    const f = find(c, pred);
    if (f) return f;
  }
  return null;
};
const skip = (n) => n.text === undefined && ((SKIP_TAGS.has(n.tag) && !has(n, "gz-card")) || n.attrs["aria-hidden"] === "true" || "data-palette" in n.attrs || SKIP_CLASSES.some((c) => has(n, c)));
const isBlock = (n) => n.text === undefined && (BLOCK.has(n.tag) || has(n, "doc-code") || has(n, "gz-card"));

export function lang(title, code) {
  const ext = title.match(/\.(\w+)$/)?.[1];
  if (ext) return { tsx: "tsx", ts: "ts", jsx: "jsx", js: "js", css: "css", json: "json", html: "html", uss: "css", md: "md" }[ext] ?? "";
  if (/^css$/i.test(title) || /^\s*[.:#@[][^\n{]*\{/.test(code)) return "css";
  if (/^(npm|npx|pnpm|yarn|claude|mkdir|ls|cat)\b/m.test(code)) return "bash";
  if (/^\s*[{[]/.test(code)) return "json";
  if (/^\s*</.test(code)) return "html";
  if (/^\s*(import|export)\b/m.test(code)) return "tsx";
  return "text";
}

/** Converts one subtree to Markdown. `link(href)` turns a site href into an absolute URL. */
export function toMarkdown(node, link = (h) => h, opts = {}) {
  const inline = (n) => {
    if (n.text !== undefined) return n.text.replace(/\s+/g, " ");
    if (skip(n)) return "";
    const inner = () => joined(n.children);
    switch (n.tag) {
      case "br": return "\n";
      case "code": return "`" + textOf(n) + "`";
      case "strong": case "b": { const t = inner().trim(); return t ? `**${t}**` : ""; }
      case "em": case "i": { const t = inner().trim(); return t ? `*${t}*` : ""; }
      case "a": { const t = inner().trim(); return n.attrs.href ? `[${t}](${link(n.attrs.href)})` : t; }
      case "img": return n.attrs.alt ? `![${n.attrs.alt}](${link(n.attrs.src ?? "")})` : "";
      default: return isBlock(n) ? blocks(n.children).join(" ") : inner();
    }
  };
  // Elements that touch with no space between them in the HTML (flex rows of `code` chips, a bold name next to its badge or
  // blurb) would run together in Markdown: separate them, with ", " between chips and ": " after a bold name.
  const glue = (prev, cur) => {
    if (prev.text !== undefined || cur.text !== undefined) return "";
    if (prev.tag === "code" && cur.tag === "code") return ", ";
    if (has(cur, "gz-badge") || has(prev, "gz-badge")) return " ";
    if ((prev.tag === "strong" || prev.tag === "b") && (cur.tag === "span" || cur.tag === "p")) return ": ";
    return "";
  };
  function joined(nodes) { return nodes.map((n, i) => { const out = inline(n); return out && i > 0 ? `${glue(nodes[i - 1], n)}${out}` : out; }).join(""); }
  const para = (nodes) => joined(nodes).replace(/[ \t]+/g, " ").replace(/ ?\n ?/g, "\n").trim();

  function block(n) {
    if (skip(n)) return [];
    if (has(n, "doc-code")) {
      const title = textOf(find(n, (x) => has(x, "doc-code__title"))?.children.find((c) => c.tag === "span") ?? { text: "" }).trim();
      const code = textOf(find(n, (x) => x.tag === "pre") ?? { text: "" }).replace(/\n+$/, "");
      if (/^(\/\*|\/\/) Loading…/.test(code)) return opts.lazy ? [opts.lazy(title)] : []; // source fetched on demand in the browser: the caller says where to read it instead
      const fence = code.includes("```") ? "~~~~" : "```";
      return [`${title ? `${title}:\n\n` : ""}${fence}${has(n, "doc-code--prose") ? "text" : lang(title, code)}\n${code}\n${fence}`];
    }
    if (has(n, "gz-card")) {
      const title = find(n, (x) => has(x, "gz-card__title"));
      const desc = find(n, (x) => has(x, "gz-card__description"));
      if (title || desc) return [[title && `**${para(title.children)}**`, desc && para(desc.children)].filter(Boolean).join(": ")];
      // A card that holds paragraphs or code (a quest step): its blocks, as they are.
      if (find(n, (x) => x !== n && (has(x, "doc-code") || x.tag === "p" || x.tag === "ul" || x.tag === "table"))) return blocks(n.children);
      // A tile without a title (for example a clickable demo tile): its text parts, one list item.
      const parts = n.children.map((c) => para([c])).filter(Boolean);
      return parts.length ? [`- ${parts.join(": ")}`] : [];
    }
    const h = n.tag.match(/^h([1-6])$/);
    if (h) return [`${"#".repeat(+h[1])} ${para(n.children)}`];
    switch (n.tag) {
      case "p": case "figcaption": case "summary": { const t = para(n.children); return t ? [n.tag === "summary" ? `**${t}**` : t] : []; }
      case "ul": case "ol":
        return [n.children.filter((c) => c.tag === "li").map((li, i) => {
          const body = blocks(li.children).join("\n\n").replace(/\n/g, "\n   ");
          return `${n.tag === "ol" ? `${i + 1}.` : "-"} ${body}`;
        }).join("\n")];
      case "table": {
        const rows = [];
        const walk = (x) => { if (x.tag === "tr") rows.push(x.children.filter((c) => c.tag === "th" || c.tag === "td").map((c) => para(c.children).replace(/\|/g, "\\|").replace(/\n/g, " "))); else x.children?.forEach(walk); };
        walk(n);
        if (!rows.length) return [];
        const [head, ...body] = rows;
        return [[`| ${head.join(" | ")} |`, `|${head.map(() => "---").join("|")}|`, ...body.map((r) => `| ${r.join(" | ")} |`)].join("\n")];
      }
      case "pre": return [`\`\`\`\n${textOf(n).replace(/\n+$/, "")}\n\`\`\``];
      case "blockquote": return blocks(n.children).map((b) => b.replace(/^/gm, "> "));
      default: return blocks(n.children);
    }
  }

  function blocks(children) {
    const out = [];
    let run = [];
    const flush = () => { const t = para(run); if (t) out.push(t); run = []; };
    for (const c of children) {
      if (isBlock(c)) { flush(); out.push(...block(c)); }
      else run.push(c);
    }
    flush();
    return out;
  }

  return blocks(node.children ?? [node]).join("\n\n").replace(/\n{3,}/g, "\n\n").trim() + "\n";
}

/** The page's own <article> inside the docs shell, as Markdown. */
export function articleToMarkdown(html, link, opts) {
  const root = parseHtml(html);
  const shell = find(root, (n) => n.tag === "article" && has(n, "doc-article"));
  const article = shell && (find({ ...shell, tag: "#", attrs: {} }, (n) => n !== shell && n.tag === "article") ?? shell);
  return article ? toMarkdown(article, link, opts) : "";
}
