// The public stats API, one business metric per endpoint. The PostHog key behind it can read the whole project (it
// is shared with other sites), so this file is where "what may be shown" is decided:
// - every query is a constant written here, scoped by DOCS_PAGEVIEWS to the Goozz UI docs;
// - every endpoint builds its answer field by field, so only what is named below can ever leave the Worker;
// - only aggregates: counts, dates, country codes, and docs pages that exist (catalogue.json). Never events,
//   persons, sessions, raw paths or raw referrers.
// Nothing from the request reaches a query: endpoints take no parameters.
import { DOCS_PAGEVIEWS, QUERY, parseStats, pick } from "../../scripts/site-stats-core.mjs";
import catalogue from "./catalogue.json" with { type: "json" };

const PAGES = new Map(catalogue.pages.map((p) => [p.path, p]));

/** Reads PostHog's rows as objects, keeping only the named columns. Throws if one is missing. */
export function rows(response, names) {
  const columns = response?.columns;
  const results = response?.results;
  if (!Array.isArray(columns) || !Array.isArray(results)) throw new Error("PostHog returned no results");
  const at = names.map((n) => {
    const i = columns.indexOf(n);
    if (i < 0) throw new Error(`PostHog returned no ${n} column`);
    return i;
  });
  return results.map((r) => Object.fromEntries(names.map((n, k) => [n, r[at[k]]])));
}

const count = (v) => {
  const n = Number(v);
  if (!Number.isFinite(n) || n < 0) throw new Error("PostHog returned a value that is not a count");
  return Math.floor(n);
};
const DAY = 86_400_000;
const isoDay = (d) => new Date(d).toISOString().slice(0, 10);

// The docs path without the /goozz-ui base (or the pre-rename /cozy-ui base) and the trailing slash: "/goozz-ui/docs/mcp/" -> "/docs/mcp", "/goozz-ui/" -> "/".
const PAGE_PATH = `if(replaceRegexpOne(properties.$pathname, '^/(?:goozz|cozy)-ui(/.*?)/?$', '\\\\1') = '', '/', replaceRegexpOne(properties.$pathname, '^/(?:goozz|cozy)-ui(/.*?)/?$', '\\\\1'))`;

export const PAGES_QUERY = `
SELECT ${PAGE_PATH} AS path, count(DISTINCT person_id) AS explorers
FROM events
WHERE ${DOCS_PAGEVIEWS}
GROUP BY path
ORDER BY explorers DESC, path
LIMIT 500
`;

/** Pages ranked by explorers, keeping only pages of the docs catalogue (typos, old URLs and .md twins drop out). */
function rankPages(response, group) {
  return rows(response, ["path", "explorers"])
    .filter((r) => PAGES.has(r.path) && (!group || PAGES.get(r.path).group === group))
    .slice(0, 10)
    .map((r) => {
      const p = PAGES.get(r.path);
      return { path: p.path, title: p.title, group: p.group, explorers: count(r.explorers) };
    });
}

export const ACTIVITY_QUERY = `
SELECT toDate(timestamp) AS day, count(DISTINCT person_id) AS explorers, count() AS pageviews
FROM events
WHERE ${DOCS_PAGEVIEWS}
  AND timestamp >= toStartOfDay(now()) - INTERVAL 29 DAY
GROUP BY day
ORDER BY day
`;

export const WEEKS_QUERY = `
SELECT
  count(DISTINCT if(timestamp >= now() - INTERVAL 7 DAY, person_id, NULL)) AS this_week_explorers,
  countIf(timestamp >= now() - INTERVAL 7 DAY) AS this_week_pageviews,
  count(DISTINCT if(timestamp < now() - INTERVAL 7 DAY, person_id, NULL)) AS last_week_explorers,
  countIf(timestamp < now() - INTERVAL 7 DAY) AS last_week_pageviews
FROM events
WHERE ${DOCS_PAGEVIEWS}
  AND timestamp >= now() - INTERVAL 14 DAY
`;

export const SOURCES_QUERY = `
SELECT properties.$referring_domain AS domain, count(DISTINCT person_id) AS explorers
FROM events
WHERE ${DOCS_PAGEVIEWS}
GROUP BY domain
ORDER BY explorers DESC
LIMIT 500
`;

