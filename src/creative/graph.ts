export type ModuleSpec = {
  requires?: string[];
  conflicts?: string[];
  wraps?: string[];
  optional?: string[];
  fallback?: string;
};
export const modules: Record<string, ModuleSpec> = {
  Dashboard: { wraps: ["MetricCard"] },
  MetricCard: {},
  Button: {},
  GameShell: { wraps: ["GameShellStage", "GameShellHud"] },
  GameShellStage: {},
  GameShellHud: {},
  Artboard: { optional: ["Pattern", "Ribbon", "Seal"] },
  Pattern: {},
  Ribbon: {},
  Seal: {},
  Composition: {
    requires: ["GoozzFrame", "Artboard"],
    wraps: ["Sequence"],
    optional: ["CaptionTrack", "AudioTrack"],
    fallback: "Artboard",
  },
  GoozzFrame: {},
  Sequence: {},
  AudioTrack: {},
  CaptionTrack: {},
  SpatialStage: {
    requires: ["SpatialProvider", "Canvas", "SpatialA11yMirror"],
    wraps: ["SpatialDiorama"],
    optional: ["SpatialEffects"],
  },
  SpatialProvider: { wraps: ["Canvas", "SpatialA11yMirror"] },
  Canvas: {},
  SpatialA11yMirror: {},
  SpatialDiorama: {},
  SpatialEffects: { conflicts: ["ExternalComposer"] },
  ExternalComposer: {},
};
/** Stable dependency ordering for code generation. Optional nodes are never included implicitly. */
export function resolveModules(roots: string[], graph = modules) {
  const done = new Set<string>(),
    stack = new Set<string>();
  function visit(key: string) {
    if (done.has(key)) return;
    if (!Object.hasOwn(graph, key)) throw Error("Unknown module: " + key);
    if (stack.has(key)) throw Error("Cycle at " + key);
    stack.add(key);
    for (const dep of graph[key].requires ?? []) visit(dep);
    stack.delete(key);
    done.add(key);
  }
  roots.forEach(visit);
  for (const key of done)
    for (const other of graph[key].conflicts ?? [])
      if (done.has(other)) throw Error(key + " conflicts with " + other);
  return [...done];
}

/** Inspect a mounted preview without mutating the application. Geometry is measured in CSS pixels. */
export function auditPreview(root: HTMLElement) {
  const findings: {
    rule: string;
    path: string;
    message: string;
    severity: "warning" | "error";
  }[] = [];
  const elements = root.querySelectorAll<HTMLElement>(
    "button,a[href],input,select,textarea,[role=button],[data-slot]",
  );
  const ids = new Set<string>();
  elements.forEach((el, i) => {
    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const path = el.id ? "#" + el.id : el.tagName.toLowerCase() + "[" + i + "]";
    function warn(
      rule: string,
      message: string,
      severity: "warning" | "error" = "warning",
    ) {
      findings.push({ rule, path, message, severity });
    }
    if (el.id && ids.has(el.id))
      warn("duplicate-id", "Use a unique control id", "error");
    if (el.id) ids.add(el.id);
    if (
      el.matches("button,a[href],input,select,textarea,[role=button]") &&
      !el.matches(":disabled")
    ) {
      if (Math.min(rect.width, rect.height) < 44)
        warn("target", "Increase the target to 44 CSS pixels");
      if (
        el.tabIndex < 0 &&
        !el.closest('[role="toolbar"],[role="tablist"],[role="group"]')
      )
        warn("focus", "Check keyboard reachability");
      if (
        !el.textContent?.trim() &&
        !el.getAttribute("aria-label") &&
        !el.getAttribute("aria-labelledby") &&
        !el.closest("label") &&
        !el.matches("input[type=submit]") &&
        !el.querySelector("img[alt]") &&
        !(el as HTMLInputElement).labels?.length
      )
        warn("label", "Check the accessible name");
    }
    const style = getComputedStyle(el);
    if (
      el.scrollWidth > el.clientWidth + 1 &&
      style.overflowX === "hidden" &&
      style.textOverflow !== "ellipsis"
    )
      warn("clip", "Check hidden horizontal overflow");
  });
  if (document.fonts.status === "loading")
    findings.push({
      rule: "font",
      path: "$",
      severity: "warning",
      message: "Await document.fonts.ready",
    });
  return findings;
}
