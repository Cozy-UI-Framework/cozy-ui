// The goozz-ui-stats Worker (workers/site-stats): one business metric per endpoint, pinned scope, fixed outputs,
// edge cache with a stale fallback, and the page-side payload check.
// Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { handle, route, BASE, FRESH_SECONDS, STALE_SECONDS } from "../workers/site-stats/index.mjs";
import { METRICS, CHANNELS, channelOf, PAGES_QUERY, ACTIVITY_QUERY, WEEKS_QUERY, SOURCES_QUERY } from "../workers/site-stats/metrics.mjs";
import { DOCS_PAGEVIEWS, PUBLIC_FIELDS, QUERY } from "../scripts/site-stats-core.mjs";
import { toSiteStats } from "../src/docs/site/quest.ts";

const ORIGIN = "https://framework.solo.engineer";
const at = (name) => `${ORIGIN}${BASE}${name}`;
const NOW = new Date("2026-12-11T08:00:00.000Z");

// PostHog answers by query, each with an extra column that must never reach the public.
const LEAK = "someone@example.com";
const ANSWERS = new Map([
  [QUERY, { columns: ["pageviews", "visitors", "sessions", "countries", "components_explored", "since", "emails"], results: [[288, 24, 50, ["US", "VN"], 35, "2026-12-07T03:52:17.037Z", [LEAK]]] }],
  [PAGES_QUERY, { columns: ["path", "explorers", "emails"], results: [
    ["/", 21, LEAK], ["/admin-secret", 9, LEAK], ["/docs/mcp", 5, LEAK], ["/docs/components/button", 2, LEAK],
    ["/docs/components/not-a-component", 2, LEAK], ["/docs/components/dialog", 1, LEAK],
  ] }],
  [ACTIVITY_QUERY, { columns: ["day", "explorers", "pageviews", "emails"], results: [["2026-12-09", 6, 82, LEAK], ["2026-12-11", 3, 10, LEAK]] }],
  [WEEKS_QUERY, { columns: ["this_week_explorers", "this_week_pageviews", "last_week_explorers", "last_week_pageviews", "emails"], results: [[24, 288, 0, 0, LEAK]] }],
  [SOURCES_QUERY, { columns: ["domain", "explorers", "emails"], results: [
    ["$direct", 15, LEAK], ["t.co", 5, LEAK], ["github.com", 3, LEAK], ["www.google.com", 2, LEAK], ["intranet.secret-corp.example", 1, LEAK], [null, 1, LEAK],
  ] }],
]);

function fakeCache() {
  const store = new Map();
  return {
    store,
    async match(req) { const r = store.get(req.url); return r ? r.clone() : undefined; },
    async put(req, res) { store.set(req.url, res.clone()); },
  };
}
function fakeCtx() {
  const pending = [];
  return { waitUntil: (p) => pending.push(p), settle: () => Promise.all(pending) };
}
function fakePostHog({ status = 200, fail = false } = {}) {
  const calls = [];
  const fetchImpl = async (url, init) => {
    const query = JSON.parse(init.body).query.query;
    calls.push({ url, init, query });
    if (fail) throw new Error("network down");
    if (status !== 200) return new Response("{}", { status });
    if (!ANSWERS.has(query)) throw new Error("unexpected query");
    return new Response(JSON.stringify(ANSWERS.get(query)), { status: 200 });
  };
  return { calls, fetchImpl };
}
const env = { POSTHOG_PERSONAL_API_KEY: "phx_test" };
const get = (name, opts = {}) => handle(new Request(opts.url ?? at(name), opts.init), opts.env ?? env, opts.ctx ?? fakeCtx(), { cache: opts.cache ?? fakeCache(), fetchImpl: (opts.ph ?? fakePostHog()).fetchImpl, now: () => NOW });

// ---- scope: what each endpoint may read and show

test("every metric's queries carry the Goozz UI docs scope", () => {
  for (const [name, m] of Object.entries(METRICS)) {
    assert.ok(m.queries.length > 0, name);
    for (const q of m.queries) assert.ok(q.includes(`WHERE ${DOCS_PAGEVIEWS}`), `${name} query is not scoped`);
  }
  assert.match(DOCS_PAGEVIEWS, /properties\.app IN \('goozz-ui', 'cozy-ui'\)/);
  assert.match(DOCS_PAGEVIEWS, /properties\.\$host = 'framework\.solo\.engineer'/);
  assert.match(DOCS_PAGEVIEWS, /startsWith\(properties\.\$pathname, '\/goozz-ui\/'\) OR startsWith\(properties\.\$pathname, '\/cozy-ui\/'\)/);
  assert.match(DOCS_PAGEVIEWS, /event = '\$pageview'/);
  assert.match(DOCS_PAGEVIEWS, /NOT isLikelyBot/);
});

