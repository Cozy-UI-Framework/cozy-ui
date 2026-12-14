import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb";
import { FONT_FAMILIES } from "./fonts";
import { blocks, components, demos, GAME_COMPONENTS, pageByPath, pages, SITE, SPATIAL_COMPONENTS } from "./content";
import { StageLoading } from "./site/StageLoading";
import { PaperRuntime } from "./site/PaperRuntime";

// One chunk per page: a visitor downloads the shell plus the page they open.
const ComponentPage = lazy(() => import("./pages/ComponentPage").then((m) => ({ default: m.ComponentPage })));
const Home = lazy(() => import("./pages/Home").then((m) => ({ default: m.Home })));
const Introduction = lazy(() => import("./pages/Introduction").then((m) => ({ default: m.Introduction })));
const Installation = lazy(() => import("./pages/Installation").then((m) => ({ default: m.Installation })));
const Palettes = lazy(() => import("./pages/Palettes").then((m) => ({ default: m.Palettes })));
const Motion = lazy(() => import("./pages/Motion").then((m) => ({ default: m.Motion })));
const Materials = lazy(() => import("./pages/Materials").then((m) => ({ default: m.Materials })));
const Tokens = lazy(() => import("./pages/Tokens").then((m) => ({ default: m.Tokens })));
const Sound = lazy(() => import("./pages/Sound").then((m) => ({ default: m.Sound })));
const Spatial = lazy(() => import("./pages/Spatial").then((m) => ({ default: m.Spatial })));
const PlayApp = lazy(() => import("../play/PlayApp").then((m) => ({ default: m.PlayApp })));
const Showcase = lazy(() => import("./pages/Showcase").then((m) => ({ default: m.Showcase })));
const Playground = lazy(() => import("./pages/Playground").then((m) => ({ default: m.Playground })));
const ExamplePage = lazy(() => import("./pages/ExamplePage").then((m) => ({ default: m.ExamplePage })));
const Mcp = lazy(() => import("./pages/Mcp").then((m) => ({ default: m.Mcp })));
const Unity = lazy(() => import("./pages/Unity").then((m) => ({ default: m.Unity })));
const IconsPage = lazy(() => import("./pages/Icons").then((m) => ({ default: m.IconsPage })));
const Fonts = lazy(() => import("./pages/Fonts").then((m) => ({ default: m.Fonts })));
const FontFamilyPage = lazy(() => import("./pages/FontFamily").then((m) => ({ default: m.FontFamilyPage })));
const GameUi = lazy(() => import("./pages/GameUi").then((m) => ({ default: m.GameUi })));
// Not needed for the first paint: loaded on demand.
const CommandMenu = lazy(() => import("./site/CommandMenu"));
const Toaster = lazy(() => import("@/components/ui/sonner").then((m) => ({ default: m.Toaster })));
import { Footer } from "./site/Footer";
import { Header } from "./site/Header";
import { Sidebar } from "./site/Sidebar";
import { Toc } from "./site/Toc";
import { Link, RouterProvider, useRouter, withBase } from "./site/router";
import { setPalette } from "./site/palette";
import { lockScroll } from "./site/scroll-lock";
import { isPlayPath } from "../play/config";

/** The width at and under which the sidebar is a drawer behind the menu button (docs.css, @media (max-width: 900px)). */
const DRAWER_QUERY = "(max-width: 900px)";

/** Toasts mount after hydration in their own component, so the page itself never re-renders for them. */
function LazyToaster() {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  return ready ? <Suspense fallback={null}><Toaster /></Suspense> : null;
}

function DocContent({ path }: { path: string }) {
  const comp = components.find((c) => `/docs/components/${c.slug}` === path);
  if (comp) return <ComponentPage key={comp.slug} doc={comp} />;
  if (demos.some((d) => `/demos/${d.slug}` === path) || blocks.some((b) => `/blocks/${b.slug}` === path)) return <ExamplePage path={path} />;
  const font = FONT_FAMILIES.find((f) => `/docs/fonts/${f.slug}` === path);
  if (font) return <FontFamilyPage key={font.slug} slug={font.slug} />;
  switch (path) {
    case "/docs": return <Introduction />;
    case "/docs/installation": return <Installation />;
    case "/docs/palettes": return <Palettes onPick={setPalette} />;
    case "/docs/motion": return <Motion />;
    case "/docs/materials": return <Materials />;
    case "/docs/tokens": return <Tokens />;
    case "/docs/sound": return <Sound />;
    case "/docs/spatial": return <Spatial />;
    case "/showcase": return <Showcase />;
    case "/playground": return <Playground />;
    case "/docs/unity": return <Unity />;
    case "/docs/icons": return <IconsPage />;
    case "/docs/game-ui": return <GameUi />;
    case "/docs/mcp": return <Mcp />;
    case "/docs/fonts": return <Fonts />;
    default:
      return (
        <>
          <h1 className="doc-h1">Page not found</h1>
          <p className="doc-lead">That page doesn’t exist. Try the search (⌘K) or start from the <Link to="/docs">introduction</Link>.</p>
        </>
      );
  }
}

