import * as React from "react";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { SearchGlyph } from "@/components/ui/glyphs";
import { pages, type Page } from "../content";
import { useRouter } from "./router";
import { isPlayPath, playHref } from "../../play/config";

/** The store is its own app: one search result that opens it (a normal page load). */
const STORE: Page = { slug: "made-with-goozz", path: "/play", title: "Made with Goozz", group: "Made with Goozz", description: "The Goozz Play store: finished games, apps, 3D scenes, films and artworks made with the kit, to open and collect, plus How to use Goozz." };

/** Search across every docs page (opened with ⌘K, Ctrl+K or "/"; the shortcut lives in App). Arrow keys move, Enter opens. */
export default function CommandMenu({ open, setOpen }: { open: boolean; setOpen: (o: boolean) => void }) {
  const { navigate } = useRouter();
  const [q, setQ] = React.useState("");
  const [active, setActive] = React.useState(0);
  const inputRef = React.useRef<HTMLInputElement>(null);


  const results = React.useMemo(() => {
    const s = q.trim().toLowerCase();
    const all = [STORE, ...pages];
    const list = s ? all.filter((p) => `${p.title} ${p.group} ${p.description} play store collect achievements how to use`.toLowerCase().includes(s)) : all;
    return [...list].sort((a, b) => Number(!a.title.toLowerCase().startsWith(s)) - Number(!b.title.toLowerCase().startsWith(s)));
  }, [q]);
  React.useEffect(() => setActive(0), [q]);

  const go = (p: Page) => { setOpen(false); setQ(""); if (isPlayPath(p.path)) window.location.assign(playHref("/")); else navigate(p.path); };
  const groups = ["Made with Goozz", "Getting started", "Fonts", "Components", "Demos", "Blocks"].map((g) => ({ g, items: results.filter((r) => r.group === g) })).filter((x) => x.items.length);
  const flat = groups.flatMap((x) => x.items);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="site-cmd" showCloseButton={false} onOpenAutoFocus={() => setTimeout(() => inputRef.current?.focus(), 0)}>
        <DialogTitle className="sr-only">Search documentation</DialogTitle>
        <DialogDescription className="sr-only">Type to filter pages, use the arrow keys to move and Enter to open.</DialogDescription>
        <div className="site-cmd__input">
          <SearchGlyph aria-hidden />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search components and docs…"
            aria-label="Search"
            role="combobox"
            aria-expanded
            aria-controls="cmd-list"
            aria-activedescendant={flat[active] ? `cmd-${flat[active].slug}` : undefined}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(flat.length - 1, a + 1)); }
              if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(0, a - 1)); }
              if (e.key === "Enter" && flat[active]) go(flat[active]);
            }}
          />
          <kbd>Esc</kbd>
        </div>
        <div className="site-cmd__list" id="cmd-list" role="listbox" aria-label="Pages">
          {flat.length === 0 && <p className="site-cmd__empty">No results for “{q}”.</p>}
          {groups.map(({ g, items }) => (
            <div key={g} role="group" aria-label={g}>
              <div className="site-cmd__group">{g}</div>
              {items.map((p) => {
                const i = flat.indexOf(p);
                return (
                  <div
                    key={p.slug}
                    id={`cmd-${p.slug}`}
                    role="option"
                    aria-selected={i === active}
                    className="site-cmd__item"
                    onMouseMove={() => setActive(i)}
                    onClick={() => go(p)}
                  >
                    <span>{p.title}</span>
                    <span className="site-cmd__desc">{p.description}</span>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
