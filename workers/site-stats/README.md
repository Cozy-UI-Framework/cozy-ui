# Goozz UI stats API (moved)

The public stats API of the Goozz UI docs, at
[`framework.solo.engineer/goozz-ui/api/`](https://framework.solo.engineer/goozz-ui/api/), runs in
`solo-engineer-stats`, the one stats Worker of every solo.engineer property:
[`0xtrou/solo.engineer`](https://github.com/0xtrou/solo.engineer), `packages/stats/src/products/goozz-ui.ts`
(since 2026-12-13). The `goozz-ui-stats` Worker of this folder was never kept live and is retired: do not deploy a
separate stats Worker again.

Endpoints: `/goozz-ui/api/` (index), `stats` (homepage Community Quest), `popular`, `components`, `activity`,
`sources`. Same rules as before: fixed HogQL queries scoped to the docs pageviews, no request parameters, fixed
outputs, aggregates only, 10-minute edge cache with a 7-day last-good copy.

Only [`catalogue.json`](catalogue.json) stays here. `scripts/prerender.mjs` generates it from the docs pages, and
solo.engineer vendors it with `bun run stats:catalogue` (it reads this file on `main`), so `popular` and
`components` only ever name pages that exist. Keep the path.

To change a metric, open a pull request in 0xtrou/solo.engineer, `packages/stats/src/products/goozz-ui.ts` and its
tests in `packages/stats/test/products.test.ts`.
