#!/usr/bin/env node
// Release from a maintainer machine or container (no CI secret needed).
//   NPMJS_API_KEY=... pnpm release
// Checks, builds, publishes @goozz-ui/icons, @goozz-ui/ui and @goozz-ui/mcp (only versions not on npm yet;
// icons first, as @goozz-ui/ui depends on it),
// then tags vX.Y.Z and pushes the tag. The token is read from the environment through a temporary
// npmrc that only references ${NPMJS_API_KEY}; it is never printed or written in clear.
import { execSync, spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const run = (cmd, opts = {}) => execSync(cmd, { stdio: "inherit", ...opts });
const out = (cmd) => execSync(cmd, { encoding: "utf8" }).trim();
const version = (dir) => JSON.parse(readFileSync(join(dir, "package.json"), "utf8")).version;

if (!process.env.NPMJS_API_KEY) { console.error("NPMJS_API_KEY is not set"); process.exit(1); }
if (out("git status --porcelain")) { console.error("Working tree is not clean"); process.exit(1); }

/** What a release publishes, in order: Goozz Icons before the kit that depends on it, then the MCP server. */
const RELEASED = ["packages/goozz-ui-icons", "packages/goozz-ui", "packages/goozz-ui-mcp"];

const v = version("packages/goozz-ui");
const tag = `v${v}`;

run("pnpm contrast");
run("pnpm test");
run("pnpm build:package"); // builds @goozz-ui/icons first (pnpm build:icons), then the kit
run("pnpm build"); // also refreshes packages/goozz-ui-mcp/data.json
if (out("git status --porcelain")) { console.error("Build changed tracked files; commit them first"); process.exit(1); }

const dir = mkdtempSync(join(tmpdir(), "goozz-release-"));
const npmrc = join(dir, "npmrc");
writeFileSync(npmrc, "//registry.npmjs.org/:_authToken=${NPMJS_API_KEY}\n");
try {
  for (const pkg of RELEASED) {
    const { name, version: pv } = JSON.parse(readFileSync(join(pkg, "package.json"), "utf8"));
    const exists = spawnSync("npm", ["view", `${name}@${pv}`, "version"], { encoding: "utf8" }).stdout.trim();
    if (exists) { console.log(`${name}@${pv} already on npm, skipped`); continue; }
    const r = spawnSync("npm", ["publish", "--access", "public", "--userconfig", npmrc], { cwd: pkg, encoding: "utf8" });
    const log = `${r.stdout}\n${r.stderr}`;
    if (r.status !== 0 && !/previously published|cannot publish over/i.test(log)) { console.error(r.stderr); process.exit(1); }
    console.log(`${name}@${pv} published (npm may hold it as a staged package until approved with 2FA)`);
  }
} finally {
  rmSync(npmrc);
}

if (!out(`git tag -l ${tag}`)) run(`git tag -a ${tag} -m "Goozz UI ${tag}"`);
if (spawnSync("git", ["push", "origin", tag], { stdio: "inherit" }).status !== 0) {
  console.log(`Published, but the tag push failed. Push it yourself: git push origin ${tag}`);
} else console.log(`Released ${tag}`);
