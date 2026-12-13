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
  AGENT_EXTRAS, AGENT_MATERIALS, AGENT_PALETTES, AGENT_SURFACES,
  AGENT_PROCEDURE, AGENT_PROMPT, DEFAULT_AGENT_SELECTION, buildAgentPrompt,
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

test("AGENT_PROMPT is the default selection (everything ticked)", () => {
  assert.equal(AGENT_PROMPT, buildAgentPrompt(DEFAULT_AGENT_SELECTION));
  assert.equal(AGENT_PROMPT, prompt);
});

test("the MCP data (overview = llms.txt, install = llms-full.txt) carries the default prompt and the procedure", () => {
  const data = JSON.parse(readFileSync(join(root, "packages/goozz-ui-mcp/data.json"), "utf8"));
  for (const part of [prompt, AGENT_PROCEDURE.trim()]) {
    assert.ok(data.overview.includes(part), "data.json overview is out of date. Run: pnpm build");
    assert.ok(data.install.includes(part), "data.json install is out of date. Run: pnpm build");
  }
});

test("prerender builds llms.txt from the module, and the docs pages import it", () => {
  assert.ok(readFileSync(join(root, "scripts/prerender.mjs"), "utf8").includes("AGENT_PROMPT"));
  assert.ok(readFileSync(join(root, "src/entry-server.tsx"), "utf8").includes('"@/docs/agent-prompt"'));
  assert.ok(readFileSync(join(root, "src/docs/site/AgentPrompt.tsx"), "utf8").includes("agent-prompt"));
  const configurator = readFileSync(join(root, "src/docs/site/AgentPromptConfigurator.tsx"), "utf8");
  assert.ok(configurator.includes("buildAgentPrompt(selection)"), "the landing configurator generates its text from the template");
  assert.ok(readFileSync(join(root, "src/docs/pages/Home.tsx"), "utf8").includes("<AgentPromptConfigurator"), "the landing page shows the configurator");
});

test("no hand-written second copy of the prompt exists in the sources", () => {
  const generated = new Set(["README.md", "packages/goozz-ui/README.md", "packages/goozz-ui-mcp/data.json", "tests/agent-prompt.test.mjs"]);
  const hits = [];
  const walk = (dir) => {
    for (const name of readdirSync(dir)) {
      if (["node_modules", ".git", "dist", "dist-ssr", ".claude", "public", "workers", "video"].includes(name)) continue;
      const path = join(dir, name);
      const rel = path.slice(root.length + 1);
      if (statSync(path).isDirectory()) { walk(path); continue; }
      if (!/\.(md|ts|tsx|mjs|json|html)$/.test(name) || generated.has(rel) || rel === "src/docs/agent-prompt.ts") continue;
      if (readFileSync(path, "utf8").includes("Install Goozz UI in this project.")) hits.push(rel);
    }
  };
  for (const dir of ["src", "scripts", "packages", "tests"]) if (existsSync(join(root, dir))) walk(join(root, dir));
  assert.deepEqual(hits, [], "the prompt text belongs to src/docs/agent-prompt.ts only");
});

// ---- buildAgentPrompt

const lines = (text) => text.split("\n").filter((l) => l.trim() !== "");
const all = DEFAULT_AGENT_SELECTION;

test("the prompt is short and always carries the rules, the docs URL and the scope", () => {
  for (const sel of [all, { materials: ["paper"] }, { extras: [] }, { surfaces: [], materials: [], palettes: [], extras: [] }]) {
    const text = buildAgentPrompt(sel);
    assert.ok(lines(text).length <= 15, `${lines(text).length} lines`);
    assert.ok(!text.includes("```"));
    assert.equal(text, buildAgentPrompt({ ...sel }), "pure");
    for (const s of [
      "https://framework.solo.engineer/goozz-ui/llms.txt",
      "Do not change existing global styles",
      "data-material on the section that uses it",
      "Do not overwrite a file that was customized locally. On a conflict, stop and ask me.",
      "Run the project's build and tests before installing and after, and report only new failures",
      "UI layer only: app state, game logic and art direction stay outside the kit",
      "Do not invent props",
      "npm package, shadcn registry or CSS only", "new or an existing project", "monorepo",
    ]) assert.ok(text.includes(s), `missing: ${s}`);
  }
});

test("all ticked: no restriction, and nothing is enumerated", () => {
  assert.equal(buildAgentPrompt(), prompt);
  assert.equal((prompt.match(/no restriction/g) ?? []).length, 4);
  for (const s of ["Do not use", "Do not set up", "Plastic", "Paper", "Village", "data-material=", "data-palette=", "claude mcp add", "npm install"])
    assert.ok(!prompt.includes(s), `must not enumerate defaults: ${s}`);
});