test("each endpoint runs only its own queries, on the pinned project, whatever the request and env say", async () => {
  for (const [name, m] of Object.entries(METRICS)) {
    const ph = fakePostHog();
    const res = await get(name, {
      ph,
      url: `${at(name)}?project=1&query=SELECT%20*%20FROM%20persons`,
      init: { headers: { "X-Query": "SELECT * FROM persons" } },
      env: { ...env, POSTHOG_HOST: "https://evil.example", POSTHOG_PROJECT_ID: "999" },
    });
    assert.equal(res.status, 200, name);
    assert.ok(ph.calls.length > 0);
    for (const c of ph.calls) {
      assert.equal(c.url, "https://us.posthog.com/api/projects/233876/query/", name);
      assert.ok(m.queries.includes(c.query), `${name} ran a query it does not declare`);
      assert.equal(c.init.headers.Authorization, "Bearer phx_test");
    }
  }
});

test("each endpoint answers exactly its public fields, and nothing extra from PostHog leaks", async () => {
  const shapes = {
    stats: [...PUBLIC_FIELDS, "live"],
    popular: ["pages", "updatedAt", "live"],
    components: ["components", "updatedAt", "live"],
    activity: ["days", "thisWeek", "lastWeek", "updatedAt", "live"],
    sources: ["channels", "updatedAt", "live"],
  };
  assert.deepEqual(Object.keys(shapes).sort(), Object.keys(METRICS).sort(), "a new metric needs its shape here");
  for (const [name, keys] of Object.entries(shapes)) {
    const text = await (await get(name)).text();
    assert.deepEqual(Object.keys(JSON.parse(text)), keys, name);
    assert.doesNotMatch(text, /example\.com|secret|phx_/, name);
  }
});

test("popular and components name only pages of the docs catalogue", async () => {
  const { pages } = await (await get("popular")).json();
  assert.deepEqual(pages.map((p) => p.path), ["/", "/docs/mcp", "/docs/components/button", "/docs/components/dialog"]);
  assert.deepEqual(Object.keys(pages[1]), ["path", "title", "group", "explorers"]);
  assert.deepEqual(pages[1], { path: "/docs/mcp", title: "MCP server", group: "Getting started", explorers: 5 });
  const { components } = await (await get("components")).json();
  assert.deepEqual(components.map((c) => c.path), ["/docs/components/button", "/docs/components/dialog"]);
  assert.ok(components.every((c) => c.group === "Components"));
});

test("activity: 30 UTC days with gaps filled, and the two weeks", async () => {
  const body = await (await get("activity")).json();
  assert.equal(body.days.length, 30);
  assert.equal(body.days[0].date, "2026-11-12");
  assert.equal(body.days.at(-1).date, "2026-12-11");
  assert.deepEqual(body.days.at(-1), { date: "2026-12-11", explorers: 3, pageviews: 10 });
  assert.deepEqual(body.days.at(-2), { date: "2026-12-10", explorers: 0, pageviews: 0 });
  assert.deepEqual(body.days.at(-3), { date: "2026-12-09", explorers: 6, pageviews: 82 });
  assert.deepEqual(body.thisWeek, { explorers: 24, pageviews: 288 });
  assert.deepEqual(body.lastWeek, { explorers: 0, pageviews: 0 });
});

test("sources: referrers folded into fixed channels, never listed", async () => {
  const { channels } = await (await get("sources")).json();
  assert.deepEqual(channels.map((c) => c.id), CHANNELS.map((c) => c.id));
  const by = Object.fromEntries(channels.map((c) => [c.id, c.explorers]));
  assert.deepEqual(by, { direct: 16, search: 2, ai: 0, social: 5, github: 3, community: 0, "solo-engineer": 0, email: 0, other: 1 });
  assert.ok(channels.every((c) => Object.keys(c).join() === "id,label,explorers"));
});

