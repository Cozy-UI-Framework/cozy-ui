// The AI agent install prompt: ONE template, `buildAgentPrompt(config)`. Dependency-free (the tests, the
// READMEs' sync script and prerender load it without node_modules).
// Copies of the default prompt (DEFAULT_AGENT_CONFIG) are generated, never edited by hand:
//   README.md and packages/cozy-ui/README.md  node scripts/sync-agent-prompt.mjs
//   llms.txt, llms-full.txt, packages/cozy-ui-mcp/data.json  scripts/prerender.mjs (pnpm build)
//   the docs pages and the landing configurator  import this module
// tests/agent-prompt.test.mjs fails when a copy drifts.

export const AGENT_TARGETS = ["web-app", "web-game", "simulation", "3d", "vr-ar"] as const;
export const AGENT_MATERIALS = ["plastic", "glass", "paper"] as const;
export const AGENT_PALETTES = ["auto", "village", "meadow", "lotus", "river", "lantern"] as const;
export const AGENT_PROJECTS = ["new", "existing"] as const;
export const AGENT_INSTALLS = ["auto", "npm", "shadcn", "css"] as const;
export const AGENT_SOUNDS = ["on", "off"] as const;

export type AgentTarget = (typeof AGENT_TARGETS)[number];
export type AgentMaterial = (typeof AGENT_MATERIALS)[number];
export type AgentPalette = (typeof AGENT_PALETTES)[number];
export type AgentProject = (typeof AGENT_PROJECTS)[number];
export type AgentInstall = (typeof AGENT_INSTALLS)[number];
export type AgentSound = (typeof AGENT_SOUNDS)[number];

export type AgentPromptConfig = {
  target: AgentTarget;
  material: AgentMaterial;
  palette: AgentPalette;
  project: AgentProject;
  install: AgentInstall;
  sound: AgentSound;
};

/** What the READMEs, llms.txt and the MCP data carry. "existing" is the safe default: it never touches global styles. */
export const DEFAULT_AGENT_CONFIG: AgentPromptConfig = {
  target: "web-app", material: "plastic", palette: "auto", project: "existing", install: "auto", sound: "off",
};

export const AGENT_TARGET_LABELS: Record<AgentTarget, string> = {
  "web-app": "Web app", "web-game": "Web game", simulation: "Simulation", "3d": "3D scene", "vr-ar": "VR / AR",
};

const REGISTRY = "Cozy-UI-Framework/cozy-ui";
const SPATIAL_TARGETS: AgentTarget[] = ["3d", "vr-ar"];

const TARGET_LINE: Record<AgentTarget, string> = {
  "web-app": "Target: a web app. Use the core components (Button, Card, Dialog, Input, …).",
  "web-game": "Target: a web game. Use the Game Kit (GameShell, Inventory, …) for HUD and menus; the game itself stays outside the kit.",
  simulation: "Target: a simulation. Use the simulation controls (Knob, Gauge, StatusIndicator, TimeSeriesChart, SelectionProvider); the simulation itself stays outside the kit.",
  "3d": "Target: a 3D scene (React Three Fiber). Use Cozy Spatial (SpatialProvider, SpatialButton, SpatialPanel, SpatialGauge, SpatialLabel) for in-scene UI.",
  "vr-ar": "Target: a VR / AR scene (React Three Fiber + WebXR). Use Cozy Spatial (SpatialProvider, SpatialA11yMirror, SpatialButton, SpatialPanel, SpatialGauge, SpatialLabel) for in-scene UI.",
};

function isSpatial(c: AgentPromptConfig) { return SPATIAL_TARGETS.includes(c.target); }

function intro(c: AgentPromptConfig): string[] {
  return [
    "Install Cozy UI in this project. Cozy UI is an MIT React UI kit for 2D apps, web games, simulations, and 3D / VR / AR scenes (Cozy Spatial), with shadcn/ui component APIs, built on Radix UI. Docs: https://framework.solo.engineer/cozy-ui/ (plain text: https://framework.solo.engineer/cozy-ui/llms.txt). Do the steps in order. Use the project's package manager (from the lock file: pnpm, yarn, bun or npm) for every install. Do not change unrelated code.",
    "Cozy UI is the UI layer only: app state, game logic and art direction stay outside the kit (data in, events out). Do not invent component props; use documented components, tokens and APIs, and look them up in the docs or the MCP server (step 8).",
    TARGET_LINE[c.target],
    c.project === "new"
      ? "This is a NEW project: the kit may own the page."
      : "This is an EXISTING project: keep the app's own design system, and do not change its body, global styles or fonts.",
  ];
}

