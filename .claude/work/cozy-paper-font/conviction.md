# Conviction: replace Nunito with Cozy Paper everywhere in Cozy UI

_Slug: cozy-paper-font · Opened: 2026-12-13 · Owner confirmed: yes, 2026-12-13_

## Goal
- Owner: "oke, trước hết merge font và thay toàn bộ font hiện tại thành font của cozy đi, rồi anh sẽ rebrand sau" then "merge, deploy và publish npm packages luôn em nhé".
- Restated: Cozy UI stops using Nunito. Cozy Paper (Cozy's own rounded sans, SIL OFL 1.1, RFN "Cozy Paper", source and build in 0xtrou/solo-engineer-hq `packages/cozy-fonts`, DEC-014) becomes the kit's font in every place: CSS tokens, fonts.css shipped in the npm package, Spatial (3D) text, docs site, logo/OG scripts, video, skills, MCP data, README, THIRD_PARTY_NOTICES. Then release to npm and deploy the docs (owner's explicit yes, 2026-12-13).

## Taste and principles
- Weights the kit uses: 200 thin, 400, 600, 700, 800. Ship real files for each (no faux bold).
- Line heights already roomy for stacked diacritics; keep them unless Cozy Paper's metrics clip.
- Rebrand comes later: keep names generic where cheap (e.g. token stays `--cz-font-family`).

## Non-negotiables
- Repo rules: CONTRIBUTING.md (Conventional Commits, PR template with screenshots before/after at 390 and 1280 px, light + Lantern), gates `pnpm build && pnpm contrast && pnpm test`, `pnpm spatial:collect`, `pnpm typecheck`, `pnpm build:package`, `WRITE_STATS_CATALOGUE=1 pnpm build` (MEM-004).
- Licences: Nunito files and Nunito's OFL notice removed; Cozy Paper OFL.txt shipped next to the fonts; THIRD_PARTY_NOTICES updated.
- Commits as the founder, co-authored (DEC-010). No secrets.

## Done means
- [ ] `grep -ri nunito` finds nothing outside CHANGELOG/history.
- [ ] All gates pass with real output.
- [ ] Docs screenshots before/after at 390 and 1280 px, light and Lantern; Vietnamese text and Spatial text render with Cozy Paper.
- [ ] Version bumped, PR merged (owner yes), npm published, docs deployed and verified (RB-001, RB-002).

## Decisions
- 2026-12-13: owner said yes to merge, deploy and npm publish for this change.

## Outcome
<to fill>