test("channelOf", () => {
  const cases = {
    $direct: "direct", "": "direct", "t.co": "social", "x.com": "social", "www.reddit.com": "social", "github.com": "github",
    "www.google.com": "search", "google.com.vn": "search", "bing.com": "search", "gemini.google.com": "ai", "chatgpt.com": "ai",
    "mail.google.com": "email", "news.ycombinator.com": "community", "ui.shadcn.com": "community", "www.solo.engineer": "solo-engineer",
    "solo.engineer": "solo-engineer", "notgithub.com": "other", "github.com.evil.example": "other", "intranet.local": "other",
  };
  for (const [d, c] of Object.entries(cases)) assert.equal(channelOf(d), c, d);
  assert.equal(channelOf(null), "direct");
});

// ---- routing

test("routing: index, metrics with or without a trailing slash, 404 for the rest", async () => {
  assert.equal(route("/goozz-ui/api/"), "");
  assert.equal(route("/goozz-ui/api/stats"), "stats");
  assert.equal(route("/goozz-ui/api/stats/"), "stats");
  for (const p of ["/goozz-ui/api/nope", "/goozz-ui/api/__proto__", "/goozz-ui/api/constructor", "/goozz-ui/api/stats/x", "/goozz-ui/", "/goozz-ui/api"]) assert.equal(route(p), null, p);

  const ph = fakePostHog();
  const idx = await get("", { ph });
  assert.equal(idx.status, 200);
  const { endpoints } = await idx.json();
  assert.deepEqual(endpoints.map((e) => e.path), Object.keys(METRICS).map((n) => `${BASE}${n}`));
  assert.ok(endpoints.every((e) => e.title && e.description && e.refreshSeconds === FRESH_SECONDS));
  const missing = await get("nope", { ph });
  assert.equal(missing.status, 404);
  assert.equal(ph.calls.length, 0, "the index and a 404 never query PostHog");
});

test("405 for anything but GET and HEAD", async () => {
  const res = await get("stats", { init: { method: "POST", body: "{}" } });
  assert.equal(res.status, 405);
  assert.equal(res.headers.get("Allow"), "GET, HEAD");
});

// ---- cache

test("miss then hit: PostHog is asked once per metric, whatever the query string; both copies are stored", async () => {
  const cache = fakeCache(); const ph = fakePostHog(); const ctx = fakeCtx();
  const first = await get("activity", { cache, ph, ctx });
  await ctx.settle();
  assert.equal(first.headers.get("X-Stats-Cache"), "miss");
  assert.match(first.headers.get("Cache-Control"), new RegExp(`s-maxage=${FRESH_SECONDS}`));
  assert.equal(cache.store.get(at("activity")).headers.get("Cache-Control"), `public, max-age=${FRESH_SECONDS}`);
  assert.equal(cache.store.get(`${at("activity")}?last-good`).headers.get("Cache-Control"), `public, max-age=${STALE_SECONDS}`);
  const calls = ph.calls.length;
  const second = await get("activity", { cache, ph, url: `${at("activity")}/?utm=x` });
  assert.equal(second.headers.get("X-Stats-Cache"), "hit");
  assert.equal(second.headers.get("Cache-Control"), "public, max-age=60");
  assert.equal(ph.calls.length, calls);
  const other = await get("sources", { cache, ph });
  assert.equal(other.headers.get("X-Stats-Cache"), "miss", "metrics do not share a cache entry");
});

test("stale: when PostHog fails, the last good answer is served", async () => {
  const cache = fakeCache(); const ctx = fakeCtx();
  await get("stats", { cache, ctx });
  await ctx.settle();
  cache.store.delete(at("stats"));
  const res = await get("stats", { cache, ph: fakePostHog({ status: 500 }) });
  assert.equal(res.status, 200);
  assert.equal(res.headers.get("X-Stats-Cache"), "stale");
  assert.equal((await res.json()).visitors, 24);
});

test("503 when PostHog is down and nothing is cached, or there is no key", async (t) => {
  t.mock.method(console, "error", () => {});
  const down = await get("stats", { ph: fakePostHog({ fail: true }) });
  assert.equal(down.status, 503);
  assert.equal(down.headers.get("Retry-After"), "60");
  assert.equal(down.headers.get("Cache-Control"), "no-store");
  assert.deepEqual(await down.json(), { error: "stats unavailable" });
  const ph = fakePostHog();
  const noKey = await get("stats", { ph, env: {} });
  assert.equal(noKey.status, 503);
  assert.equal(ph.calls.length, 0);
});

// ---- the page side

test("the /stats payload passes the page's check", async () => {
  const live = toSiteStats(await (await get("stats")).json());
  assert.equal(live.visitors, 24);
  assert.equal(live.live, true);
});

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