/** Acquisition channels. Referrer domains are folded into these and never published themselves. */
export const CHANNELS = [
  { id: "direct", label: "Direct and bookmarks" },
  { id: "search", label: "Search engines" },
  { id: "ai", label: "AI assistants" },
  { id: "social", label: "Social media" },
  { id: "github", label: "GitHub" },
  { id: "community", label: "Developer communities" },
  { id: "solo-engineer", label: "solo.engineer" },
  { id: "email", label: "Email" },
  { id: "other", label: "Other sites" },
];
// Checked in this order: the specific hosts (AI, mail) before the broad ones that share their domains (google.*).
const CHANNEL_RULES = [
  ["direct", /^\$direct$/],
  ["ai", /(^|\.)(chatgpt\.com|openai\.com|perplexity\.ai|claude\.ai|gemini\.google\.com|copilot\.microsoft\.com|phind\.com|you\.com)$/],
  ["email", /^(mail\.google\.com|outlook\.(live|office)\.com|mail\.yahoo\.com|mail\.proton\.me)$/],
  ["search", /(^|\.)(google\.[a-z.]+|bing\.com|duckduckgo\.com|yandex\.[a-z]+|baidu\.com|search\.brave\.com|ecosia\.org|yahoo\.com|naver\.com|coccoc\.com)$/],
  ["social", /(^|\.)(t\.co|x\.com|twitter\.com|reddit\.com|linkedin\.com|lnkd\.in|facebook\.com|threads\.net|bsky\.app|instagram\.com|youtube\.com|tiktok\.com|zalo\.me)$/],
  ["github", /(^|\.)github\.(com|io)$/],
  ["community", /(^|\.)(news\.ycombinator\.com|producthunt\.com|dev\.to|hashnode\.com|medium\.com|ui\.shadcn\.com|glama\.ai|smithery\.ai|discord\.com|stackoverflow\.com)$/],
  ["solo-engineer", /(^|\.)solo\.engineer$/],
];
export function channelOf(domain) {
  if (typeof domain !== "string" || !domain) return "direct";
  const d = domain.toLowerCase();
  return CHANNEL_RULES.find(([, re]) => re.test(d))?.[0] ?? "other";
}

/**
 * The endpoints. `run(query)` runs one of the constants above and resolves to PostHog's raw response; `now` is the
 * answer's time. Each returns the complete public body; the Worker adds only `live: true`.
 */
export const METRICS = {
  stats: {
    title: "Community totals",
    description: "Explorers, visits, pages read, countries and component pages explored since launch. Drives the homepage Community Quest.",
    queries: [QUERY],
    async build(run, now) {
      return pick(parseStats(await run(QUERY), now));
    },
  },
  popular: {
    title: "Most explored pages",
    description: "The ten docs pages the most explorers have opened, with their title and section.",
    queries: [PAGES_QUERY],
    async build(run, now) {
      return { pages: rankPages(await run(PAGES_QUERY)), updatedAt: now.toISOString() };
    },
  },
  components: {
    title: "Most explored components",
    description: "The ten component pages the most explorers have opened.",
    queries: [PAGES_QUERY],
    async build(run, now) {
      return { components: rankPages(await run(PAGES_QUERY), "Components"), updatedAt: now.toISOString() };
    },
  },
  activity: {
    title: "Village growth",
    description: "Explorers and pages read per day for the last 30 days (UTC), and this week against the week before.",
    queries: [ACTIVITY_QUERY, WEEKS_QUERY],
    async build(run, now) {
      const [daily, weeks] = await Promise.all([run(ACTIVITY_QUERY), run(WEEKS_QUERY)]);
      const byDay = new Map(rows(daily, ["day", "explorers", "pageviews"]).map((r) => [isoDay(r.day), r]));
      const today = Date.parse(isoDay(now));
      const days = Array.from({ length: 30 }, (_, i) => {
        const date = isoDay(today - (29 - i) * DAY);
        const r = byDay.get(date);
        return { date, explorers: r ? count(r.explorers) : 0, pageviews: r ? count(r.pageviews) : 0 };
      });
      const [w] = rows(weeks, ["this_week_explorers", "this_week_pageviews", "last_week_explorers", "last_week_pageviews"]);
      return {
        days,
        thisWeek: { explorers: count(w?.this_week_explorers ?? 0), pageviews: count(w?.this_week_pageviews ?? 0) },
        lastWeek: { explorers: count(w?.last_week_explorers ?? 0), pageviews: count(w?.last_week_pageviews ?? 0) },
        updatedAt: now.toISOString(),
      };
    },
  },
  sources: {
    title: "How explorers find Goozz UI",
    description: "Explorers per acquisition channel since launch. Referrers are grouped into channels and never listed; one explorer can arrive through more than one channel.",
    queries: [SOURCES_QUERY],
    async build(run, now) {
      const totals = new Map(CHANNELS.map((c) => [c.id, 0]));
      for (const r of rows(await run(SOURCES_QUERY), ["domain", "explorers"])) {
        const id = channelOf(r.domain);
        totals.set(id, totals.get(id) + count(r.explorers));
      }
      return {
        channels: CHANNELS.map((c) => ({ id: c.id, label: c.label, explorers: totals.get(c.id) })),
        updatedAt: now.toISOString(),
      };
    },
  },
};
