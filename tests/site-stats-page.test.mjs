// The page-side check of the Community Quest payload (www.goozz.io/api/stats). The API itself runs in
// solo-engineer-stats (0xtrou/solo.engineer, packages/stats/src/products/goozz-ui.ts), which has its own tests.
// Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { toSiteStats } from "../src/docs/site/quest.ts";

test("toSiteStats rejects anything malformed", () => {
  const good = { visitors: 24, sessions: 50, pageviews: 288, countries: ["US"], componentsExplored: 3, since: "2026-12-07T03:52:17.037Z", updatedAt: "2026-12-11T07:00:00.000Z", live: true };
  assert.deepEqual(toSiteStats(good), good);
  assert.equal(toSiteStats({ ...good, live: undefined }).live, false);
  assert.equal(toSiteStats(null), null);
  assert.equal(toSiteStats({ error: "stats unavailable" }), null);
  assert.equal(toSiteStats({ ...good, visitors: "24" }), null);
  assert.equal(toSiteStats({ ...good, visitors: -1 }), null);
  assert.equal(toSiteStats({ ...good, countries: ["<script>"] }), null);
  assert.equal(toSiteStats({ ...good, since: "yesterday" }), null);
});
