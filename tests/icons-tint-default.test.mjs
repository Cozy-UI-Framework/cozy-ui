// Goozz Icons draw the tint by default (founder, 2026-12-14), and that default is written, word for word, wherever a
// person or an agent reads about the icons. Dependency-free. The MCP data is the committed output of pnpm build
// (scripts/prerender.mjs), whose overview is llms.txt.
// Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { TINT_DEFAULT_SENTENCE } from "../packages/goozz-ui-icons/src/roles.ts";

const SENTENCE = "Goozz Icons draw a soft tint under the line by default; pass `tint={false}` (or set `--gz-icon-tint: 0`) for a plain line icon like Lucide.";
const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

test("the sentence is the founder's, exactly", () => {
  assert.equal(TINT_DEFAULT_SENTENCE, SENTENCE);
});

test("the package README says it in its top section", () => {
  const readme = read("packages/goozz-ui-icons/README.md");
  const top = readme.slice(0, readme.indexOf("\n## "));
  assert.ok(top.includes(SENTENCE), "packages/goozz-ui-icons/README.md, before the first section");
});

test("the JSDoc of the tint prop says it", () => {
  const source = read("packages/goozz-ui-icons/src/react/create-icon.ts");
  const doc = source.match(/\/\*\*((?:(?!\*\/)[\s\S])*)\*\/\s*tint\?: boolean;/);
  assert.ok(doc, "a JSDoc block right above `tint?: boolean`");
  assert.ok(doc[1].replace(/\n\s*\* ?/g, " ").includes(SENTENCE), doc[1]);
});

test("the docs page renders it", () => {
  const page = read("src/docs/pages/Icons.tsx");
  assert.match(page, /<Ticked text=\{TINT_DEFAULT_SENTENCE\} \/>/, "src/docs/pages/Icons.tsx renders the sentence");
  // The page as prerendered into its Markdown twin (and the MCP guide): code spans back as backticks.
  const data = JSON.parse(read("packages/goozz-ui-mcp/data.json"));
  const guide = data.guides.find((g) => g.slug === "icons");
  assert.ok(guide, "the icons guide is in the MCP data: run WRITE_STATS_CATALOGUE=1 pnpm build");
  assert.ok(guide.markdown.includes(SENTENCE), guide.markdown.slice(0, 600));
});

test("llms.txt and the MCP data say it", () => {
  assert.match(read("scripts/prerender.mjs"), /\$\{TINT_DEFAULT_SENTENCE\}/, "the llms.txt template carries the sentence");
  const data = JSON.parse(read("packages/goozz-ui-mcp/data.json"));
  assert.ok(data.overview.includes(SENTENCE), "data.json overview (llms.txt): run pnpm build");
});

test("the kit's agent skill says it", () => {
  assert.ok(read("skills/goozz-ui/SKILL.md").includes(SENTENCE), "skills/goozz-ui/SKILL.md");
});
