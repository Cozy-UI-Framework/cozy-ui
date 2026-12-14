import { useEffect, useRef, useState } from "react";
import { ChevronDown } from "@goozz-ui/icons";
import { GAME_COMPONENTS, NAV, NEW_COMPONENTS, pages, type NavGroup, type Page } from "../content";
import { Link, useRouter } from "./router";
import { NavIcon } from "./nav-icons";
import { activeNavId, isNavMenu, SITE_NAV, sidebarIcon, siteArea, type NavGroupMenu } from "./site-nav";
import { scrollTopToReveal } from "./scroll-lock";

function visibleGroups(path: string, nav: NavGroup[]): NavGroup[] {
  const area = siteArea(path, GAME_COMPONENTS);
  if (area === "home") return nav;
  // Always keep "Getting started" on every docs screen, and scope the remaining groups to the active top-nav area.
  const keep = new Set<string>(["Getting started"]);
  if (area === "fonts") keep.add("Fonts");
  else if (area === "spatial") keep.add("Spatial (3D / VR / AR)");
  else if (area === "game") keep.add("Game kit");
  else if (area === "components") keep.add("Core components");
  else if (area === "made" || area === "playground") keep.add("Made with Goozz");
  else { keep.add("Fonts"); keep.add("Theming"); }
  return nav.filter((g) => keep.has(g.title));
}

/** One group of the top navigation inside the phone drawer: a disclosure with its links. */
function BrowseGroup({ menu, path, active, onNavigate }: { menu: NavGroupMenu; path: string; active: boolean; onNavigate: () => void }) {
  const [open, setOpen] = useState(active);
  const id = `site-browse-${menu.id}`;
  return (
    <li className="site-browse__group" data-open={open || undefined}>
      <button type="button" className="site-browse__trigger" data-active={active || undefined} aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
        <NavIcon name={menu.icon} />
        <span>{menu.label}</span>
        <ChevronDown className="site-browse__chevron" size={16} strokeWidth={2.6} tint={false} aria-hidden />
      </button>
      <ul id={id} className="site-browse__list" hidden={!open}>
        {menu.items.map((item) => (
          <li key={item.to}>
            <Link to={item.to} onClick={onNavigate} aria-current={item.to === path ? "page" : undefined}>
              <NavIcon name={item.icon} size={16} />
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </li>
  );
}

/** The top navigation as the phone drawer shows it (hidden on desktop, where the header carries it). */
function Browse({ path, onNavigate }: { path: string; onNavigate: () => void }) {
  const activeId = activeNavId(siteArea(path, GAME_COMPONENTS));
  return (
    <nav className="site-browse" aria-label="Site">
      <ul>
        {SITE_NAV.map((entry) => isNavMenu(entry) ? (
          <BrowseGroup key={entry.id} menu={entry} path={path} active={entry.id === activeId} onNavigate={onNavigate} />
        ) : (
          <li key={entry.id} className="site-browse__group">
            <Link to={entry.to} className="site-browse__trigger" data-active={entry.id === activeId || undefined} onClick={onNavigate} aria-current={entry.to === path ? "page" : undefined}>
              <NavIcon name={entry.icon} />
              <span>{entry.label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function Sidebar({ open, onNavigate }: { open: boolean; onNavigate: () => void }) {
  const { path } = useRouter();
  const groups = visibleGroups(path, NAV);
  const ref = useRef<HTMLElement>(null);

  // The current page's link is brought into view inside the sidebar (never by scrolling the page): on desktop when
  // the page changes, in the drawer each time it opens.
  useEffect(() => {
    const side = ref.current;
    const link = side?.querySelector<HTMLElement>('.doc-side__groups a[aria-current="page"]');
    if (!side || !link || side.clientHeight === 0) return;
    const top = link.getBoundingClientRect().top - side.getBoundingClientRect().top + side.scrollTop;
    side.scrollTop = scrollTopToReveal(side, { top, height: link.offsetHeight });
  }, [path, open]);

  const item = (p: Page) => (
    <Link key={p.path} to={p.path} onClick={onNavigate} aria-current={p.path === path ? "page" : undefined}>
      {p.title}
      {p.group === "Components" && NEW_COMPONENTS.includes(p.slug) && <span className="doc-side__new">New</span>}
    </Link>
  );
  const find = (paths: string[]) => paths.map((x) => pages.find((p) => p.path === x)).filter((p): p is Page => !!p);
  return (
    <aside ref={ref} id="site-drawer" className="doc-side" data-open={open} aria-label="Documentation">
      {open && <Browse path={path} onNavigate={onNavigate} />}
      <div className="doc-side__groups">
        {groups.map((g) => (
          <div key={g.title} className="doc-side__group">
            <h4><NavIcon name={sidebarIcon(g.title)} size={20} />{g.title}</h4>
            {g.sections.map((s, i) => {
              const list = find(s.paths);
              if (!list.length) return null;
              return s.title ? (
                <div key={s.title} className="doc-side__section">
                  <h5><NavIcon name={sidebarIcon(s.title)} size={16} />{s.title}</h5>
                  {list.map(item)}
                </div>
              ) : <div key={i}>{list.map(item)}</div>;
            })}
          </div>
        ))}
      </div>
    </aside>
  );
}
