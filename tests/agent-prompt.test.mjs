// The AI agent install prompt has ONE source: buildAgentPrompt in src/docs/agent-prompt.ts. Every copy of the default
// prompt (the READMEs, the MCP data, llms.txt) is generated from it; this fails when a copy drifts or when a second,
// hand-written copy appears. Fix a README: pnpm agent-prompt. Fix the MCP data: pnpm build.
// Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { READMES, defaultPrompt, synced } from "../scripts/sync-agent-prompt.mjs";
import {
  AGENT_INSTALLS, AGENT_MATERIALS, AGENT_PALETTES, AGENT_PROJECTS, AGENT_SOUNDS, AGENT_TARGETS,
  AGENT_PROMPT, DEFAULT_AGENT_CONFIG, buildAgentPrompt,
} from "../src/docs/agent-prompt.ts";

const root = join(import.meta.dirname, "..");
const prompt = defaultPrompt();

// ---- copies of the default prompt do not drift

for (const file of READMES) {
  test(`${file.split("/").slice(-2).join("/")} has the current agent prompt`, () => {
    const readme = readFileSync(file, "utf8");
    assert.equal(readme, synced(readme, prompt));
  });
}

test("AGENT_PROMPT is the default configuration", () => {
  assert.equal(AGENT_PROMPT, buildAgentPrompt(DEFAULT_AGENT_CONFIG));
  assert.equal(AGENT_PROMPT, prompt);
});

test("the MCP data (overview = llms.txt, install = llms-full.txt) carries the default prompt", () => {
  const data = JSON.parse(readFileSync(join(root, "packages/cozy-ui-mcp/data.json"), "utf8"));
  assert.ok(data.overview.includes(prompt), "data.json overview is out of date. Run: pnpm build");
  assert.ok(data.install.includes(prompt), "data.json install is out of date. Run: pnpm build");
});

test("prerender builds llms.txt from the module, and the docs pages import it", () => {
  assert.ok(readFileSync(join(root, "scripts/prerender.mjs"), "utf8").includes("AGENT_PROMPT"));
  assert.ok(readFileSync(join(root, "src/entry-server.tsx"), "utf8").includes('"@/docs/agent-prompt"'));
  assert.ok(readFileSync(join(root, "src/docs/site/AgentPrompt.tsx"), "utf8").includes("agent-prompt"));
  const configurator = readFileSync(join(root, "src/docs/site/AgentPromptConfigurator.tsx"), "utf8");
  assert.ok(configurator.includes("buildAgentPrompt(config)"), "the landing configurator generates its text from the template");
  assert.ok(readFileSync(join(root, "src/docs/pages/Home.tsx"), "utf8").includes("<AgentPromptConfigurator"), "the landing page shows the configurator");
});

test("no hand-written second copy of the prompt exists in the sources", () => {
  const generated = new Set(["README.md", "packages/cozy-ui/README.md", "packages/cozy-ui-mcp/data.json", "tests/agent-prompt.test.mjs"]);
  const hits = [];
  const walk = (dir) => {
    for (const name of readdirSync(dir)) {
      if (["node_modules", ".git", "dist", "dist-ssr", ".claude", "public", "workers", "video"].includes(name)) continue;
      const path = join(dir, name);
      const rel = path.slice(root.length + 1);
      if (statSync(path).isDirectory()) { walk(path); continue; }
      if (!/\.(md|ts|tsx|mjs|json|html)$/.test(name) || generated.has(rel) || rel === "src/docs/agent-prompt.ts") continue;
      if (readFileSync(path, "utf8").includes("Install Cozy UI in this project.")) hits.push(rel);
    }
  };
  for (const dir of ["src", "scripts", "packages", "tests"]) if (existsSync(join(root, dir))) walk(join(root, dir));
  assert.deepEqual(hits, [], "the prompt text belongs to src/docs/agent-prompt.ts only");
});

// ---- buildAgentPrompt

const build = (over) => buildAgentPrompt({ ...DEFAULT_AGENT_CONFIG, ...over });

test("the default prompt names every install path and the exact commands", () => {
  for (const s of [
    "components.json",
    "npx shadcn@latest add Cozy-UI-Framework/cozy-ui/cozy-theme Cozy-UI-Framework/cozy-ui/button",
    "@0xtrou/cozy-ui/fonts.css", "@0xtrou/cozy-ui/styles.css", "@0xtrou/cozy-ui/cozy.css",
    "https://unpkg.com/@0xtrou/cozy-ui/dist/cozy.css",
    "data-palette", "<Toaster />",
    "claude mcp add cozy-ui -- npx -y @0xtrou/cozy-ui-mcp",
    "UI layer only: app state, game logic and art direction stay outside the kit",
    "Do not invent component props",
  ]) assert.ok(prompt.includes(s), `missing: ${s}`);
});

test("no combination has a fenced block, and the same config gives the same text", () => {
  let n = 0;
  for (const target of AGENT_TARGETS) for (const material of AGENT_MATERIALS) for (const palette of AGENT_PALETTES)
    for (const project of AGENT_PROJECTS) for (const install of AGENT_INSTALLS) for (const sound of AGENT_SOUNDS) {
      const cfg = { target, material, palette, project, install, sound };
      const text = buildAgentPrompt(cfg);
      assert.ok(!text.includes("```"), JSON.stringify(cfg));
      assert.equal(text, buildAgentPrompt({ ...cfg }));
      assert.ok(text.includes("claude mcp add cozy-ui"), JSON.stringify(cfg));
      n++;
    }
  assert.equal(n, 5 * 3 * 6 * 2 * 4 * 2);
});

