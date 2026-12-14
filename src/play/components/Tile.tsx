import { useRef, type PointerEvent } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Tags } from "./Tags";
import { SHELVES, type PlayItem } from "../data/inventory";
import { PlayLink } from "../router";
import { useProgress } from "../progress";
import { Cover } from "./Cover";
import { PlayButton } from "./PlayButton";
import { Check } from "@goozz-ui/icons";

/** Rich hover without extra DOM work: the pointer's position sets four CSS variables (tilt and glow), only for a fine pointer and only without reduced motion. */
export function useTilt<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const onPointerMove = (e: PointerEvent<T>) => {
    const el = ref.current;
    if (!el || e.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    el.style.setProperty("--mx", `${Math.round(x * 100)}%`);
    el.style.setProperty("--my", `${Math.round(y * 100)}%`);
    el.style.setProperty("--rx", `${((0.5 - y) * 5).toFixed(2)}deg`);
    el.style.setProperty("--ry", `${((x - 0.5) * 7).toFixed(2)}deg`);
  };
  const onPointerLeave = () => { const el = ref.current; if (el) for (const v of ["--mx", "--my", "--rx", "--ry"]) el.style.removeProperty(v); };
  return { ref, onPointerMove, onPointerLeave };
}

/** A wide capsule tile of the store: art, name, one-line pitch, tags and Play. Hover (or keyboard focus) zooms the art and reveals what is inside. */
export function Tile({ item, eager = false }: { item: PlayItem; eager?: boolean }) {
  const progress = useProgress();
  const collected = progress.state.collected.includes(item.id);
  const tilt = useTilt<HTMLDivElement>();
  const shelf = SHELVES.find((s) => s.id === item.category)!;
  return (
    <Card className="pl-tile" data-collected={collected || undefined} data-category={item.category}>
      <div className="pl-tile__media" {...tilt}>
        <Cover item={item} eager={eager} />
        <div className="pl-tile__reveal" aria-hidden="true">
          <strong>Inside</strong>
          <ul>{item.inside.slice(0, 3).map((line) => <li key={line}>{line}</li>)}</ul>
        </div>
        <span className="pl-tile__shelf">{shelf.short}</span>
        {collected && <Badge variant="success" className="pl-tile__badge"><Check size={14} tint={false} aria-hidden /> Collected</Badge>}
      </div>
      <CardContent className="pl-tile__body">
        <p className="pl-tile__tagline">{item.tagline}</p>
        <h3 className="pl-tile__title"><PlayLink to={`/${item.id}`} className="pl-tile__link">{item.title}</PlayLink></h3>
        <p className="pl-tile__pitch">{item.pitch}</p>
        <Tags tags={item.tags} max={3} label={`Tags of ${item.title}`} />
        <CardFooter className="pl-tile__actions"><PlayButton item={item} /></CardFooter>
      </CardContent>
    </Card>
  );
}