test("one material only: it is listed, the others are 'do not use'", () => {
  for (const m of AGENT_MATERIALS) {
    const text = buildAgentPrompt({ materials: [m] });
    const line = lines(text).find((l) => l.startsWith("- Materials:"));
    const names = { plastic: "Plastic", glass: "Liquid Glass", paper: "Paper" };
    assert.ok(line.startsWith(`- Materials: ${names[m]}. Do not use: `), line);
    for (const other of AGENT_MATERIALS.filter((x) => x !== m)) assert.ok(line.includes(names[other]) && line.indexOf(names[other]) > line.indexOf("Do not use"), line);
    assert.equal((text.match(/no restriction/g) ?? []).length, 3, "the other three groups stay unrestricted");
  }
});

test("surfaces and palettes list the chosen ones and exclude the rest", () => {
  const text = buildAgentPrompt({ surfaces: ["web-app", "web-game"], palettes: ["lantern"] });
  assert.ok(text.includes("- Surfaces: Web app, Web game. Do not use: Simulation, 3D, VR / AR."));
  assert.ok(text.includes("- Palettes: Lantern. Do not use: Village, Meadow, Lotus, River."));
  assert.ok(buildAgentPrompt({ surfaces: [] }).includes("Surfaces: none chosen"));
  assert.ok(buildAgentPrompt({ materials: [] }).includes("Do not set data-material"));
  assert.ok(buildAgentPrompt({ palettes: [] }).includes("Do not set data-palette"));
});

test("extras off: sound and the MCP server are 'do not set up'", () => {
  assert.ok(buildAgentPrompt({ extras: [] }).includes("- Extras: none chosen. Do not set up UI sound or the MCP server."));
  assert.ok(buildAgentPrompt({ extras: ["sound"] }).includes("- Extras: UI sound. Do not set up: MCP server."));
  assert.ok(buildAgentPrompt({ extras: ["mcp"] }).includes("- Extras: MCP server. Do not set up: UI sound."));
});

test("every ticked option has a label (the selection model covers the configurator)", () => {
  assert.deepEqual([AGENT_SURFACES.length, AGENT_MATERIALS.length, AGENT_PALETTES.length, AGENT_EXTRAS.length], [5, 3, 5, 2]);
});

// ---- the procedure the prompt points to (llms.txt)

test("the procedure keeps the detail the short prompt dropped", () => {
  for (const s of [
    "components.json",
    "npx shadcn@latest add goozz-ui/goozz-ui/goozz-theme goozz-ui/goozz-ui/button",
    "@0xtrou/goozz-ui/fonts.css", "@0xtrou/goozz-ui/styles.css", "@0xtrou/goozz-ui/goozz.css",
    "https://unpkg.com/@0xtrou/goozz-ui/dist/goozz.css",
    "<Toaster />", "claude mcp add goozz-ui -- npx -y @0xtrou/goozz-ui-mcp",
    'data-material="glass"', 'data-material="paper"', "Plastic is the default (no attribute)",
    "New project (the kit owns the page)", "body { background: var(--gz-page); color: var(--gz-text); font-family: var(--gz-font-family); }",
    "Existing project: do NOT change body, html, global styles or fonts",
    'the "build" and "test" scripts', "only those that exist in package.json", "Never invent a script",
    "with no tsconfig.json skip the type check", "report a failure as caused by this install only if it is new",
    "Monorepo", "workspace package that owns the app",
    "do not pass --overwrite", "On a conflict, stop and ask",
    'check before you add any "use client"',
    "<GoozzSoundProvider>", 'import { GoozzSoundProvider } from "@0xtrou/goozz-ui"', '"@/components/ui/sound"',
    "three, @react-three/fiber and @react-three/xr",
  ]) assert.ok(AGENT_PROCEDURE.includes(s), `missing: ${s}`);
  assert.ok(!AGENT_PROCEDURE.includes("```"));
});

test("the claims of the procedure match the code", () => {
  const css = readFileSync(join(root, "src/styles/tokens.css"), "utf8");
  assert.ok(/^\[data-palette="village"\] \{/m.test(css), "palette is a plain attribute selector, so it works on a wrapper");
  const vite = readFileSync(join(root, "vite.lib.config.ts"), "utf8");
  assert.ok(vite.includes('"use client"') && vite.includes('includes("components/")'), "the package banner adds use client to components/");
  assert.ok(!readFileSync(join(root, "src/components/ui/button.tsx"), "utf8").includes("use client"), "the registry source has no directive");
  assert.ok(readFileSync(join(root, "src/components/ui/sound.tsx"), "utf8").includes("function GoozzSoundProvider"));
  const registry = JSON.parse(readFileSync(join(root, "registry.json"), "utf8"));
  assert.ok(registry.items.find((i) => i.name === "sound").files.some((f) => f.path === "src/components/ui/sound.tsx"));
  assert.ok(readFileSync(join(root, "src/lib.css"), "utf8").includes(":where(body)"), "styles.css has a zero-specificity body baseline");
  assert.ok(!readFileSync(join(root, "public/r/goozz.css"), "utf8").includes(":where(body)"), "goozz.css sets nothing on body");
});
