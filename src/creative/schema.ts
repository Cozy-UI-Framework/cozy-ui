import {
  formats,
  palettes,
  surfaces,
  type Format,
  type Palette,
  type Finish,
} from "./foundations";
import type { Rate } from "./time";
export const capabilities = {
  artwork: ["Group", "Title", "Ribbon", "Seal", "Pattern", "Frame", "Image"],
  video: [
    "Group",
    "Title",
    "Ribbon",
    "Seal",
    "Pattern",
    "Frame",
    "Image",
    "Caption",
    "Cut",
  ],
  app: ["Group", "Metric", "Action"],
  game: ["Group", "Metric", "Action"],
  spatial: ["World"],
  ar: ["World"],
  vr: ["World"],
} as const;
export type Surface = keyof typeof capabilities;
export const worlds = [
  "forest-cottage",
  "toy-workshop",
  "tea-room",
  "paper-kingdom",
] as const;
export type SceneNode =
  | { type: "Group"; children: SceneNode[] }
  | { type: "Title" | "Ribbon" | "Seal"; text: string }
  | { type: "Frame" | "Pattern" }
  | { type: "Image"; asset: string }
  | { type: "Metric"; label: string; value: string }
  | { type: "Action"; label: string; action: string }
  | { type: "Caption"; text: string; from: number; until: number }
  | { type: "Cut"; children: SceneNode[]; from: number; until: number }
  | { type: "World"; preset: (typeof worlds)[number] };
export type SceneDocument = {
  version: 1;
  surface: Surface;
  format?: Format;
  material?: Finish;
  palette?: Palette;
  fps?: Rate;
  frames?: number;
  children: SceneNode[];
};
export type Issue = {
  rule: string;
  severity: "error" | "warning";
  path: string;
  message: string;
  suggestion: string;
  patch?: { before: number; after: number };
};
const object = (x: unknown): x is Record<string, unknown> =>
  !!x &&
  typeof x === "object" &&
  !Array.isArray(x) &&
  Object.getPrototypeOf(x) === Object.prototype;
const identifier = (s: unknown) =>
  typeof s === "string" &&
  /^[a-z][a-z0-9-]{0,47}$/.test(s) &&
  !Object.hasOwn(Object.prototype, s);
const fields: Record<SceneNode["type"], string[]> = {
  Group: ["children"],
  Title: ["text"],
  Ribbon: ["text"],
  Seal: ["text"],
  Pattern: [],
  Frame: [],
  Image: ["asset"],
  Metric: ["label", "value"],
  Action: ["label", "action"],
  Caption: ["text", "from", "until"],
  Cut: ["children", "from", "until"],
  World: ["preset"],
};

