// The AI agent install prompt: ONE template, `buildAgentPrompt(selection)`. Dependency-free (the tests, the READMEs'
// sync script and prerender load it without node_modules).
//
// The prompt is short on purpose. It names what the user chose and leaves the discovery to the agent, which reads
// llms.txt. The detailed install procedure lives in AGENT_PROCEDURE, which prerender writes into llms.txt (and so into
// the MCP data). Copies of the default prompt (everything ticked) are generated, never edited by hand:
//   README.md and packages/cozy-ui/README.md   pnpm agent-prompt
//   llms.txt, llms-full.txt, packages/cozy-ui-mcp/data.json   scripts/prerender.mjs (pnpm build)
//   the docs pages and the landing configurator   import this module
// tests/agent-prompt.test.mjs fails when a copy drifts.

export const AGENT_SURFACES = ["web-app", "web-game", "simulation", "3d", "vr-ar"] as const;
export const AGENT_MATERIALS = ["plastic", "glass", "paper"] as const;
export const AGENT_PALETTES = ["village", "meadow", "lotus", "river", "lantern"] as const;
export const AGENT_EXTRAS = ["sound", "mcp"] as const;

export type AgentSurface = (typeof AGENT_SURFACES)[number];
export type AgentMaterial = (typeof AGENT_MATERIALS)[number];
export type AgentPalette = (typeof AGENT_PALETTES)[number];
export type AgentExtra = (typeof AGENT_EXTRAS)[number];

/** What the user ticked. A missing group counts as fully ticked. */
export type AgentSelection = {
  surfaces: readonly AgentSurface[];
  materials: readonly AgentMaterial[];
  palettes: readonly AgentPalette[];
  extras: readonly AgentExtra[];
};

/** Everything ticked: "no restriction, discover it yourself". What the READMEs, llms.txt and the MCP data carry. */
export const DEFAULT_AGENT_SELECTION: AgentSelection = {
  surfaces: AGENT_SURFACES, materials: AGENT_MATERIALS, palettes: AGENT_PALETTES, extras: AGENT_EXTRAS,
};

export const AGENT_LABELS: Record<AgentSurface | AgentMaterial | AgentPalette | AgentExtra, string> = {
  "web-app": "Web app", "web-game": "Web game", simulation: "Simulation", "3d": "3D", "vr-ar": "VR / AR",
  plastic: "Plastic", glass: "Liquid Glass", paper: "Paper",
  village: "Village", meadow: "Meadow", lotus: "Lotus", river: "River", lantern: "Lantern",
  sound: "UI sound", mcp: "MCP server",
};

function group<T extends keyof typeof AGENT_LABELS>(title: string, all: readonly T[], chosen: readonly T[], verb: string, none: string): string {
  const picked = all.filter((x) => chosen.includes(x));
  const left = all.filter((x) => !chosen.includes(x));
  if (left.length === 0) return `${title}: no restriction. Decide from the docs and the project.`;
  if (picked.length === 0) return `${title}: ${none}`;
  return `${title}: ${picked.map((x) => AGENT_LABELS[x]).join(", ")}. ${verb}: ${left.map((x) => AGENT_LABELS[x]).join(", ")}.`;
}

/** The agent install prompt for this selection. Pure: same selection, same text. No fenced blocks (the READMEs wrap it in one). */
export function buildAgentPrompt(selection: Partial<AgentSelection> = {}): string {
  const s: AgentSelection = { ...DEFAULT_AGENT_SELECTION, ...selection };
  return [
    "Install Cozy UI in this project, then start working with it. Read https://framework.solo.engineer/cozy-ui/llms.txt first: it has the install procedure, the components, the materials and the palettes.",
    "",
    "What I chose:",
    "- " + group("Surfaces", AGENT_SURFACES, s.surfaces, "Do not use", "none chosen. Install the core only and ask me which surface to build."),
    "- " + group("Materials", AGENT_MATERIALS, s.materials, "Do not use", "none chosen. Do not set data-material."),
    "- " + group("Palettes", AGENT_PALETTES, s.palettes, "Do not use", "none chosen. Do not set data-palette."),
    "- " + group("Extras", AGENT_EXTRAS, s.extras, "Do not set up", "none chosen. Do not set up UI sound or the MCP server."),
    "",
    "You detect the stack, the package manager, the install path (npm package, shadcn registry or CSS only), whether this is a new or an existing project, and whether it is a monorepo.",
    "",
    "Rules:",
    "1. Do not change existing global styles (body, fonts, :root). In an existing app, scope Cozy UI with data-material on the section that uses it.",
    "2. Do not overwrite a file that was customized locally. On a conflict, stop and ask me.",
    "3. Run the project's build and tests before installing and after, and report only new failures as caused by this install.",
    "Cozy UI is the UI layer only: app state, game logic and art direction stay outside the kit. Do not invent props: use documented components, tokens and APIs.",
  ].join("\n");
}

