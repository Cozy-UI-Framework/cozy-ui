// The store: its own layout (no docs header, sidebar or table of contents), its own router and its own styles. Mounted by
// src/docs/App.tsx for every path under PLAY_BASE today; at play.goozz.io it would be the whole app (see README.md).
import { lazy, Suspense, useEffect, useState } from "react";
import "./play.css";
import { TooltipProvider } from "@/components/ui/tooltip";
import { PaperRuntime } from "@/docs/site/PaperRuntime";
import { ITEMS } from "./data/source";
import { DOCS_ORIGIN, playFileUrl, playUrl, REPO, stripPlayBase } from "./config";
import { playerIdOf, playMeta } from "./meta";
import { PlayLink, PlayRouter, usePlayRouter } from "./router";
import { ProgressProvider } from "./progress";
import { StoreProvider } from "./store";
import { TopBar } from "./components/TopBar";
import { StorePage } from "./pages/StorePage";
import { ItemPage } from "./pages/ItemPage";
import { NotFound } from "./pages/NotFound";

const CollectionPage = lazy(() => import("./pages/CollectionPage").then((m) => ({ default: m.CollectionPage })));
const PlayerPage = lazy(() => import("./pages/PlayerPage").then((m) => ({ default: m.PlayerPage })));
const HowToPage = lazy(() => import("./pages/HowToPage").then((m) => ({ default: m.HowToPage })));
const Toaster = lazy(() => import("@/components/ui/sonner").then((m) => ({ default: m.Toaster })));

/** Toasts mount after hydration, so the page never re-renders for them. */
function LazyToaster() {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  return ready ? <Suspense fallback={null}><Toaster /></Suspense> : null;
}

function Page({ path }: { path: string }) {
  if (path === "/") return <StorePage />;
  if (path === "/collection") return <CollectionPage />;
  if (path === "/how-to") return <HowToPage />;
  const player = playerIdOf(path);
  if (player) return ITEMS.some((i) => i.id === player && i.game) ? <PlayerPage id={player} key={player} /> : <NotFound />;
  const id = path.slice(1);
  if (ITEMS.some((i) => i.id === id)) return <ItemPage id={id} key={id} />;
  return <NotFound />;
}

function Shell() {
  const { path } = usePlayRouter();
  const player = playerIdOf(path) !== null;   // the player is its own full-viewport shell: no store header or footer around it
  useEffect(() => {
    const m = playMeta(path, ITEMS);
    document.title = m.title;
    document.querySelector('meta[name="description"]')?.setAttribute("content", m.description);
    document.querySelector('link[rel="canonical"]')?.setAttribute("href", playUrl(player ? `/${playerIdOf(path)}` : path));
  }, [path]);
  return (
    <TooltipProvider>
    <div className="play" data-player={player || undefined}>
      <LazyToaster />
      <PaperRuntime />
      <a href="#play-main" className="skip-link">Skip to content</a>
      {!player && <TopBar />}
      <main id="play-main" tabIndex={-1}>
        <Suspense fallback={<div className="pl-page pl-loading" role="status">Loading</div>}>
          <Page path={path} />
        </Suspense>
      </main>
      {!player && <footer className="pl-footer">
        <div className="pl-footer__inner">
          <p><strong>Goozz Play</strong>: finished games, apps and films made with <a href={DOCS_ORIGIN + "/"}>Goozz UI</a>. Free and open source (<a href={`${REPO}/blob/main/LICENSE`} rel="noopener">MIT</a>). No accounts, no ads, no tracking in this store: your progress lives in this browser only.</p>
          <p>
            <PlayLink to="/how-to">How to use Goozz</PlayLink> · <PlayLink to="/collection">Your collection</PlayLink> · <a href={`${DOCS_ORIGIN}/docs/`}>Docs</a> · <a href={`${DOCS_ORIGIN}/playground/`}>Playground</a> ·{" "}
            <a href={`${DOCS_ORIGIN}/llms.txt`}>llms.txt</a> · <a href={playFileUrl("catalog.json")}>catalog.json</a> · <a href={`${REPO}/issues/new/choose`} rel="noopener">Made something with Goozz? Submit it</a>
          </p>
        </div>
      </footer>}
    </div>
    </TooltipProvider>
  );
}

/** `path` is the full site path, store prefix included. */
export function PlayApp({ path }: { path: string }) {
  return (
    <PlayRouter initialPath={stripPlayBase(path)}>
      <StoreProvider items={ITEMS}>
        <ProgressProvider items={ITEMS}>
          <Shell />
        </ProgressProvider>
      </StoreProvider>
    </PlayRouter>
  );
}
