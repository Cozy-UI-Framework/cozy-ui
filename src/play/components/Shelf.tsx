import { SHELVES, type PlayItem } from "../data/inventory";
import { useProgress } from "../progress";
import { Tile } from "./Tile";
import { iconFor } from "./icons";

/** A grid of capsules: every item in view, no sideways scrolling. */
export function Shelf({ shelfId, items }: { shelfId: (typeof SHELVES)[number]["id"]; items: PlayItem[] }) {
  const shelf = SHELVES.find((s) => s.id === shelfId)!;
  const Icon = iconFor(shelf.icon);
  const progress = useProgress();
  const opened = items.filter((i) => progress.state.collected.includes(i.id)).length;
  const id = `shelf-${shelf.id}`;
  return (
    <section className="pl-shelf" aria-labelledby={`${id}-h`} id={id}>
      <header className="pl-shelf__head">
        <div>
          <h2 id={`${id}-h`} className="pl-h2"><Icon size={26} aria-hidden /> {shelf.title}</h2>
          <p className="pl-muted">{shelf.blurb} <span className="pl-count" aria-label={`${opened} of ${items.length} opened`}>{opened}/{items.length}</span></p>
        </div>
      </header>
      <ul className="pl-row" aria-label={`${shelf.title}, ${items.length} items`}>
        {items.map((item) => <li key={item.id} className="pl-row__item"><Tile item={item} /></li>)}
      </ul>
    </section>
  );
}