function step1(): string[] {
  return [
    "1. Detect the stack and take a baseline, before you change anything.",
    "   - Read package.json, the lock file and the config files, then tell me: the React version (\"react\" in package.json) or \"no React\"; the framework or bundler (Next.js App Router or Pages Router, Vite, Remix / React Router, Astro, other); Tailwind CSS v4 (yes if \"tailwindcss\" is version 4 or later, or a CSS file has @import \"tailwindcss\"); shadcn/ui (yes if components.json exists).",
    "   - Monorepo (pnpm-workspace.yaml, \"workspaces\" in package.json, turbo.json or nx.json): find the workspace package that owns the app. Run every command and install there, with the workspace's package manager, not at the root.",
    "   - Baseline: run the \"build\" and \"test\" scripts, and the \"typecheck\" script, but only those that exist in package.json. If there is no typecheck script but tsconfig.json exists, run npx tsc --noEmit; with no tsconfig.json skip the type check (do not add TypeScript). Never invent a script. Run each once, non-interactively (no watch mode). Write down what passes and what already fails.",
  ];
}

const PATH_A = (c: AgentPromptConfig) => `A. shadcn registry: components.json exists AND Tailwind CSS v4 is used.${c.install === "shadcn" ? "" : " The source is copied into the repo."}`;

function step2(c: AgentPromptConfig): string[] {
  if (c.install === "auto") {
    return [
      "2. Pick exactly one path and tell me which and why:",
      "   - " + PATH_A(c),
      "   - B. npm package: React 18 or 19, every other React case (no Tailwind, Tailwind v3, or no components.json).",
      "   - C. CSS only: no React (Vue, Svelte, plain HTML, server templates).",
      "   If React is older than 18, stop and tell me.",
      ...(isSpatial(c) ? ["   Cozy Spatial needs React, so for a 3D / VR / AR target use A or B, not C."] : []),
    ];
  }
  const req = {
    npm: "B. npm package: React 18 or 19.",
    shadcn: PATH_A(c),
    css: "C. CSS only: no React needed.",
  }[c.install];
  return [
    `2. I asked for one path: ${req} Use it. If the project does not meet its requirement (or React is older than 18), stop and tell me instead of switching path.`,
    ...(isSpatial(c) && c.install === "css" ? ["   Cozy Spatial needs React, so CSS only cannot serve a 3D / VR / AR target: stop and tell me."] : []),
  ];
}

function spatialA() { return `Also add ${REGISTRY}/spatial-button (and spatial-gauge, spatial-label, spatial-panel as needed).`; }

function step3(c: AgentPromptConfig): string[] {
  const out = ["3. Install. Never overwrite a file that differs from the registry or package version: do not pass --overwrite or answer yes to an overwrite prompt. On a conflict, stop and ask me."];
  const paths = c.install === "auto" ? ["A", "B", "C"] : [{ npm: "B", shadcn: "A", css: "C" }[c.install]];
  if (paths.includes("A")) {
    out.push(
      `   - A. Run: npx shadcn@latest add ${REGISTRY}/cozy-theme ${REGISTRY}/button`,
      "     (Cozy UI is a shadcn GitHub Registry: no components.json registries config needed.)",
      "     Then install @fontsource/nunito.",
    );
    if (isSpatial(c)) out.push(`     ${spatialA()}`);
    else if (c.target === "web-game") out.push(`     For the Game Kit, add ${REGISTRY}/game-shell (and inventory as needed).`);
    else if (c.target === "simulation") out.push(`     For simulation controls, add ${REGISTRY}/selection-core ${REGISTRY}/knob ${REGISTRY}/gauge ${REGISTRY}/status-indicator ${REGISTRY}/time-series-chart as needed.`);
    else out.push(`     Only if the project has 3D / VR / AR scenes: ${spatialA().replace("Also add", "also add")}`);
  }
  if (paths.includes("B")) {
    out.push("   - B. Install @0xtrou/cozy-ui.");
    if (isSpatial(c)) out.push("     Also install the optional peers of @0xtrou/cozy-ui/spatial: three, @react-three/fiber and @react-three/xr.");
    else out.push("     Only if the project has 3D / VR / AR scenes: also install the optional peers of @0xtrou/cozy-ui/spatial: three, @react-three/fiber and @react-three/xr.");
  }
  if (paths.includes("C")) out.push("   - C. Nothing to install.");
  return out;
}

