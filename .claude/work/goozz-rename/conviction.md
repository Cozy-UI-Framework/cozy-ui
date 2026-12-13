# Conviction: Goozz replaces Cozy everywhere

_Slug: goozz-rename · Opened: 2026-12-13 · Owner confirmed: yes, 2026-12-13 (HQ DEC-016)_

## Goal
- Owner: "refactor toàn bộ cozy thành goozz, thay logo thành con ngỗn đã chốt toàn bộ app, redeploy, change the package, deprecate 2 packages cũ" … "tất cả đều đúng em nhé, tất cả các cozy phải được replace triệt để".
- Restated: Cozy UI becomes **Goozz UI**. Every "Cozy"/"cozy" brand use in this repo is replaced, thoroughly. Logo = the honking-goose mark. Font = Goozz Paper. Packages `@0xtrou/goozz-ui@0.17.0` and `@0xtrou/goozz-ui-mcp@0.2.0`. Docs move to framework.solo.engineer/goozz-ui/ with redirects from /cozy-ui/.

## Decisions (owner, 2026-12-13)
- A. Code names: new `Goozz*` exports, `gz-*` CSS classes, `--gz-*` tokens, `goozz-*` registry items, "Goozz Spatial", "Goozz Game Kit", etc. The old `Cozy*`, `cz-*`, `--cz-*`, `cozy-*` names stay ONLY as deprecated aliases for one or two releases (marked `@deprecated` in TS, documented in a migration section), then removed. Nothing else keeps "cozy".
- B. Repo `goozz-ui` and docs base `/goozz-ui/`, redirects from `/cozy-ui/`. The GitHub org/repo rename is done by the owner later; until then the Pages origin stays https://cozy-ui-framework.github.io/cozy-ui/ and the Vercel rewrite (repo 0xtrou/solo.engineer, packages/framework/vercel.json) maps /goozz-ui/* to it.
- C. Versions: @0xtrou/goozz-ui 0.17.0, @0xtrou/goozz-ui-mcp 0.2.0; old packages deprecated on npm after publish.
- The adjective "cozy" describing the style may be replaced by "goozz-style"/"cosy-feeling" wording only where it is clearly brand; when it is plain English describing a feeling, rewrite to avoid the word (owner wants it gone thoroughly) — e.g. "warm", "snug", "toy-like".

## Sources
- Logo SVGs: /home/user/solo-engineer-hq/governance/marketing/brand/goozz/ (mark.svg, mark-dark.svg, app-icon.svg, lockup.svg, lockup-dark.svg).
- Font files: /home/user/solo-engineer-hq/packages/goozz-fonts/dist/GoozzPaper-*.{ttf,woff2}, licence /home/user/solo-engineer-hq/packages/goozz-fonts/OFL.txt (RFN "Goozz Paper").

## Non-negotiables
- Repo rules: CONTRIBUTING.md, PR template, gates (`pnpm spatial:collect`, `pnpm typecheck`, `pnpm test`, `pnpm contrast`, `WRITE_STATS_CATALOGUE=1 pnpm build`, `pnpm build:package`), MEM-004.
- Tests keep their intent; a test that pins a name is updated to the new name (and, where aliases exist, a test proves the alias still works).
- No new dependencies. Commits only by the main session as the founder (DEC-010).

## Done means
- [ ] `grep -rIi cozy` (excluding node_modules, .git, the deprecated-alias layer and its tests, the migration doc, and the redirects) returns nothing.
- [ ] All gates pass. Docs build at base /goozz-ui/; logo/favicon/OG are the goose; font is Goozz Paper.
- [ ] Old imports/classes still work via aliases (tested).
- [ ] Packages built as @0xtrou/goozz-ui 0.17.0 and @0xtrou/goozz-ui-mcp 0.2.0.

## Outcome
<to fill>

## Update 2026-12-13 (founder, verbatim): "không cần redirect, chưa ai xài cả, cứ refactor triệt để nhé"
No legacy aliases (cz-, Cozy*, cozy.css) and no /cozy-ui redirects. Streams A, B and the phase-2 redirects in plan.md are dropped. Org and repo are now goozz-ui/goozz-ui; Pages origin goozz-ui.github.io/goozz-ui/.
