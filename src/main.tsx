import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import "@/styles/index.css";
import { App } from "@/docs/App";
import { stripBase } from "@/docs/site/router";
import { isPlayPath } from "@/play/config";
import { installDocsEmulator, xrEmulateRequested } from "@/docs/xr-flag";
import { openExternalLinksInNewTab } from "@/docs/site/external-links";

const root = document.getElementById("root")!;
const app = (
  <StrictMode>
    <App path={stripBase(window.location.pathname)} />
  </StrictMode>
);
const mount = () => {
  // Pages are prerendered for search engines; hydrate when markup is present.
  if (root.hasChildNodes()) hydrateRoot(root, app);
  else createRoot(root).render(app);
  // After hydration, so the attributes it adds never meet React's first pass.
  requestAnimationFrame(() => openExternalLinksInNewTab());
};
// ?xr=emulate (docs only): install the emulated headset before anything reads navigator.xr. If the emulator fails
// to load the site still mounts.
if (xrEmulateRequested(window.location.search)) void installDocsEmulator().then(mount, mount);
else mount();

// Analytics (docs site only), in its own chunk so it never delays the first paint or hydration.
// The store (src/play) keeps its promise of no tracking: no analytics there.
if (!isPlayPath(stripBase(window.location.pathname))) void import("@/docs/analytics").then((m) => m.initAnalytics());