/** The prompt of the default selection: what the READMEs, llms.txt and the MCP data carry. */
export const AGENT_PROMPT = buildAgentPrompt(DEFAULT_AGENT_SELECTION);

/**
 * The detailed install procedure an agent follows after reading the prompt. One text, for every project: written into
 * llms.txt by scripts/prerender.mjs (and so into the MCP data). Plain text, no fenced blocks.
 */
export const AGENT_PROCEDURE = `1. Detect the stack and take a baseline, before you change anything.
   - Read package.json, the lock file and the config files. Note: the React version ("react" in package.json) or "no React"; the framework or bundler (Next.js App Router or Pages Router, Vite, Remix / React Router, Astro, other); Tailwind CSS v4 (yes if "tailwindcss" is version 4 or later, or a CSS file has @import "tailwindcss"); shadcn/ui (yes if components.json exists).
   - Use the project's package manager (from the lock file: pnpm, yarn, bun or npm) for every install.
   - Monorepo (pnpm-workspace.yaml, "workspaces" in package.json, turbo.json or nx.json): find the workspace package that owns the app. Run every command and install there, with the workspace's package manager, not at the root.
   - Baseline: run the "build" and "test" scripts, and the "typecheck" script, but only those that exist in package.json. If there is no typecheck script but tsconfig.json exists, run npx tsc --noEmit; with no tsconfig.json skip the type check (do not add TypeScript). Never invent a script. Run each once, non-interactively (no watch mode). Write down what passes and what already fails.

2. Pick exactly one path and say which and why. If React is older than 18, stop and tell the user.
   - A. shadcn registry: components.json exists AND Tailwind CSS v4 is used. The source is copied into the repo.
   - B. npm package: React 18 or 19, every other React case (no Tailwind, Tailwind v3, or no components.json).
   - C. CSS only: no React (Vue, Svelte, plain HTML, server templates). Cozy Spatial (3D / VR / AR) needs React, so use A or B for it.

3. Install. Never overwrite a file that differs from the registry or package version: do not pass --overwrite or answer yes to an overwrite prompt. On a conflict, stop and ask.
   - A. npx shadcn@latest add Cozy-UI-Framework/cozy-ui/cozy-theme Cozy-UI-Framework/cozy-ui/button (Cozy UI is a shadcn GitHub Registry: no components.json registries config needed). Then install @fontsource/nunito. More components: npx shadcn@latest add Cozy-UI-Framework/cozy-ui/<name>, for example game-shell and inventory (Game Kit), selection-core, knob, gauge, status-indicator and time-series-chart (simulation), spatial-button, spatial-gauge, spatial-label and spatial-panel (3D / VR / AR).
   - B. Install @0xtrou/cozy-ui. For 3D / VR / AR also install the optional peers of @0xtrou/cozy-ui/spatial: three, @react-three/fiber and @react-three/xr.
   - C. Nothing to install.

4. Add the styles once.
   - A. In the global CSS file that imports Tailwind (for example app/globals.css or src/index.css):
       @import "@fontsource/nunito/400.css";
       @import "@fontsource/nunito/200.css";
       @import "<relative path to the cozy.css the CLI wrote, usually styles/cozy.css>";
     New project: after the shadcn theme variables. Existing project: with the file's other @import lines at the top (CSS needs @import first), so the app's own :root variables come later and keep their values; cozy.css also defines shadcn-style variables such as --background and --primary, so check the existing screens afterwards.
   - B. In the root entry file (Next.js App Router: app/layout.tsx; Pages Router: pages/_app.tsx; Vite: src/main.tsx; Remix / React Router: app/root.tsx):
       import "@0xtrou/cozy-ui/fonts.css";
       import "@0xtrou/cozy-ui/styles.css";
     If Tailwind CSS v4 is used, import "@0xtrou/cozy-ui/cozy.css" instead of "@0xtrou/cozy-ui/styles.css", so utilities are not shipped twice. styles.css also sets a zero-specificity baseline on body (margin, background, colour, font): the app's own body rules win, but check that an existing page does not shift. cozy.css sets nothing on body.
   - C. In the <head> of the main HTML template:
       <link rel="stylesheet" href="https://unpkg.com/@0xtrou/cozy-ui/dist/fonts.css" />
       <link rel="stylesheet" href="https://unpkg.com/@0xtrou/cozy-ui/dist/cozy.css" />
   New project (the kit owns the page): give the page the kit's background and type in the global CSS:
       body { background: var(--cz-page); color: var(--cz-text); font-family: var(--cz-font-family); }
   Existing project: do NOT change body, html, global styles or fonts, and keep the app's own design system. Render Cozy UI inside one wrapper element (the section, panel or screen that uses it) and put the look of step 5 on that wrapper.

5. Material and palette (only the ones the user chose). Set the attributes on <html> (new project) or on the wrapper (existing project; on <html> only if the user wants the whole page to change).
   - Materials, with data-material: Plastic is the default (no attribute); data-material="glass" is Liquid Glass; data-material="paper" is Paper, a coloured-pencil look. A page can mix them by section.
   - Palettes, with data-palette: village, meadow, lotus, river or lantern (dark). The rule is a plain attribute selector, so it works on any element, not only <html>. With no attribute the page follows the system: Village in light mode, Lantern in dark mode.
   - Glass is clear, so put it over a colourful background: add class cz-glass-backdrop to the section if there is none.
   - Paper is a CSS skin, included in cozy.css (paths A and C). On path B with styles.css, also import "@0xtrou/cozy-ui/paper.css". The drawn-on painter (usePaperPencil from "@0xtrou/cozy-ui/paper", npm package only) is optional: skip it unless the user asks.

6. Verify with one sample. Add one button to a page (in an existing project, inside the wrapper):
   - A. import { Button } from "@/components/ui/button" (use the "ui" alias from components.json), then <Button variant="reward">Harvest</Button>
   - B. import { Button } from "@0xtrou/cozy-ui", then <Button variant="reward">Harvest</Button>
   - C. <button class="cz-button cz-button--reward">Harvest</button>
   If the app uses toast: mount <Toaster /> once at the root (B: import { Toaster, toast } from "@0xtrou/cozy-ui"; A: run npx shadcn@latest add Cozy-UI-Framework/cozy-ui/sonner, then import { Toaster } from "@/components/ui/sonner" and toast from "sonner").
   If the app uses Tooltip: wrap the root in <TooltipProvider> (B: from "@0xtrou/cozy-ui"; A: from "@/components/ui/tooltip").
   UI sound (only if the user chose it): wrap the app, or just the screen that uses Cozy UI, in <CozySoundProvider> once (B: import { CozySoundProvider } from "@0xtrou/cozy-ui"; A: from "@/components/ui/sound", which button already installed). Controls inside it play their cues; outside it they stay silent. Pass muted or defaultMuted to start muted, and sound={false} on a control to silence it.
   Server components (Next.js App Router only; skip this on every other framework): check before you add any "use client". B: open node_modules/@0xtrou/cozy-ui/dist/components/ui/button.js; if it starts with "use client", importing from the package in a server file works. A: check the top of the copied components/ui/button.tsx; if it has no "use client", import the copied components, the providers (Toaster, TooltipProvider, CozySoundProvider) and anything with state or handlers only from a file that starts with "use client". Name the files you marked.

7. Run the same "build", "test" and type check scripts as in the baseline (step 1), only those that exist. Compare with the baseline: report a failure as caused by this install only if it is new; list failures that were already there as pre-existing, and do not fix them. Fix any new error you caused.

8. Report the path you chose, every file you changed, the baseline versus after results of each script, and anything you skipped. Then, if the user chose the MCP server, set it up so you can look up components and props from the real docs:
   Claude Code: claude mcp add cozy-ui -- npx -y @0xtrou/cozy-ui-mcp
   Cursor, VS Code, Claude Desktop (mcpServers config): "cozy-ui": { "command": "npx", "args": ["-y", "@0xtrou/cozy-ui-mcp"] }`;
