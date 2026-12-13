// goozz-ui-stats: the public stats API of the Goozz UI docs, at https://framework.solo.engineer/goozz-ui/api/
// (a Cloudflare Workers route on the docs' own origin, so the page needs no CORS).
//
//   GET /goozz-ui/api/            the list of endpoints
//   GET /goozz-ui/api/<metric>    one business metric: stats, popular, components, activity, sources (metrics.mjs)
//
// The PostHog key (secret POSTHOG_PERSONAL_API_KEY, read-only) can read the whole project; what is shown is decided
// in metrics.mjs, one fixed query and one fixed output per metric. The request only picks a metric by name: its
// query string, body and headers are never read. Each answer is kept in the Workers Cache API for FRESH_SECONDS per
// data centre, plus a last-good copy for STALE_SECONDS that is served while PostHog is down.
//
// Deploy: see workers/site-stats/README.md.
import { DEFAULT_HOST, DEFAULT_PROJECT_ID, runQuery } from "../../scripts/site-stats-core.mjs";
import { METRICS } from "./metrics.mjs";

export const BASE = "/goozz-ui/api/";
export const FRESH_SECONDS = 600;
export const STALE_SECONDS = 7 * 24 * 3600;
const BROWSER_SECONDS = 60;

const json = (body, status, cacheControl, extra = {}) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": cacheControl, "X-Content-Type-Options": "nosniff", ...extra },
  });

/** "/goozz-ui/api/" -> "", "/goozz-ui/api/stats" or ".../stats/" -> "stats", anything else -> null. */
export function route(pathname) {
  if (!pathname.startsWith(BASE)) return null;
  const name = pathname.slice(BASE.length).replace(/\/$/, "");
  if (name === "") return "";
  return Object.hasOwn(METRICS, name) ? name : null;
}

export function index() {
  return {
    endpoints: Object.entries(METRICS).map(([name, m]) => ({
      path: `${BASE}${name}`, title: m.title, description: m.description, refreshSeconds: FRESH_SECONDS,
    })),
  };
}

/** The Worker's logic with its dependencies passed in, so tests can run it without Cloudflare. */
export async function handle(request, env, ctx, { cache, fetchImpl = fetch, now = () => new Date() } = {}) {
  if (request.method !== "GET" && request.method !== "HEAD") return json({ error: "method not allowed" }, 405, "no-store", { Allow: "GET, HEAD" });
  const url = new URL(request.url);
  const name = route(url.pathname);
  if (name === null) return json({ error: "not found", endpoints: BASE }, 404, `public, max-age=${BROWSER_SECONDS}`);
  if (name === "") return json(index(), 200, `public, max-age=${FRESH_SECONDS}`);

  // One cache entry per metric, whatever the query string.
  const fresh = new Request(`${url.origin}${BASE}${name}`);
  const stale = new Request(`${url.origin}${BASE}${name}?last-good`);
  const hit = await cache.match(fresh);
  if (hit) return withHeaders(hit, { "X-Stats-Cache": "hit", "Cache-Control": `public, max-age=${BROWSER_SECONDS}` });

  try {
    // Host, project and queries are pinned in code; nothing from the request or the Worker's vars is passed on.
    const run = (query) => runQuery({ key: env.POSTHOG_PERSONAL_API_KEY, query, name: `goozz-ui stats api: ${name}`, host: DEFAULT_HOST, projectId: DEFAULT_PROJECT_ID, timeoutMs: 8_000, fetchImpl });
    const body = { ...(await METRICS[name].build(run, now())), live: true };
    const res = json(body, 200, `public, max-age=${BROWSER_SECONDS}, s-maxage=${FRESH_SECONDS}`, { "X-Stats-Cache": "miss" });
    ctx.waitUntil(Promise.all([
      cache.put(fresh, json(body, 200, `public, max-age=${FRESH_SECONDS}`)),
      cache.put(stale, json(body, 200, `public, max-age=${STALE_SECONDS}`)),
    ]));
    return res;
  } catch (err) {
    const last = await cache.match(stale);
    if (last) return withHeaders(last, { "X-Stats-Cache": "stale", "Cache-Control": `public, max-age=${BROWSER_SECONDS}` });
    console.error(`goozz-ui-stats ${name}: ${err.message}`);
    return json({ error: "stats unavailable" }, 503, "no-store", { "Retry-After": "60" });
  }
}

function withHeaders(res, headers) {
  const out = new Response(res.body, res);
  for (const [k, v] of Object.entries(headers)) out.headers.set(k, v);
  return out;
}

export default {
  fetch(request, env, ctx) {
    return handle(request, env, ctx, { cache: caches.default });
  },
};
