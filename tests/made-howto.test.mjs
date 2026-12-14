// "How to use Goozz": every command, import and attribute in the samples is a real export or value. Dependency-free.
// Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { AGENT_MATERIALS, AGENT_PALETTES } from "../src/docs/agent-prompt.ts";
import { DEEPER, installPaths, QUEST_STEPS, SAMPLES } from "../src/docs/made/howto.ts";
import { TINT_DEFAULT_SENTENCE } from "../packages/goozz-ui-icons/src/roles.ts";

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const root = read("src/index.ts");
const uiFiles = [...root.matchAll(/export \* from "\.\/(components\/ui\/[^"]+)"/g)].map((m) => read(`src/${m[1]}.tsx`));
const uiSource = uiFiles.join("\n");
const iconIndex = read("packages/goozz-ui-icons/src/react/index.ts");
const exportedFromUi = (name) => new RegExp(`export (?:async )?(?:function|const|type|interface) ${name}\\b|export (?:type )?\\{[^}]*\\b${name}\\b[^}]*\\}`).test(uiSource);

const importsOf = (code, pkg) => [...code.matchAll(new RegExp(`import \\{([^}]+)\\} from "${pkg}"`, "g"))].flatMap((m) => m[1].split(",").map((x) => x.trim().replace(/^type /, "")).filter(Boolean));

test("every name a sample imports from @goozz-ui/ui or @goozz-ui/icons is exported", () => {
  const all = [...Object.values(SAMPLES), ...QUEST_STEPS.flatMap((s) => s.samples)];
  for (const s of all) {
    for (const name of importsOf(s.code, "@goozz-ui/ui")) assert.ok(exportedFromUi(name), `${s.title}: ${name} from @goozz-ui/ui`);
    for (const name of importsOf(s.code, "@goozz-ui/icons")) assert.match(iconIndex, new RegExp(`export \\{ ${name},`), `${s.title}: ${name} from @goozz-ui/icons`);
  }
});

test("the style files, the packages and the CLI the samples name exist", () => {
  const pkg = JSON.parse(read("packages/goozz-ui/package.json"));
  for (const f of ["fonts.css", "styles.css", "goozz.css"]) assert.ok(pkg.exports[`./${f}`], f);
  assert.equal(pkg.name, "@goozz-ui/ui");
  assert.equal(JSON.parse(read("packages/goozz-ui-icons/package.json")).name, "@goozz-ui/icons");
  assert.equal(JSON.parse(read("packages/goozz-ui-mcp/package.json")).name, "@goozz-ui/mcp");
  assert.equal(SAMPLES.install.code, "npm install @goozz-ui/ui");
  assert.equal(SAMPLES.mcp.code, "claude mcp add goozz-ui -- npx -y @goozz-ui/mcp", "the same command as the agent procedure");
  assert.ok(read("src/docs/agent-prompt.ts").includes(SAMPLES.mcp.code));
});

test("the props and values the samples use are real", () => {
  const button = read("src/components/ui/button.tsx");
  assert.match(button, /reward: "gz-button--reward"/);
  assert.match(read("src/components/ui/progress.tsx"), /tone\?: "reward" \| "success"/);
  assert.match(read("src/components/ui/item-card.tsx"), /flipOnClick\?: boolean/);
  const card = read("src/components/ui/item-card.tsx");
  for (const field of ["id", "name", "rarity", "type", "footer"]) assert.match(card.slice(card.indexOf("export type CardData")), new RegExp(`\\b${field}\\??:`), field);
  assert.match(read("packages/goozz-ui-icons/src/react/create-icon.ts"), /tint/);
  for (const m of AGENT_MATERIALS.filter((x) => x !== "plastic")) assert.match(SAMPLES.look.code, new RegExp(m === "glass" ? "glass" : m));
  for (const p of AGENT_PALETTES) assert.match(SAMPLES.look.code, new RegExp(p));
  assert.match(SAMPLES.look.code, /data-material="glass" data-palette="lantern"/);
  const css = read("src/tokens/tokens.json");
  for (const v of SAMPLES.tokens.code.matchAll(/var\(--gz-([a-z-]+)\)/g)) assert.ok(read("src/styles/docs.css").includes(`--gz-${v[1]}`) || css.includes(v[1].replace(/^radius-/, "")), `--gz-${v[1]}`);
});

test("the install paths name the registry namespace and every docs link is a real anchor or page", () => {
  const paths = installPaths("goozz-ui/goozz-ui");
  assert.match(paths.find((p) => p.id === "shadcn").how, /^npx shadcn@latest add goozz-ui\/goozz-ui\/goozz-theme goozz-ui\/goozz-ui\/button$/);
  const install = read("src/docs/pages/Installation.tsx");
  for (const p of paths) {
    const hash = p.docs.to.split("#")[1];
    if (hash && p.docs.to.startsWith("/docs/installation")) assert.ok(install.includes(`id="${hash}"`) || read("src/docs/site/AgentPrompt.tsx").includes(`id="${hash}"`), `${p.id}: #${hash}`);
  }
  assert.equal(new Set(QUEST_STEPS.map((s) => s.id)).size, QUEST_STEPS.length);
  assert.ok(DEEPER.length >= 4);
});

test("the icons sentence the page prints is the mandated one, word for word", () => {
  assert.equal(TINT_DEFAULT_SENTENCE, "Goozz Icons draw a soft tint under the line by default; pass `tint={false}` (or set `--gz-icon-tint: 0`) for a plain line icon like Lucide.");
  const page = read("src/docs/pages/MadeWithGoozz.tsx");
  assert.match(page, /<Ticked text=\{TINT_DEFAULT_SENTENCE\} \/>/, "taken from @goozz-ui/icons, never retyped");
  assert.doesNotMatch(page, /soft tint under the line/);
});
