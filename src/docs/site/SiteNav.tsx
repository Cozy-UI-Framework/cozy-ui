// The header's navigation on desktop: four small menus and one link, each with its icon. A menu is a disclosure (a
// button with aria-expanded that shows a list of links), not an ARIA menu: the links stay links. Keyboard: Enter,
// Space or ArrowDown on a button opens it on its first link; ArrowUp opens it on its last; ArrowDown/ArrowUp, Home
// and End move between its links; ArrowLeft/ArrowRight move between the buttons; Escape closes it and puts focus
// back on its button; Tab out of it, a click outside or a link closes it. Touch: a tap opens and a second tap closes.
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { ChevronDown } from "@goozz-ui/icons";
import { Link, useRouter } from "./router";
import { NavIcon } from "./nav-icons";
import { activeNavId, isNavMenu, SITE_NAV, siteArea, type NavGroupMenu } from "./site-nav";
import { GAME_COMPONENTS } from "../content";

const focusables = (el: HTMLElement | null) => (el ? [...el.querySelectorAll<HTMLElement>("[data-site-nav-trigger]")] : []);

function NavMenu({ menu, active, open, setOpen, path }: {
  menu: NavGroupMenu; active: boolean; open: boolean; setOpen: (open: boolean) => void; path: string;
}) {
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [highlight, setHighlight] = useState(-1);
  const focusOnOpen = useRef<number | null>(null);

  const focusItem = (i: number) => {
    const links = panel.current ? [...panel.current.querySelectorAll<HTMLAnchorElement>("a")] : [];
    if (!links.length) return;
    const n = (i + links.length) % links.length;
    links[n].focus();
    setHighlight(n);
  };

  useEffect(() => {
    if (!open) { setHighlight(-1); return; }
    if (focusOnOpen.current !== null) {
      focusItem(focusOnOpen.current);
      focusOnOpen.current = null;
    }
  }, [open]);

  const openAt = (i: number) => {
    if (open) focusItem(i);
    else { focusOnOpen.current = i; setOpen(true); }
  };

  const onTriggerKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === "ArrowDown") { e.preventDefault(); openAt(0); }
    else if (e.key === "ArrowUp") { e.preventDefault(); openAt(-1); }
    else if (e.key === "Escape" && open) { e.preventDefault(); setOpen(false); }
  };

  const onPanelKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const links = panel.current ? [...panel.current.querySelectorAll<HTMLAnchorElement>("a")] : [];
    const at = links.indexOf(document.activeElement as HTMLAnchorElement);
    if (e.key === "ArrowDown") { e.preventDefault(); focusItem(at + 1); }
    else if (e.key === "ArrowUp") { e.preventDefault(); focusItem(at - 1); }
    else if (e.key === "Home") { e.preventDefault(); focusItem(0); }
    else if (e.key === "End") { e.preventDefault(); focusItem(-1); }
    else if (e.key === "Escape") { e.preventDefault(); setOpen(false); trigger.current?.focus(); }
  };

  return (
    <div
      className="site-nav__item"
      data-open={open || undefined}
      onBlur={(e) => { if (open && !e.currentTarget.contains(e.relatedTarget as Node | null)) setOpen(false); }}
    >
      <button
        ref={trigger}
        type="button"
        className="site-nav__trigger"
        data-site-nav-trigger=""
        data-active={active || undefined}
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen(!open)}
        onKeyDown={onTriggerKey}
      >
        <NavIcon name={menu.icon} size={17} />
        <span>{menu.label}</span>
        <ChevronDown className="site-nav__chevron" size={13} strokeWidth={2.6} tint={false} aria-hidden />
      </button>
      <div ref={panel} id={id} className="gz-menu site-nav__panel" hidden={!open} onKeyDown={onPanelKey} onPointerLeave={() => {
        // the pointer leaves: the highlight goes back to the focused link, if any, so focus stays visible
        const links = panel.current ? [...panel.current.querySelectorAll("a")] : [];
        setHighlight(links.indexOf(document.activeElement as HTMLAnchorElement));
      }}>
        <ul className="site-nav__list" aria-label={menu.label}>
          {menu.items.map((item, i) => (
            <li key={item.to}>
              <Link
                to={item.to}
                className="gz-menu__item site-nav__link"
                data-highlighted={highlight === i ? "" : undefined}
                aria-current={item.to === path ? "page" : undefined}
                onPointerMove={() => setHighlight(i)}
                onFocus={() => setHighlight(i)}
                onClick={() => setOpen(false)}
              >
                <NavIcon name={item.icon} size={20} className="site-nav__link-icon" />
                <span className="site-nav__link-text">
                  <span className="site-nav__link-label">{item.label}</span>
                  {item.hint && <span className="site-nav__link-hint">{item.hint}</span>}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function SiteNav() {
  const { path } = useRouter();
  const [open, setOpen] = useState<string | null>(null);
  const root = useRef<HTMLElement>(null);
  const activeId = activeNavId(siteArea(path, GAME_COMPONENTS));

  // A click or tap anywhere outside the open menu closes it; so does a navigation.
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(null); };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [open]);
  useEffect(() => setOpen(null), [path]);

  // ArrowLeft / ArrowRight on a top-level button or link moves to the next one (and closes an open menu).
  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const all = focusables(root.current);
    const at = all.indexOf(e.target as HTMLElement);
    if (at < 0) return;
    e.preventDefault();
    setOpen(null);
    all[(at + (e.key === "ArrowRight" ? 1 : -1) + all.length) % all.length].focus();
  };

  return (
    <nav ref={root} className="site-nav" aria-label="Main" onKeyDown={onKeyDown}>
      {SITE_NAV.map((entry) => isNavMenu(entry) ? (
        <NavMenu
          key={entry.id}
          menu={entry}
          path={path}
          active={entry.id === activeId}
          open={open === entry.id}
          setOpen={(o) => setOpen(o ? entry.id : null)}
        />
      ) : (
        <Link key={entry.id} to={entry.to} className="site-nav__trigger site-nav__link-top" data-site-nav-trigger="" data-active={entry.id === activeId || undefined} aria-current={entry.to === path ? "page" : entry.id === activeId ? "true" : undefined}>
          <NavIcon name={entry.icon} size={17} />
          <span>{entry.label}</span>
        </Link>
      ))}
    </nav>
  );
}
