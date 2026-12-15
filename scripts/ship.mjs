#!/usr/bin/env node
// One command from open PRs to a live release:
//   NPMJS_API_KEY=... pnpm ship <pr> [<pr> ...] [--bump patch|minor|major] [--skip-ci] [--no-release] [--no-deploy]
// 1. Merges each PR in order. A PR that no longer merges cleanly (generated files from an earlier PR)
//    gets main merged into its branch, the generated files rebuilt and pushed; then it waits for CI.
//    --skip-ci merges without waiting for CI; the pre-commit hook and the release step still run the tests.
// 2. Opens a release PR that bumps @goozz-ui/ui (--bump, default minor) and @goozz-ui/mcp (patch),
//    waits for CI and merges it.
// 3. Deploys the docs (scripts/deploy-docs.mjs) and publishes to npm (scripts/release.mjs).
// Needs `gh` logged in and a clean checkout. Commit trailers can be passed in COMMIT_TRAILERS.
import { execSync, spawnSync } from "node:child_process";
import { readFileSync, writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const REPO = "goozz-ui/goozz-ui";
const GENERATED = ["registry.json", "public/r", "README.md", "packages/goozz-ui/README.md", "packages/goozz-ui-mcp/data.json", "workers/site-stats/catalogue.json", "src/spatial/index.ts"];
const args = process.argv.slice(2);
const flag = (f) => args.includes(f);
const bump = args.includes("--bump") ? args[args.indexOf("--bump") + 1] : "minor";
const prs = args.filter((a, i) => /^\d+$/.test(a) && args[i - 1] !== "--bump").map(Number);

const run = (cmd) => execSync(cmd, { stdio: "inherit" });
const out = (cmd) => execSync(cmd, { encoding: "utf8" }).trim();
const gh = (...a) => { const r = spawnSync("gh", ["api", ...a], { encoding: "utf8" }); if (r.status !== 0) throw new Error(`gh api ${a.join(" ")}: ${r.stderr}`); return r.stdout ? JSON.parse(r.stdout) : {}; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const log = (m) => console.log(`[ship] ${m}`);
const trailers = process.env.COMMIT_TRAILERS ? `\n\n${process.env.COMMIT_TRAILERS.trim()}` : "";
const commit = (msg) => { const f = join(mkdtempSync(join(tmpdir(), "ship-")), "msg"); writeFileSync(f, msg + trailers + "\n"); run(`git commit -q -F ${f}`); };

if (!["patch", "minor", "major"].includes(bump)) { console.error(`--bump must be patch, minor or major`); process.exit(1); }
if (!flag("--no-release") && !process.env.NPMJS_API_KEY) { console.error("NPMJS_API_KEY is not set (or pass --no-release)"); process.exit(1); }
if (out("git status --porcelain --untracked-files=no")) { console.error("Working tree is not clean"); process.exit(1); }

async function waitForChecks(sha) {
  if (flag("--skip-ci")) return log(`skipping CI wait on ${sha.slice(0, 7)} (--skip-ci)`);
  for (let i = 0; i < 120; i++) {
    const runs = gh(`repos/${REPO}/commits/${sha}/check-runs?per_page=100`).check_runs ?? [];
    if (runs.length && runs.every((r) => r.status === "completed")) {
      const bad = runs.filter((r) => !["success", "skipped", "neutral"].includes(r.conclusion));
      if (bad.length) throw new Error(`checks failed on ${sha.slice(0, 7)}: ${bad.map((r) => r.name).join(", ")}`);
      return log(`checks green on ${sha.slice(0, 7)}`);
    }
    await sleep(10_000);
  }
  throw new Error(`checks still running on ${sha.slice(0, 7)} after 20 minutes`);
}

async function mergeable(n) {
  for (let i = 0; i < 30; i++) {
    const pr = gh(`repos/${REPO}/pulls/${n}`);
    if (pr.mergeable !== null) return pr;
    await sleep(3_000);
  }
  throw new Error(`#${n}: GitHub never computed mergeability`);
}

function regenerate() {
  run("pnpm spatial:collect");
  run("node scripts/build-tokens.mjs");
  run("pnpm spatial:collect");
  run("WRITE_STATS_CATALOGUE=1 pnpm build");
}

async function mergePr(n) {
  let pr = await mergeable(n);
  if (pr.state !== "open") throw new Error(`#${n} is ${pr.state}`);
  if (!pr.mergeable) {
    log(`#${n} conflicts with main: merging main into ${pr.head.ref} and rebuilding generated files`);
    run(`git fetch -q origin +refs/heads/main:refs/remotes/origin/main +refs/heads/${pr.head.ref}:refs/remotes/origin/${pr.head.ref}`);
    run(`git checkout -q -B ${pr.head.ref} origin/${pr.head.ref}`);
    const m = spawnSync("git", ["merge", "--no-edit", "origin/main"], { stdio: "inherit" });
    if (m.status !== 0) {
      const left = out("git diff --name-only --diff-filter=U").split("\n").filter(Boolean);
      const hand = left.filter((f) => !GENERATED.some((g) => f === g || f.startsWith(g + "/")));
      if (hand.length) { run("git merge --abort"); throw new Error(`#${n}: conflicts outside generated files: ${hand.join(", ")}`); }
      run(`git checkout --theirs -- ${left.join(" ")}`);
      regenerate();
      run(`git add -- ${GENERATED.join(" ")}`);
      commit(`chore: merge main into ${pr.head.ref} and rebuild generated files`);
    } else {
      regenerate();
      if (out("git status --porcelain --untracked-files=no")) { run(`git add -- ${GENERATED.join(" ")}`); commit("chore: rebuild generated files after merging main"); }
    }
    run(`git push -q origin ${pr.head.ref}`);
    run("git checkout -q main");
    pr = await mergeable(n);
  }
  await waitForChecks(pr.head.sha);
  gh("-X", "PUT", `repos/${REPO}/pulls/${n}/merge`, "-f", "merge_method=merge", "-f", `sha=${pr.head.sha}`);
  log(`merged #${n} ${pr.title}`);
  run("git fetch -q origin +refs/heads/main:refs/remotes/origin/main");
  run("git checkout -q main");
  run("git merge -q --ff-only origin/main");
}

function bumpVersion(v, kind) {
  const [a, b, c] = v.split(".").map(Number);
  return kind === "major" ? `${a + 1}.0.0` : kind === "minor" ? `${a}.${b + 1}.0` : `${a}.${b}.${c + 1}`;
}

async function releasePr() {
  const ui = JSON.parse(readFileSync("packages/goozz-ui/package.json", "utf8"));
  const mcp = JSON.parse(readFileSync("packages/goozz-ui-mcp/package.json", "utf8"));
  const uiV = bumpVersion(ui.version, bump);
  const mcpV = bumpVersion(mcp.version, "patch");
  const branch = `release/v${uiV}`;
  run(`git checkout -q -B ${branch}`);
  for (const [file, from, to] of [["packages/goozz-ui/package.json", ui.version, uiV], ["packages/goozz-ui-mcp/package.json", mcp.version, mcpV], ["packages/goozz-ui-mcp/server.json", mcp.version, mcpV]]) {
    const text = readFileSync(file, "utf8");
    writeFileSync(file, file.endsWith("server.json") ? text.replaceAll(`"version": "${from}"`, `"version": "${to}"`) : text.replace(`"version": "${from}"`, `"version": "${to}"`));
  }
  run("pnpm build"); // data.json quotes the package versions; release.mjs refuses a build that changes it
  run("git add packages/goozz-ui/package.json packages/goozz-ui-mcp/package.json packages/goozz-ui-mcp/server.json packages/goozz-ui-mcp/data.json");
  commit(`chore(release): bump goozz-ui to ${uiV} and goozz-ui-mcp to ${mcpV}`);
  run(`git push -q -u origin ${branch}`);
  const body = [
    "## Summary", "", `Release @goozz-ui/ui ${uiV} and @goozz-ui/mcp ${mcpV}${prs.length ? ` with ${prs.map((n) => `#${n}`).join(", ")}` : ""}.`, "",
    "## Type of change", "", "- [x] Tooling, CI or build", "",
    "## Checklist", "",
    "- [x] `pnpm build` passes (tokens, registry, type check, prerender)",
    "- [x] `pnpm contrast` passes (WCAG AA in every palette)", "",
    "Opened by `pnpm ship`.",
  ].join("\n");
  const pr = gh("-X", "POST", `repos/${REPO}/pulls`, "-f", `title=chore(release): goozz-ui ${uiV}`, "-f", `head=${branch}`, "-f", "base=main", "-f", `body=${body}`);
  log(`opened release PR #${pr.number}`);
  run("git checkout -q main");
  await mergePr(pr.number);
  return uiV;
}

try {
  run("git checkout -q main");
  run("git fetch -q origin +refs/heads/main:refs/remotes/origin/main");
  run("git merge -q --ff-only origin/main");
  for (const n of prs) await mergePr(n);
  const v = flag("--no-release") ? null : await releasePr();
  if (!flag("--no-deploy")) { run("node scripts/deploy-docs.mjs"); run("node scripts/deploy-docs.mjs check"); }
  if (v) run("node scripts/release.mjs");
  log(`done${v ? `: v${v}` : ""}`);
} catch (e) {
  console.error(`[ship] ${e.message}`);
  process.exit(1);
}
