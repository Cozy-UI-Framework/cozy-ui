import { lazy, Suspense } from "react";
import { Button } from "@/components/ui/button";
import { CloseGlyph, SearchGlyph } from "@/components/ui/glyphs";
import { PaletteButton } from "./PaletteButton";
import { MaterialButton } from "./MaterialButton";
import { FontButton } from "./FontButton";
import { setFont, setMaterial, setPalette, useFont, useMaterial, usePalette } from "./palette";

// The palette menu pulls in Radix menu + floating-ui; load it as its own chunk.
const PaletteMenu = lazy(() => import("./PaletteMenu"));
const MaterialMenu = lazy(() => import("./MaterialMenu"));
const FontMenu = lazy(() => import("./FontMenu"));
import { GAME_COMPONENTS, NPM_URL, SITE, VERSION } from "../content";
import { Link, useRouter, withBase } from "./router";

export function GitHubIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden {...props}>
      <path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.9 1.52 2.34 1.08 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.64 0 0 .84-.27 2.75 1.02a9.6 9.6 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.37.2 2.39.1 2.64.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.85v2.75c0 .27.18.58.69.48A10 10 0 0 0 12 2Z" />
    </svg>
  );
}

export function Header({ onSearch, menuOpen, onMenu }: {
  onSearch: () => void;
  menuOpen: boolean;
  onMenu: () => void;
}) {
  const { path } = useRouter();
  const palette = usePalette();
  const material = useMaterial();
  const font = useFont();
  const compSlug = path.startsWith("/docs/components/") ? path.slice("/docs/components/".length) : "";
  const isSpatial = path === "/docs/spatial" || compSlug.startsWith("spatial-");
  const isGameKit = path === "/docs/game-ui" || path === "/docs/unity" || (compSlug !== "" && GAME_COMPONENTS.includes(compSlug));
  const isCoreComp = compSlug !== "" && !GAME_COMPONENTS.includes(compSlug) && !compSlug.startsWith("spatial-");
  const isPlayground = path === "/playground" || path.startsWith("/demos") || path.startsWith("/blocks");
  const isFonts = path === "/docs/fonts" || path.startsWith("/docs/fonts/");
  const nav = [
    { to: "/docs", label: "Docs", active: path === "/docs" || (path.startsWith("/docs/") && !path.startsWith("/docs/components") && path !== "/docs/game-ui" && path !== "/docs/spatial" && path !== "/docs/unity" && path !== "/docs/palettes" && !isFonts) },
    { to: "/docs/components/button", label: "Components", active: isCoreComp },
    { to: "/docs/game-ui", label: "Game Kit", active: isGameKit },
    { to: "/docs/spatial", label: "Spatial", active: isSpatial },
    { to: "/playground", label: "Playground", active: isPlayground },
    { to: "/docs/palettes", label: "Palettes", active: path === "/docs/palettes" },
    { to: "/docs/fonts", label: "Fonts", active: isFonts },
  ];
  return (
    <header className="site-header">
      <div className="site-header__inner">
        <Button size="icon-sm" variant="ghost" className="site-menu-btn" aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen} onClick={onMenu}>
          {menuOpen ? <CloseGlyph /> : <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden><path d="M5 7h14M5 12h14M5 17h14" /></svg>}
        </Button>
        <Link to="/" className="site-logo" aria-label="Goozz UI home">
          <img src={withBase("/logo.svg")} alt="" width={32} height={32} />
          <span>{SITE.name}</span>
        </Link>
        <a className="site-version" href={NPM_URL} rel="noopener" title={`@goozz-ui/ui ${VERSION} on npm`}>v{VERSION}</a>
        <nav className="site-nav" aria-label="Main">
          {nav.map((n) => <Link key={n.label} to={n.to} aria-current={n.active ? "page" : undefined}>{n.label}</Link>)}
        </nav>
        <div className="site-header__end">
          <button type="button" className="site-search" onClick={onSearch} aria-label="Search documentation">
            <SearchGlyph aria-hidden />
            <span className="site-search__text">Search docs…</span>
            <kbd>⌘K</kbd>
          </button>
          <Suspense fallback={<MaterialButton material={material} />}>
            <MaterialMenu material={material} setMaterial={setMaterial} />
          </Suspense>
          <Suspense fallback={<FontButton font={font} />}>
            <FontMenu font={font} setFont={setFont} />
          </Suspense>
          <Suspense fallback={<PaletteButton palette={palette} />}>
            <PaletteMenu palette={palette} setPalette={setPalette} />
          </Suspense>
          <a className="site-icon-btn" href={SITE.repo} aria-label="Goozz UI on GitHub" title="GitHub" rel="noopener">
            <GitHubIcon width={20} height={20} />
          </a>
        </div>
      </div>
    </header>
  );
}
