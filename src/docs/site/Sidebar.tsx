import { GAME_COMPONENTS, NAV, NEW_COMPONENTS, pages, type NavGroup, type Page } from "../content";
import { Link, useRouter } from "./router";

function visibleGroups(path: string, nav: NavGroup[]): NavGroup[] {
  const compSlug = path.startsWith("/docs/components/") ? path.slice("/docs/components/".length) : "";
  const isSpatial = path === "/docs/spatial" || compSlug.startsWith("spatial-");
  const isGameKit = path === "/docs/game-ui" || path === "/docs/unity" || (compSlug !== "" && GAME_COMPONENTS.includes(compSlug));
  const isCoreComp = compSlug !== "" && !GAME_COMPONENTS.includes(compSlug) && !compSlug.startsWith("spatial-");
  const isFonts = path === "/docs/fonts" || path.startsWith("/docs/fonts/");
  const isPlayground = path === "/playground" || path.startsWith("/demos") || path.startsWith("/blocks");

  // Always keep "Getting started" on every docs screen, and scope the remaining groups to the active top-nav area.
  const keep = new Set<string>(["Getting started"]);
  if (path === "/") {
    return nav;
  } else if (isFonts) {
    keep.add("Fonts");
  } else if (isSpatial) {
    keep.add("Spatial (3D / VR / AR)");
  } else if (isGameKit) {
    keep.add("Game kit");
  } else if (isCoreComp) {
    keep.add("Core components");
  } else if (isPlayground) {
    keep.add("Playground");
  } else {
    keep.add("Fonts");
    keep.add("Theming");
  }
  return nav.filter((g) => keep.has(g.title));
}

export function Sidebar({ open, onNavigate }: { open: boolean; onNavigate: () => void }) {
  const { path } = useRouter();
  const groups = visibleGroups(path, NAV);
  const item = (p: Page) => (
    <Link key={p.path} to={p.path} onClick={onNavigate} aria-current={p.path === path ? "page" : undefined}>
      {p.title}
      {p.group === "Components" && NEW_COMPONENTS.includes(p.slug) && <span className="doc-side__new">New</span>}
    </Link>
  );
  const find = (paths: string[]) => paths.map((x) => pages.find((p) => p.path === x)).filter((p): p is Page => !!p);
  return (
    <aside className="doc-side" data-open={open} aria-label="Documentation">
      {groups.map((g) => (
        <div key={g.title} className="doc-side__group">
          <h4>{g.title}</h4>
          {g.sections.map((s, i) => {
            const list = find(s.paths);
            if (!list.length) return null;
            return s.title ? (
              <div key={s.title} className="doc-side__section">
                <h5>{s.title}</h5>
                {list.map(item)}
              </div>
            ) : <div key={i}>{list.map(item)}</div>;
          })}
        </div>
      ))}
    </aside>
  );
}
