// The docs site's traffic numbers from PostHog, shared by the build-time snapshot (scripts/fetch-site-stats.mjs) and
// the live endpoint (workers/site-stats). Plain JavaScript with no Node or Worker APIs, so both can import it.
// Only aggregates leave PostHog: counts and country codes, never anything about a single visitor.

// The PostHog project is shared with other sites (solo.engineer, publication, gumpbox, snapfzz, ...). These numbers
// are public, so the scope is pinned here, in code: one host, one project, one fixed query, and a fixed list of
// output fields. Nothing a caller sends can change any of them.
export const DEFAULT_HOST = "https://us.posthog.com";
export const DEFAULT_PROJECT_ID = "233876";
/** The only site counted: the public Goozz UI docs. */
export const SITE_HOST = "www.goozz.io";
/** The bare domain served the docs for a few hours on 2026-12-13 before www became canonical; counted too. */
export const APEX_HOST = "goozz.io";
/** The docs' host and base before they moved to www.goozz.io on 2026-12-13. Kept only so the counts include that traffic. */
export const OLD_HOST = "framework.solo.engineer";
export const SITE_PATH = "/goozz-ui/";
/** The docs' name and base before the 2026-12-13 rename. Kept only so the counts include the traffic recorded under it. */
export const OLD_APP = "cozy-ui";
export const OLD_PATH = "/cozy-ui/";
/** The only fields that ever leave this module, in this order. */
export const PUBLIC_FIELDS = ["visitors", "sessions", "pageviews", "countries", "componentsExplored", "since", "updatedAt"];

/**
 * The scope every public query must use: pageviews of the Goozz UI docs only, tagged app = "goozz-ui" (or the pre-rename "cozy-ui")
 * (src/docs/analytics.ts), on www.goozz.io (or earlier on the old host under /goozz-ui/ or /cozy-ui/). Bots that run JavaScript are dropped with PostHog's
 * traffic classifier. tests/site-stats-worker.test.mjs checks that every query carries it.
 */
export const DOCS_PAGEVIEWS = `event = '$pageview'
  AND properties.app IN ('goozz-ui', '${OLD_APP}')
  AND (properties.$host IN ('${SITE_HOST}', '${APEX_HOST}')
    OR (properties.$host = '${OLD_HOST}' AND (startsWith(properties.$pathname, '${SITE_PATH}') OR startsWith(properties.$pathname, '${OLD_PATH}'))))
  AND NOT isLikelyBot(properties.$raw_user_agent)`;

export const QUERY = `
SELECT
  count() AS pageviews,
  count(DISTINCT person_id) AS visitors,
  count(DISTINCT $session_id) AS sessions,
  arraySort(groupUniqArray(properties.$geoip_country_code)) AS countries,
  count(DISTINCT if(properties.$pathname LIKE '%/docs/components/%', properties.$pathname, NULL)) AS components_explored,
  min(timestamp) AS since
FROM events
WHERE ${DOCS_PAGEVIEWS}
`;

/** Turns PostHog's query response into the SiteStats shape (src/docs/site/quest.ts). Throws on anything unexpected. */
export function parseStats(response, now = new Date()) {
  const columns = response?.columns;
  const row = response?.results?.[0];
  if (!Array.isArray(columns) || !Array.isArray(row)) throw new Error("PostHog returned no result row");
  const get = (name) => {
    const i = columns.indexOf(name);
    if (i < 0) throw new Error(`PostHog returned no ${name} column`);
    return row[i];
  };
  const int = (name) => {
    const n = Number(get(name));
    if (!Number.isFinite(n) || n < 0) throw new Error(`PostHog column ${name} is not a count`);
    return Math.floor(n);
  };
  const countries = (get("countries") ?? []).filter((c) => typeof c === "string" && /^[A-Z]{2}$/.test(c));
  const since = get("since");
  return pick({
    visitors: int("visitors"),
    sessions: int("sessions"),
    pageviews: int("pageviews"),
    countries,
    componentsExplored: int("components_explored"),
    since: since ? new Date(since).toISOString() : null,
    updatedAt: now.toISOString(),
  });
}

/** Copies only PUBLIC_FIELDS, so a field added anywhere upstream can never reach the public endpoint by accident. */
export function pick(stats) {
  return Object.fromEntries(PUBLIC_FIELDS.map((k) => [k, stats[k]]));
}

/**
 * Runs one fixed HogQL query on the pinned project and returns PostHog's raw response. Callers pass only queries
 * written in this repository. Needs a read-only PostHog personal API key. `fetchImpl` is injectable for tests.
 */
export async function runQuery({ key, query, name, host = DEFAULT_HOST, projectId = DEFAULT_PROJECT_ID, timeoutMs = 20_000, fetchImpl = fetch }) {
  if (!key) throw new Error("no PostHog key");
  const res = await fetchImpl(`${host}/api/projects/${projectId}/query/`, {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query: { kind: "HogQLQuery", query }, name }),
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!res.ok) throw new Error(`PostHog answered ${res.status}`);
  return res.json();
}

/** The community totals (SiteStats), used by the build-time snapshot and the /stats endpoint. */
export async function fetchStats({ now = () => new Date(), ...opts }) {
  return parseStats(await runQuery({ ...opts, query: QUERY, name: "goozz-ui docs site stats" }), now());
}