function step4(c: AgentPromptConfig): string[] {
  const paths = c.install === "auto" ? ["A", "B", "C"] : [{ npm: "B", shadcn: "A", css: "C" }[c.install]];
  const existing = c.project === "existing";
  const out = [existing
    ? "4. Add the styles once, next to the app's other global imports. Do NOT change body, html, global styles or fonts, and do not remove the app's own CSS."
    : "4. Add the styles once, at the app root."];
  if (paths.includes("A")) {
    out.push(
      existing
        ? "   - A. In the global CSS file that imports Tailwind (for example app/globals.css or src/index.css), put these @import lines with the file's other @imports, at the top (CSS needs @import first, so the app's own :root variables come later and keep their values; cozy.css also defines shadcn-style variables such as --background and --primary):"
        : "   - A. In the global CSS file that imports Tailwind (for example app/globals.css or src/index.css), after the shadcn theme variables:",
      "       @import \"@fontsource/nunito/400.css\";",
      "       @import \"@fontsource/nunito/200.css\";",
      "       @import \"<relative path to the cozy.css the CLI wrote, usually styles/cozy.css>\";",
    );
  }
  if (paths.includes("B")) {
    out.push(
      "   - B. In the root entry file (Next.js App Router: app/layout.tsx; Pages Router: pages/_app.tsx; Vite: src/main.tsx; Remix / React Router: app/root.tsx):",
      "       import \"@0xtrou/cozy-ui/fonts.css\";",
      "       import \"@0xtrou/cozy-ui/styles.css\";",
      "     If Tailwind CSS v4 is used, import \"@0xtrou/cozy-ui/cozy.css\" instead of \"@0xtrou/cozy-ui/styles.css\", so utilities are not shipped twice.",
    );
    if (existing) out.push("     styles.css also sets a zero-specificity baseline on body (margin, background, colour, font); the app's own body rules win, but check that the page does not shift. cozy.css sets nothing on body.");
  }
  if (paths.includes("C")) {
    out.push(
      "   - C. In the <head> of the main HTML template:",
      "       <link rel=\"stylesheet\" href=\"https://unpkg.com/@0xtrou/cozy-ui/dist/fonts.css\" />",
      "       <link rel=\"stylesheet\" href=\"https://unpkg.com/@0xtrou/cozy-ui/dist/cozy.css\" />",
    );
  }
  if (existing) {
    out.push(
      "   Do not set a global body background, colour or font-family. Scope the kit instead: render Cozy UI inside one wrapper element (the section, panel or screen that uses it), and put the look of step 5 on that wrapper.",
    );
  } else {
    out.push(
      "   In every path, give the page the kit's background and type in the global CSS (this is a new project, so the kit owns the page):",
      "       body { background: var(--cz-page); color: var(--cz-text); font-family: var(--cz-font-family); }",
    );
  }
  return out;
}

function step5(c: AgentPromptConfig): string[] {
  const where = c.project === "existing"
    ? "on the wrapper from step 4 (or on <html> only if I want the whole page to change)"
    : "on <html> (or on one section)";
  const out: string[] = [];
  const generic = c.material === "plastic" && c.palette === "auto";
  if (generic) {
    out.push(
      `5. Material and palette (only if I asked for one). Set the attributes ${where}.`,
      "   - Material, with data-material: plastic is the default (no attribute); data-material=\"glass\" is Liquid Glass; data-material=\"paper\" is Paper, a coloured-pencil look.",
      "   - Palette, with data-palette: village, meadow, lotus, river or lantern (dark). With no attribute the page follows the system: Village in light mode, Lantern in dark mode.",
    );
  } else {
    out.push(`5. Material and palette. Set the attributes ${where}.`);
    out.push(c.material === "plastic"
      ? "   - Material: Plastic, the default. Add no data-material attribute."
      : `   - Material: ${c.material === "glass" ? "Liquid Glass" : "Paper"}. Set data-material="${c.material}".`);
    out.push(c.palette === "auto"
      ? "   - Palette: auto. Add no data-palette attribute (Village in light mode, Lantern in dark mode, following the system)."
      : `   - Palette: ${c.palette}. Set data-palette="${c.palette}".`);
  }
  if (c.material === "glass" || generic) {
    out.push("   Glass is clear, so put it over a colourful background: add class cz-glass-backdrop to the section if there is none.");
  }
  if (c.material === "paper" || generic) {
    out.push("   Paper is a CSS skin, included in cozy.css (paths A and C). On path B with styles.css, also import \"@0xtrou/cozy-ui/paper.css\". The drawn-on painter (usePaperPencil from \"@0xtrou/cozy-ui/paper\", npm package only) is optional: skip it unless I ask.");
  }
  out.push(c.project === "existing"
    ? "   On a wrapper these attributes change only what is inside it. On <html> they apply page-wide: ask me before doing that."
    : "   Both attributes also work on a single section, so a page can mix looks.");
  return out;
}

