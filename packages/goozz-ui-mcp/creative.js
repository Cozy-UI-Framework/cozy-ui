import { z } from "zod";
import { recipes, searchRecipes, getRecipe, auditScene, repairScene } from "./runtime.js";

export const surface = z.enum(Object.keys(recipes)).optional();
export const compact = z.literal("compact").optional();
export const cursor = z.number().int().min(0).max(100000).optional();
export const result = (value, error = false) => ({
  content: [{ type: "text", text: JSON.stringify(value) }],
  ...(error ? { isError: true } : {}),
});
export const spatial = s => ["spatial", "ar", "vr"].includes(s);
export const matches = (c, s) => !s || (spatial(s) ? !!c.subpath :
  s === "game" ? c.section.startsWith("Game kit:") :
  s === "app" ? !c.subpath && !c.section.startsWith("Game kit:") :
  c.slug === "goozz-frame" || (s === "video" && c.section === "Motion & video"));

const helpers = ["SpatialProvider", "SpatialA11yMirror", "SpatialText", "SpatialArPlacementRig", "GoozzSoundProvider"];
export function helper(name) {
  const symbol = helpers.find(x => x.toLowerCase() === name.trim().toLowerCase());
  if (!symbol) return;
  const world = symbol.startsWith("Spatial");
  return { slug: symbol, exports: [symbol], subpath: world ? "/spatial" : "",
    requiredByExport: { [symbol]: symbol === "SpatialA11yMirror" ? [] : ["children"] },
    guide: world ? "spatial" : "sound", section: "Setup",
    description: world ? "Spatial setup" : "Wrap interactive controls to enable sound." };
}

export function setup(data, world) {
  const deps = Object.entries(data.peers).filter(([k]) => world || k.startsWith("react"));
  return {
    ui: data.uiVersion,
    peers: Object.fromEntries(deps),
    css: ["@goozz-ui/ui/fonts.css", "@goozz-ui/ui/styles.css"],
    ...(world && { layout: "React 19 for Fiber 9. SpatialProvider wraps Canvas and its DOM sibling SpatialA11yMirror. SpatialStage manages its own setup." }),
  };
}

export function page(items, start = 0, limit = 12) {
  return { items: items.slice(start, start + limit), nextCursor: start + limit < items.length ? start + limit : null };
}

export function primary(c, name) {
  const normalized = name.trim().toLowerCase().replace(/[-_ ]/g, "");
  return c.exports.find(x => x.toLowerCase() === normalized) ?? c.exports[0];
}

export function describe(data, c, args) {
  const { name, detail = "compact", target = "npm", prop, fields = [], cursor } = args;
  const symbol = primary(c, name);
  const props = c.props ?? [];
  const info = {
    slug: c.slug, symbol, purpose: detail === "compact" ? c.description.split(/(?<=\.) /)[0] : c.description,
    uri: c.guide ? "goozz-ui://guides/" + c.guide + ".md" : "goozz-ui://components/" + c.slug + ".md",
    ...setup(data, !!c.subpath),
    import: 'import { ' + symbol + ' } from "@goozz-ui/ui' + (c.subpath || "") + '"',
    required: [...new Set([...(c.requiredByExport?.[symbol] ?? []),
      ...(symbol === c.exports[0] ? props.filter(p => p.default === "required").map(p => p.name) : [])])],
  };
  if (target === "shadcn") {
    if (c.guide) return result({ error: "Use npm for setup symbols", uri: info.uri }, true);
    delete info.import;
    info.install = "npx shadcn@latest add " + data.namespace + "/" + c.file;
  }
  if (prop) {
    const item = props.find(p => p.name === prop);
    if (!item) return result({ error: "Unknown prop", uri: info.uri, alternatives: props.slice(0, 3).map(p => p.name) }, true);
    info.prop = item;
  } else if (detail === "reference" || fields.includes("props") || cursor !== undefined) {
    info.props = page(props, cursor, 8);
  }
  if (fields.includes("exports")) info.exports = c.exports;
  if (detail === "usage" || fields.includes("usage")) {
    info.usage = target === "npm" ? c.usage?.replace(/(["'])@\/(?:components\/ui\/[\w-]+|lib\/timeline)\1/g, '"@goozz-ui/ui"') : c.usage;
  }
  for (const field of ["example", "source"]) {
    if (!fields.includes(field) || !c.markdown) continue;
    const block = c.markdown.split(field === "example" ? "### Example\n" : "### Source (")[1];
    info[field] = block?.split("\x60\x60\x60tsx\n")[1]?.split("\n\x60\x60\x60")[0];
  }
  return result(info);
}

function example(r) {
  const bindings = r.actions.map(k => JSON.stringify(k) + ": () => console.log(" + JSON.stringify(k) + ")");
  const attrs = [
    r.component === "ScenePreview" && 'label="Preview"',
    bindings.length && "actions={{" + bindings.join(", ") + "}}",
    r.assets.length && 'assets={{cover:"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAAC0lEQVR4nGNgAAIAAAUAAXpeqz8AAAAASUVORK5CYII="}}',
  ].filter(Boolean).join(" ");
  return [
    'import "@goozz-ui/ui/fonts.css";',
    'import "@goozz-ui/ui/styles.css";',
    'import { ' + r.component + ' } from "' + r.entry + '";',
    "const scene = " + JSON.stringify(r.scene) + ";",
    "export default function Demo() { return <" + r.component + " document={scene} " + attrs + " />; }",
  ].join("\n");
}

export function registerCreative(server, data, annotations) {
  server.registerTool("get_recipe", {
    description: "One npm scene by surface or English/Vietnamese intent. Budget usage adds runnable React TSX.",
    inputSchema: { surface, intent: z.string().trim().min(1).max(512).optional(), target: z.literal("npm").optional(),
      budget: z.enum(["compact", "usage", "reference"]).optional() },
    annotations,
  }, ({ surface, intent, budget = "compact" }) => {
    const ranked = searchRecipes(intent ?? "");
    const key = surface ?? ranked[0];
    if (!key) return result({ error: "Specify a surface or a more precise intent", alternatives: Object.keys(recipes).slice(0, 3) }, true);
    const { modules, peers, stylesheet, ...r } = getRecipe(key);
    return result({ ...r, ...setup(data, spatial(key)), alternatives: ranked.filter(x => x !== key),
      install: "npm install @goozz-ui/ui " + peers.join(" "),
      ...(budget !== "compact" && { example: example(r) }),
      ...(budget === "reference" && { modules }) });
  });

  server.registerTool("validate_scene", {
    description: "Audit a scene JSON object. repair returns a separate copy for safe timing corrections only.",
    inputSchema: { scene: z.record(z.string(), z.unknown()), repair: z.boolean().optional() }, annotations,
  }, ({ scene, repair }) => {
    if (Buffer.byteLength(JSON.stringify(scene)) > 131072) return result({ error: "Scene exceeds 128 KiB" }, true);
    const fixed = repair ? repairScene(scene) : null;
    const issues = fixed?.issues ?? auditScene(scene);
    const valid = !issues.some(i => i.severity === "error");
    return result({ valid, issues: issues.slice(0, 12), total: issues.length,
      ...(fixed && valid && { document: fixed.document, changes: fixed.changes }) });
  });
}
