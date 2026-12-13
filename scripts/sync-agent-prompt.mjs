// Copies the default AI agent install prompt (buildAgentPrompt in src/docs/agent-prompt.ts, the one source) into the
// READMEs, between <!-- agent-prompt:start --> and <!-- agent-prompt:end -->.
// The docs site imports the same module, and prerender puts it in llms.txt and the MCP data.
// Run: pnpm agent-prompt            (write)
//      pnpm agent-prompt --check    (exit 1 if a README is out of date)
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildAgentPrompt, DEFAULT_AGENT_SELECTION } from "../src/docs/agent-prompt.ts";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
/** The prompt of the default selection (everything ticked). */
export const defaultPrompt = () => buildAgentPrompt(DEFAULT_AGENT_SELECTION);
export const READMES = [join(root, "README.md"), join(root, "packages/goozz-ui/README.md")];
const START = "<!-- agent-prompt:start -->";
const END = "<!-- agent-prompt:end -->";

export const promptBlock = (prompt) => `${START}\n\`\`\`text\n${prompt.trim()}\n\`\`\`\n${END}`;

export function synced(readme, prompt) {
  const a = readme.indexOf(START);
  const b = readme.indexOf(END);
  if (a < 0 || b < a) throw new Error(`missing ${START} … ${END}`);
  return readme.slice(0, a) + promptBlock(prompt) + readme.slice(b + END.length);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const check = process.argv.includes("--check");
  const prompt = defaultPrompt();
  let stale = 0;
  for (const file of READMES) {
    const before = readFileSync(file, "utf8");
    const after = synced(before, prompt);
    if (before === after) continue;
    if (check) {
      console.error(`${file.slice(root.length + 1)}: agent prompt is out of date. Run node scripts/sync-agent-prompt.mjs`);
      stale++;
    } else {
      writeFileSync(file, after);
      console.log(`updated the agent prompt in ${file.slice(root.length + 1)}`);
    }
  }
  process.exit(stale ? 1 : 0);
}