function step6(c: AgentPromptConfig): string[] {
  const out = [
    `6. Verify with one sample. Add one button to ${c.project === "existing" ? "an existing page, inside the wrapper" : "a page"}:`,
  ];
  const paths = c.install === "auto" ? ["A", "B", "C"] : [{ npm: "B", shadcn: "A", css: "C" }[c.install]];
  if (paths.includes("A")) out.push("   - A. import { Button } from \"@/components/ui/button\" (use the \"ui\" alias from components.json), then <Button variant=\"reward\">Harvest</Button>");
  if (paths.includes("B")) out.push("   - B. import { Button } from \"@0xtrou/cozy-ui\", then <Button variant=\"reward\">Harvest</Button>");
  if (paths.includes("C")) out.push("   - C. <button class=\"cz-button cz-button--reward\">Harvest</button>");
  out.push(
    "   If the app uses toast: mount <Toaster /> once at the root (B: import { Toaster, toast } from \"@0xtrou/cozy-ui\"; A: run npx shadcn@latest add Cozy-UI-Framework/cozy-ui/sonner, then import { Toaster } from \"@/components/ui/sonner\" and toast from \"sonner\").",
    "   If the app uses Tooltip: wrap the root in <TooltipProvider> (B: from \"@0xtrou/cozy-ui\"; A: from \"@/components/ui/tooltip\").",
  );
  if (c.sound === "on") {
    out.push("   Sound is on: wrap the app (or just the screen that uses Cozy UI) in <CozySoundProvider> once (B: import { CozySoundProvider } from \"@0xtrou/cozy-ui\"; A: from \"@/components/ui/sound\", which button already installed). Controls inside it play their cues; outside it they stay silent. Pass muted or defaultMuted to start muted, and sound={false} on a control to silence it.");
  }
  out.push(
    "   Server components (Next.js App Router only; skip this on every other framework): check before you add any \"use client\". B: open node_modules/@0xtrou/cozy-ui/dist/components/ui/button.js; if it starts with \"use client\", importing from the package in a server file works. A: check the top of the copied components/ui/button.tsx; if it has no \"use client\", import the copied components, the providers (Toaster, TooltipProvider, CozySoundProvider) and anything with state or handlers only from a file that starts with \"use client\". Name the files you marked.",
  );
  return out;
}

function step7(): string[] {
  return [
    "7. Run the same \"build\", \"test\" and type check scripts as in the baseline (step 1), only those that exist. Compare with the baseline: report a failure as caused by this install only if it is new; list failures that were already there as pre-existing, and do not fix them. Fix any new error you caused.",
  ];
}

function step8(): string[] {
  return [
    "8. Report the path you chose, every file you changed, the baseline versus after results of each script, and anything you skipped. Then suggest the Cozy UI MCP server, so you can look up components and props from the real docs:",
    "   Claude Code: claude mcp add cozy-ui -- npx -y @0xtrou/cozy-ui-mcp",
    "   Cursor, VS Code, Claude Desktop (mcpServers config): \"cozy-ui\": { \"command\": \"npx\", \"args\": [\"-y\", \"@0xtrou/cozy-ui-mcp\"] }",
  ];
}

/** The agent install prompt for this configuration. Pure: same config, same text. No fenced blocks (the READMEs wrap it in one). */
export function buildAgentPrompt(config: Partial<AgentPromptConfig> = {}): string {
  const c: AgentPromptConfig = { ...DEFAULT_AGENT_CONFIG, ...config };
  return [
    ...intro(c), "", ...step1(), "", ...step2(c), "", ...step3(c), "", ...step4(c), "", ...step5(c), "", ...step6(c), "", ...step7(), "", ...step8(),
  ].join("\n");
}

/** The prompt of the default configuration: what the READMEs, llms.txt and the MCP data carry. */
export const AGENT_PROMPT = buildAgentPrompt(DEFAULT_AGENT_CONFIG);
