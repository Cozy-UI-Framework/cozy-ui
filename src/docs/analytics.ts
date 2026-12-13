// Product analytics for the docs site only (not the npm package or the registry components).
// PostHog, shared solo.engineer project; events go through the first-party proxy at solo.engineer/ingest.
// Loaded from main.tsx after hydration, and only on the public host (not localhost, github.io or the single-file build).
import posthog from "posthog-js";

// Public project token: safe in client code.
const POSTHOG_PROJECT_TOKEN = "phc_qarLA7mS2V1swYcrdT57IjOK7ZZEYOlQO8mfxMreUFh";
export const ANALYTICS_HOST = "framework.solo.engineer";

export function initAnalytics() {
  if (typeof window === "undefined" || window.location.hostname !== ANALYTICS_HOST) return;
  posthog.init(POSTHOG_PROJECT_TOKEN, {
    api_host: "https://solo.engineer/ingest",
    ui_host: "https://us.posthog.com",
    person_profiles: "identified_only",
    autocapture: true,
    capture_pageview: "history_change",
    session_recording: { maskAllInputs: true },
  });
  posthog.register({ site: ANALYTICS_HOST, app: "goozz-ui" });
}
