> **Superseded (2026-12-13):** the owner chose no legacy aliases and no redirects ("không cần redirect, chưa ai xài cả, cứ refactor triệt để nhé"). Streams A and B, the /cozy-ui redirects and the Cozy-UI-Framework origin exception were not implemented; see conviction.md "Update".

# Brief E: solo.engineer repo (Vercel rewrite and redirects, deploy manifest, stats)

Repo: /home/user/solo.engineer (bun workspace; read its AGENTS.md: deploys are by hand, `bun run deploy check` must show zero drift, rewrites/redirects/headers live in each package's vercel.json, `deploy/production.json` is the inventory). Branch from origin/main in a worktree: `cd /home/user/solo.engineer && git fetch origin main && git worktree add ../solo.engineer-wt-E -b cto/2026-12-13-goozz-ui-proxy origin/main && cd ../solo.engineer-wt-E && ln -s /home/user/solo.engineer/node_modules node_modules` (if it exists; else `bun install`). Do NOT commit, push, deploy or call Vercel/Cloudflare: the main session commits as the founder (author trou <109982124+0xtrou@users.noreply.github.com>, Co-Authored-By trailer). Touch only the files below. Report with real command output. No secrets.

## Goal
framework.solo.engineer serves Goozz UI at /goozz-ui/ from the UNCHANGED GitHub Pages origin `https://cozy-ui-framework.github.io/cozy-ui/`, with /cozy-ui/ redirecting (301, path preserved) to /goozz-ui/. Two phases so there is no gap (plan.md "Deploy order"). Produce phase 1 as the working tree, and phase 2 as a patch file `/home/user/cozy-ui/.claude/work/goozz-rename/solo-engineer-phase2.patch` (generated with `git diff` after applying phase 2 on top, then reverting the working tree to phase 1).

## Files
packages/framework/vercel.json, deploy/production.json, packages/stats/src/core.ts, packages/stats/test/worker.test.ts (and snapshot.json only if a test needs it), README.md (the one table row), packages/catalog/projects.json (cozy-ui entry), packages/catalog/assets/logos/ (new goose logo file), packages/landing/build.ts (only if it hardcodes the slug; read before touching).

## Phase 1 (apply, keep in working tree)
1. vercel.json: keep the existing `/cozy-ui` rewrite and redirects EXACTLY; ADD
   - redirects: `{"source":"/goozz-ui","destination":"/goozz-ui/","statusCode":301}` and `{"source":"/goozz-ui/:path((?:[^/]+/)*[^/.]+)","destination":"/goozz-ui/:path/","statusCode":301}` (same shape as the cozy-ui pair);
   - rewrites: `{"source":"/goozz-ui/:path(.*)","destination":"https://cozy-ui-framework.github.io/cozy-ui/:path(.*)"}`;
   - headers: `{"source":"/goozz-ui/r/:file(.*\\.json)","headers":[{"key":"Content-Type","value":"application/json; charset=utf-8"}]}` (same escaping as the existing one: copy it).
   Leave the unprefixed `/assets/(.*)` cache rule alone and mention in the report that it does not match /goozz-ui/assets/ (observation only).
2. deploy/production.json: inventory gets `"framework.solo.engineer/goozz-ui"` (runs_on github-pages, origin the unchanged github.io URL, proxied_by "vercel rewrite in solo-framework", repo "Cozy-UI-Framework/cozy-ui") and the cozy-ui key text says "legacy: rewritten until phase 2, then 301 to /goozz-ui/"; the solo-framework `$note` explains both. Check how scripts/deploy.ts reads vercel.json (it checks index rewrites against `apps`/`moved` tables around lines 207-250 for the opensource/landing sites): run `bun run deploy check` offline and make sure it does not newly complain about the framework site's rules; if it needs a declared list for framework, add the two rules there.
3. Stats: packages/stats/src/core.ts: product entry `{ id: "cozy-ui", hosts: [...], app: "cozy-ui", prefix: ["/cozy-ui"] }` becomes id `goozz-ui` accepting `app` as string or string[] (`properties.app IN (...)`, values pass the SAFE_TOKEN literal check) with apps `["goozz-ui","cozy-ui"]` and prefixes `["/goozz-ui","/cozy-ui"]`, comment "cozy-ui = before the 2026-12 rename". Keep the exported PRODUCT_IDS consistent and update test/worker.test.ts expectations (the id in results and in the products list) so `bun test packages/stats` passes; if the landing page reads the product id `cozy-ui` (grep packages/landing, packages/catalog, packages/stats/snapshot.json), keep the id `cozy-ui` instead and only widen apps/prefix: choose the smaller change and say which.
4. Catalog (separate concern, say in the report it is optional): in packages/catalog/projects.json the entry with slug cozy-ui: name "Goozz UI", url `https://framework.solo.engineer/goozz-ui`, logo `goozz-ui.svg` (copy /home/user/solo-engineer-hq/governance/marketing/brand/goozz/mark.svg to packages/catalog/assets/logos/goozz-ui.svg and delete cozy-ui.svg via git rm only if nothing else references it), shotAlt "Goozz UI components", description "Goozz 3D components for shadcn/ui. ..." (same sentence, brand only; "toy-like" stays), `source` stays `https://github.com/Cozy-UI-Framework/cozy-ui`, slug stays `cozy-ui` UNLESS packages/landing/build.ts or tests key on it (then keep slug, change only display fields). Also the catalog line 184 text "Gumpbox and Cozy UI" -> "Goozz UI". README.md table row: "Goozz UI at `/goozz-ui`".

## Phase 2 (patch only, applied by main after the docs deploy is verified)
vercel.json: delete the `/cozy-ui/:path(.*)` rewrite and the two cozy-ui redirects; add redirects in THIS order: (1) `/cozy-ui` -> `/goozz-ui/` 301; (2) `/cozy-ui/:path((?:[^/]+/)*[^/.]+)` -> `/goozz-ui/:path/` 301 (extensionless paths get the trailing slash in one hop); (3) `/cozy-ui/:path(.*)` -> `/goozz-ui/:path` 301 (files such as r/button.json, assets). Remove the `/cozy-ui/r/...` header rule. deploy/production.json inventory text updated. Include in the patch.

## Acceptance
```
node -e "JSON.parse(require('fs').readFileSync('packages/framework/vercel.json','utf8'));console.log('ok')"
bun test packages/stats            # pass
bun run deploy check 2>&1 | tail -15   # no NEW drift from the framework rules (network/token errors are expected offline: quote them)
git diff --stat                    # only the files above
# route simulation (no network): a tiny node script that, for the phase-1 and phase-2 vercel.json, matches these inputs with path-to-regexp semantics approximated by hand-written regexes OR just a table you reason through in the report:
#   /goozz-ui -> 301 /goozz-ui/ ; /goozz-ui/ -> rewrite github.io/cozy-ui/ ; /goozz-ui/assets/a.js -> rewrite github.io/cozy-ui/assets/a.js ; /goozz-ui/docs/button -> 301 /goozz-ui/docs/button/ ; /goozz-ui/r/button.json -> rewrite + json header
#   phase 2 only: /cozy-ui/docs/button -> 301 /goozz-ui/docs/button/ ; /cozy-ui/r/button.json -> 301 /goozz-ui/r/button.json ; /cozy-ui -> 301 /goozz-ui/
```
Say plainly which of these you verified by running something and which only by reading Vercel's documented rule order (redirects are applied before rewrites, first match wins).