function Shell() {
  const { path } = useRouter();
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState(false);
  const [searchLoaded, setSearchLoaded] = useState(false);
  const openSearch = () => { setSearchLoaded(true); setSearch(true); };
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      const typing = t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable;
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing)) {
        e.preventDefault();
        openSearch();
      }
    };
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  }, []);
  const page = pageByPath(path);
  const menuButton = useRef<HTMLButtonElement>(null);

  // The phone drawer: while it is open the page behind it holds still (the drawer scrolls on its own), Escape closes
  // it and gives focus back to the menu button, and growing the window past the drawer width closes it.
  useEffect(() => {
    if (!menu) return;
    const unlock = lockScroll(document, window);
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.defaultPrevented) return;
      setMenu(false);
      menuButton.current?.focus();
    };
    const wide = window.matchMedia(DRAWER_QUERY);
    const onWide = () => { if (!wide.matches) setMenu(false); };
    window.addEventListener("keydown", onKey);
    wide.addEventListener("change", onWide);
    return () => {
      unlock();
      window.removeEventListener("keydown", onKey);
      wide.removeEventListener("change", onWide);
    };
  }, [menu]);

  useEffect(() => {
    setMenu(false);
    const title = path === "/" ? `${SITE.name}: ${SITE.tagline}` : page?.group === "Components" ? `${page.title}: playful 3D React component for shadcn/ui · ${SITE.name}` : `${page?.title ?? "Not found"} · ${SITE.name}`;
    document.title = title;
    document.querySelector('meta[name="description"]')?.setAttribute("content", page?.description ?? SITE.description);
    document.querySelector('link[rel="canonical"]')?.setAttribute("href", `${SITE.url}${path === "/" ? "/" : `${path}/`}`);
  }, [path, page]);

  const idx = page ? pages.indexOf(page) : -1;
  const prev = idx > 0 ? pages[idx - 1] : undefined;
  const next = idx >= 0 ? pages[idx + 1] : undefined;
  const isHome = path === "/";
  // A Spatial component page is a 3D playground like the Pump Station: it takes the wide column, so the stage and
  // every control on it are drawn larger.
  const isWideDemo = path === "/playground" || path.startsWith("/demos/") || path.startsWith("/blocks/") || path.startsWith("/docs/components/spatial-");

  return (
    <>
      <LazyToaster />
      <PaperRuntime />
      <a href="#main" className="skip-link">Skip to content</a>
      <div className="site-shell">
        <Header onSearch={openSearch} menuOpen={menu} onMenu={() => setMenu((m) => !m)} menuButton={menuButton} />
        {searchLoaded && <Suspense fallback={null}><CommandMenu open={search} setOpen={setSearch} /></Suspense>}
        {isHome ? (
          <main id="main" className="site-container">
            {menu && <Sidebar open onNavigate={() => setMenu(false)} />}
            <Suspense fallback={<StageLoading />}>
              <Home />
            </Suspense>
          </main>
        ) : (
          <div className={isWideDemo ? "site-container doc-layout doc-layout--wide" : "site-container doc-layout"}>
            <Sidebar open={menu} onNavigate={() => setMenu(false)} />
            <main id="main" className={isWideDemo ? "doc-main doc-main--wide" : "doc-main"}>
              <Breadcrumb className="mb-4">
                <BreadcrumbList>
                  <BreadcrumbItem><BreadcrumbLink asChild><Link to={path === "/playground" || path.startsWith("/demos") || path.startsWith("/blocks") ? "/playground" : "/docs"}>{path === "/playground" || path.startsWith("/demos") || path.startsWith("/blocks") ? "Playground" : "Docs"}</Link></BreadcrumbLink></BreadcrumbItem>
                  {page?.group === "Components" && GAME_COMPONENTS.includes(page.slug) && (<><BreadcrumbSeparator /><BreadcrumbItem><BreadcrumbLink asChild><Link to="/docs/game-ui">Game kit</Link></BreadcrumbLink></BreadcrumbItem></>)}
                  {page?.group === "Components" && SPATIAL_COMPONENTS.includes(page.slug) && (<><BreadcrumbSeparator /><BreadcrumbItem><BreadcrumbLink asChild><Link to="/docs/spatial">Spatial (3D / VR / AR)</Link></BreadcrumbLink></BreadcrumbItem></>)}
                  {page?.group === "Components" && !GAME_COMPONENTS.includes(page.slug) && !SPATIAL_COMPONENTS.includes(page.slug) && (<><BreadcrumbSeparator /><BreadcrumbItem><BreadcrumbLink asChild><Link to="/docs/components/button">Components</Link></BreadcrumbLink></BreadcrumbItem></>)}
                  {page?.group === "Fonts" && path !== "/docs/fonts" && (<><BreadcrumbSeparator /><BreadcrumbItem><BreadcrumbLink asChild><Link to="/docs/fonts">Fonts</Link></BreadcrumbLink></BreadcrumbItem></>)}
                  {page && path !== "/docs" && path !== "/playground" && (<><BreadcrumbSeparator /><BreadcrumbItem><BreadcrumbPage>{page.title}</BreadcrumbPage></BreadcrumbItem></>)}
                </BreadcrumbList>
              </Breadcrumb>
              <article className="doc-article">
                <Suspense fallback={<StageLoading />}>
                  <DocContent path={path} />
                </Suspense>
              </article>
              <nav className="doc-pager" aria-label="Previous and next page">
                {prev ? <Link className="doc-pager__card" to={prev.path}><span>Previous</span>{prev.title}</Link> : <span />}
                {next ? <Link className="doc-pager__card doc-pager__card--next" to={next.path}><span>Next</span>{next.title}</Link> : <span />}
              </nav>
            </main>
            {!isWideDemo && <Toc />}
          </div>
        )}
        <Footer />
      </div>
    </>
  );
}

export function App({ path }: { path: string }) {
  // The store (src/play) is its own app with its own layout; the docs shell never renders around it.
  if (isPlayPath(path)) return <Suspense fallback={null}><PlayApp path={path} /></Suspense>;
  return (
    <RouterProvider initialPath={path}>
      <Shell />
    </RouterProvider>
  );
}

export { withBase };
