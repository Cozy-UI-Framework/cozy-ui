import { useRef } from "react";
import { Button } from "@/components/ui/button";
import { SHELVES, type PlayItem } from "../data/inventory";
import { useProgress } from "../progress";
import { Tile } from "./Tile";
import { ChevronLeft, ChevronRight } from "./icons";
import { iconFor } from "./icons";

/** A horizontal row of capsules: scroll-snap, reachable with Tab (each tile has links), with Previous and Next buttons for pointers and screen readers. */
export function Shelf({ shelfId, items, grid = false }: { shelfId: (typeof SHELVES)[number]["id"]; items: PlayItem[]; grid?: boolean }) {
  const shelf = SHELVES.find((s) => s.id === shelfId)!;
  const Icon = iconFor(shelf.icon);
  const progress = useProgress();
  const row = useRef<HTMLUListElement>(null);
  const opened = items.filter((i) => progress.state.collected.includes(i.id)).length;
  const scroll = (dir: 1 | -1) => {
    const el = row.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: dir * Math.max(260, el.clientWidth * 0.85), behavior: reduced ? "auto" : "smooth" });
  };
  const id = `shelf-${shelf.id}`;
  return (
    <section className="pl-shelf" data-grid={grid || undefined} aria-labelledby={`${id}-h`} id={id}>
      <header className="pl-shelf__head">
        <div>
          <h2 id={`${id}-h`} className="pl-h2"><Icon size={26} aria-hidden /> {shelf.title}</h2>
          <p className="pl-muted">{shelf.blurb} <span className="pl-count" aria-label={`${opened} of ${items.length} opened`}>{opened}/{items.length}</span></p>
        </div>
        {!grid && <div className="pl-shelf__nav">
          <Button variant="outline" size="icon" onClick={() => scroll(-1)} aria-label={`Scroll ${shelf.title} left`}><ChevronLeft size={20} tint={false} aria-hidden /></Button>
          <Button variant="outline" size="icon" onClick={() => scroll(1)} aria-label={`Scroll ${shelf.title} right`}><ChevronRight size={20} tint={false} aria-hidden /></Button>
        </div>}
      </header>
      <ul className="pl-row" ref={row} aria-label={`${shelf.title}, ${items.length} items`}>
        {items.map((item) => <li key={item.id} className="pl-row__item"><Tile item={item} /></li>)}
      </ul>
    </section>
  );
}