test("material: plastic is the default with no attribute, glass and paper set data-material", () => {
  const plastic = build({ material: "plastic", palette: "lotus" });
  assert.match(plastic, /Material: Plastic, the default\. Add no data-material attribute/);
  assert.ok(!plastic.includes('Set data-material="'));
  const glass = build({ material: "glass" });
  assert.ok(glass.includes('Set data-material="glass"') && glass.includes("Liquid Glass") && !glass.includes('Set data-material="paper"'));
  const paper = build({ material: "paper" });
  assert.ok(paper.includes('Set data-material="paper"') && paper.includes("paper.css") && !paper.includes('Set data-material="glass"'));
  // the generic default shows all three
  for (const s of ['data-material="glass"', 'data-material="paper"', "plastic is the default (no attribute)"]) assert.ok(prompt.includes(s), s);
});

test("palette: auto adds no attribute, a named palette is set", () => {
  for (const palette of AGENT_PALETTES.filter((p) => p !== "auto")) assert.ok(build({ palette, material: "glass" }).includes(`Set data-palette="${palette}"`), palette);
  assert.match(build({ palette: "auto", material: "paper" }), /Palette: auto\. Add no data-palette attribute/);
});

test("project: a new project owns the page, an existing one never touches body or fonts", () => {
  const fresh = build({ project: "new" });
  assert.ok(fresh.includes("body { background: var(--cz-page); color: var(--cz-text); font-family: var(--cz-font-family); }"));
  assert.ok(fresh.includes("NEW project"));
  for (const material of AGENT_MATERIALS) {
    const existing = build({ project: "existing", material });
    assert.ok(!existing.includes("body { background"), material);
    assert.ok(existing.includes("EXISTING project") && existing.includes("wrapper"), material);
    assert.ok(existing.includes("Do NOT change body, html, global styles or fonts"), material);
  }
});

test("palette scoping claim is backed by the CSS: [data-palette] is a plain attribute selector, not :root only", () => {
  const css = readFileSync(join(root, "src/styles/tokens.css"), "utf8");
  assert.ok(/^\[data-palette="village"\] \{/m.test(css));
  assert.ok(build({ project: "existing", palette: "river" }).includes("On a wrapper these attributes change only what is inside it"));
});

test("baseline: build and test scripts before and after, only scripts that exist, no tsc fallback without tsconfig", () => {
  for (const s of ['the "build" and "test" scripts', "only those that exist in package.json", "Never invent a script", "with no tsconfig.json skip the type check", "report a failure as caused by this install only if it is new"])
    assert.ok(prompt.includes(s), s);
});

test("monorepo, overwrite and server-component rules are in the prompt", () => {
  for (const s of ["Monorepo", "workspace package that owns the app", "do not pass --overwrite", "On a conflict, stop and ask me", 'check before you add any "use client"'])
    assert.ok(prompt.includes(s), s);
});

test('the "use client" claims match the build: package components carry it, registry sources do not', () => {
  const vite = readFileSync(join(root, "vite.lib.config.ts"), "utf8");
  assert.ok(vite.includes("\"use client\"") && vite.includes('includes("components/")'), "the package banner adds use client to components/");
  const button = readFileSync(join(root, "src/components/ui/button.tsx"), "utf8");
  assert.ok(!button.includes("use client"), "the copied source has no directive, so the prompt tells the agent to check");
});

test("install: a fixed method keeps only its own path; css cannot serve a spatial target", () => {
  const css = build({ install: "css" });
  assert.ok(css.includes("unpkg.com") && !css.includes("npx shadcn@latest add Cozy-UI-Framework/cozy-ui/cozy-theme") && !css.includes("Install @0xtrou/cozy-ui."));
  const npm = build({ install: "npm" });
  assert.ok(npm.includes("Install @0xtrou/cozy-ui.") && !npm.includes("unpkg.com"));
  const shadcn = build({ install: "shadcn" });
  assert.ok(shadcn.includes("cozy-theme") && !shadcn.includes("unpkg.com") && !shadcn.includes("Install @0xtrou/cozy-ui."));
  assert.ok(build({ install: "css", target: "vr-ar" }).includes("CSS only cannot serve a 3D / VR / AR target"));
});

test("target: spatial targets install the peers and name the spatial components", () => {
  for (const target of ["3d", "vr-ar"]) {
    const t = build({ target, install: "npm" });
    assert.ok(t.includes("three, @react-three/fiber and @react-three/xr") && t.includes("SpatialProvider"), target);
  }
  assert.ok(build({ target: "vr-ar" }).includes("SpatialA11yMirror"));
  assert.ok(build({ target: "web-game" }).includes("GameShell"));
  assert.ok(build({ target: "simulation" }).includes("TimeSeriesChart"));
});

test("sound: on wraps the app in CozySoundProvider, off does not", () => {
  const on = build({ sound: "on" });
  assert.ok(on.includes("<CozySoundProvider>") && on.includes('import { CozySoundProvider } from "@0xtrou/cozy-ui"') && on.includes('"@/components/ui/sound"'));
  assert.ok(!build({ sound: "off" }).includes("Sound is on"));
  // the name and the import path exist in the kit
  assert.ok(readFileSync(join(root, "src/components/ui/sound.tsx"), "utf8").includes("function CozySoundProvider"));
  const registry = JSON.parse(readFileSync(join(root, "registry.json"), "utf8"));
  assert.ok(registry.items.find((i) => i.name === "sound").files.some((f) => f.path === "src/components/ui/sound.tsx"));
});