export function migrateScene(value: unknown): unknown {
  if (
    !object(value) ||
    value.version !== 0 ||
    Object.hasOwn(value, "children") ||
    !Object.hasOwn(value, "layers")
  )
    return value;
  const { layers, ...rest } = value;
  return { ...rest, version: 1, children: layers };
}
export function validateScene(input: unknown): Issue[] {
  const issues: Issue[] = [];
  function error(
    path: string,
    rule: string,
    message: string,
    suggestion: string,
    patch?: Issue["patch"],
  ) {
    issues.push({
      path,
      rule,
      message,
      suggestion,
      severity: "error",
      ...(patch ? { patch } : {}),
    });
  }
  if (!object(input)) {
    error(
      "$",
      "document",
      "Expected a JSON object",
      "Provide a version 1 document",
    );
    return issues;
  }
  const d = input;
  function keys(o: Record<string, unknown>, names: string[], path: string) {
    for (const k of Object.keys(o))
      if (!names.includes(k))
        error(path + "." + k, "unknown", "Unknown field", "Remove this field");
  }
  if (d.version !== 1)
    error(
      "$.version",
      "version",
      "Unsupported version",
      "Migrate the document to version 1",
    );
  if (
    typeof d.surface !== "string" ||
    !Object.hasOwn(capabilities, d.surface)
  ) {
    error(
      "$.surface",
      "surface",
      "Unknown surface",
      "Choose " + Object.keys(capabilities).join(", "),
    );
    return issues;
  }
  const surface = d.surface as Surface,
    allowed: readonly string[] = capabilities[surface],
    film = surface === "video",
    art = film || surface === "artwork",
    xr = allowed.includes("World");
  keys(
    d,
    [
      "version",
      "surface",
      "children",
      ...(art ? ["format", "material", "palette"] : []),
      ...(film ? ["fps", "frames"] : []),
    ],
    "$",
  );
  for (const [name, values] of Object.entries({
    format: formats,
    palette: palettes,
    material: surfaces,
  })) {
    if (
      name in d &&
      (typeof d[name] !== "string" || !Object.hasOwn(values, d[name] as string))
    )
      error(
        "$." + name,
        "enum",
        "Invalid " + name,
        "Use " + Object.keys(values).join(", "),
      );
  }
  const fps =
    Number.isInteger(d.fps) && [24, 30, 60].includes(d.fps as number)
      ? (d.fps as number)
      : 0;
  if (film && !fps)
    error("$.fps", "rate", "Unsupported frame rate", "Use 24, 30 or 60");
  if (
    film &&
    (!Number.isInteger(d.frames) ||
      Number(d.frames) < 1 ||
      Number(d.frames) > fps * 120)
  )
    error(
      "$.frames",
      "duration",
      "Invalid frame count",
      "Use a duration between one frame and 120 seconds",
    );
  let count = 0;
  function walk(nodes: unknown, path: string, depth: number, limit: number) {
    if (
      !Array.isArray(nodes) ||
      !nodes.length ||
      nodes.length > 64 ||
      depth > 6 ||
      (xr && nodes.length !== 1)
    ) {
      error(
        path,
        "bounds",
        "Invalid children or nesting",
        "Use 1–64 nodes, at most six levels and one world",
      );
      return;
    }
    for (const [i, n] of nodes.entries()) {
      const p = path + "[" + i + "]";
      if (++count > 64) {
        error(p, "count", "Node budget exceeded", "Remove excess nodes");
        return;
      }
      if (
        !object(n) ||
        typeof n.type !== "string" ||
        !allowed.includes(n.type)
      ) {
        error(
          p + ".type",
          "node",
          "Unsupported node",
          "Use " + allowed.join(", "),
        );
        continue;
      }
      const f = fields[n.type as SceneNode["type"]];
      keys(n, ["type", ...f], p);
      for (const k of f) {
        const v = n[k],
          at = p + "." + k;
        if (k === "children") continue;
        if (k === "asset" || k === "action") {
          if (!identifier(v))
            error(
              at,
              "binding",
              "Expected a local binding",
              "Use a lowercase identifier",
            );
        } else if (k === "preset") {
          if (!worlds.includes(v as (typeof worlds)[number]))
            error(at, "preset", "Unknown world", "Choose " + worlds.join(", "));
        } else if (k === "from" || k === "until") {
          if (
            typeof v !== "number" ||
            !Number.isSafeInteger(v) ||
            v < 0 ||
            v > limit
          ) {
            const after = k === "from" ? 0 : limit;
            const fix =
              typeof v === "number" &&
              Number.isSafeInteger(v) &&
              ((k === "from" && v < 0) || (k === "until" && v > limit)) &&
              Number.isSafeInteger(limit);
            error(
              at,
              "range",
              "Frame outside parent",
              "Clamp to the parent range",
              fix ? { before: v, after } : undefined,
            );
          }
        } else if (
          typeof v !== "string" ||
          !v.trim() ||
          v.length > 180 ||
          /javascript:|data:|https?:|<script|=>/i.test(v)
        )
          error(
            at,
            "text",
            "Invalid display text",
            "Use up to 180 plain characters",
          );
      }
      const timed = f.includes("from");
      const length =
        timed && typeof n.until === "number" && typeof n.from === "number"
          ? n.until - n.from
          : limit;
      if (timed && length <= 0)
        error(p, "span", "Empty interval", "Set until after from");
      if (f.includes("children"))
        walk(n.children, p + ".children", depth + 1, length);
    }
  }
  walk(
    d.children,
    "$.children",
    1,
    typeof d.frames === "number" ? d.frames : 0,
  );
  return issues;
}
export function parseScene(raw: unknown): SceneDocument {
  const d = migrateScene(raw),
    issues = validateScene(d);
  if (issues.length)
    throw Error(
      issues
        .map((i) => i.path + " " + i.message + " — " + i.suggestion)
        .join("\n"),
    );
  return d as SceneDocument;
}
export function auditScene(input: unknown) {
  const errors = validateScene(input);
  if (errors.length) return errors;
  const warnings: Issue[] = [];
  function walk(list: SceneNode[], path: string) {
    const seen = new Set<string>();
    list.forEach((node, i) => {
      const p = path + "[" + i + "]";
      const warn = (rule: string, message: string, suggestion: string) =>
        warnings.push({
          severity: "warning",
          path: p,
          rule,
          message,
          suggestion,
        });
      if (
        ["Title", "World", "Frame", "Pattern"].includes(node.type) &&
        seen.has(node.type)
      )
        warn("overlap", "Repeated layer", "Check for overlap");
      seen.add(node.type);
      if ("text" in node && node.text.length > (node.type === "Seal" ? 8 : 42))
        warn("text-fit", "Small type likely", "Shorten or split the line");
      if ("children" in node) walk(node.children, p + ".children");
    });
  }
  walk((input as SceneDocument).children, "$.children");
  return warnings;
}
/** Only change numeric endpoints reported by the validator. Never mutate the input or write a partially valid document. */
export function repairScene(raw: unknown) {
  const original = migrateScene(raw);
  const changes: Issue[] = [];
  let doc = original;
  for (let pass = 0; pass < 2; pass++) {
    const errors = validateScene(doc);
    if (!errors.length) break;
    if (errors.some((e) => !e.patch)) break;
    const copy = structuredClone(doc);
    for (const issue of errors) {
      const path = issue.path.match(/children|\d+|from|until/g)!;
      const key = path.pop()!;
      const parent = path.reduce<Record<string, unknown>>(
        (v, k) => v[k] as Record<string, unknown>,
        copy as Record<string, unknown>,
      );
      parent[key] = issue.patch!.after;
      changes.push(issue);
    }
    doc = copy;
  }
  const ok = validateScene(doc).length === 0;
  return {
    document: ok ? doc : original,
    changes: ok ? changes : [],
    issues: auditScene(ok ? doc : original),
  };
}
