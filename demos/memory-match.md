# Memory Match

Flip cards to find the pairs. Cards flip in 3D, matches wobble, and a dialog scores you with stars.

Every piece of this game is a Goozz UI component plus a few lines of state. Open the Code tab to copy it.

## Source

```tsx
import { useLandscapePhone } from "../game-phone";
import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { GameShell, GameShellHud, GameShellMenu, GameShellMenuItem, GameShellMenuLabel, GameShellOverlay, GameShellStage, useGameShellMobile } from "@/components/ui/game-shell";
import { Check, RotateCcw } from "@goozz-ui/icons";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { Sun } from "@/docs/art";
import { Plate, useArt } from "@/docs/art/plate";

/** Memory Match: flip two cards, find the pairs. On a phone the board fills the screen under a one-row HUD (moves,
 *  time, best); restart and the deck size live in the "⋯" menu. */

/** The painted picture of each kind (public/art), in the order of NAMES. */
const PICTURES = ["coin", "rice", "sprout", "tree", "barn", "tools", "sun", "fish", "pumpkin"];
const NAMES = ["coin", "grain", "sprout", "tree", "barn", "tools", "sun", "fish", "pumpkin"];
type Card = { id: number; kind: number; open: boolean; done: boolean };

function deal(pairs: number, seed = Date.now()): Card[] {
  let s = seed % 2147483647 || 1;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const kinds = [...Array(pairs).keys()].flatMap((k) => [k, k]);
  for (let i = kinds.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [kinds[i], kinds[j]] = [kinds[j], kinds[i]]; }
  return kinds.map((kind, id) => ({ id, kind, open: false, done: false }));
}

export default function MemoryMatch() {
  const art = useArt();
  const [pairs, setPairs] = useState(6);
  const [cards, setCards] = useState<Card[]>(() => deal(6, 7));
  const [picked, setPicked] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [secs, setSecs] = useState(0);
  const [started, setStarted] = useState(false);
  const [best, setBest] = useState<number | null>(null);
  const won = cards.length > 0 && cards.every((c) => c.done);
  const landscape = useLandscapePhone();
  const phone = useGameShellMobile() || landscape;

  useEffect(() => {
    try { const b = localStorage.getItem(`gz-memory-${pairs}`); setBest(b ? Number(b) : null); } catch { /* no storage */ }
  }, [pairs]);
  useEffect(() => {
    if (!started || won) return;
    const id = setInterval(() => setSecs((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [started, won]);
  useEffect(() => {
    if (!won) return;
    if (best === null || moves < best) {
      setBest(moves);
      try { localStorage.setItem(`gz-memory-${pairs}`, String(moves)); } catch { /* no storage */ }
    }
  }, [won]); // eslint-disable-line react-hooks/exhaustive-deps

  const restart = (n = pairs) => { setPairs(n); setCards(deal(n)); setPicked([]); setMoves(0); setSecs(0); setStarted(false); };

  const flip = (c: Card) => {
    if (c.open || c.done || picked.length === 2) return;
    setStarted(true);
    const next = [...picked, c.id];
    setCards((cs) => cs.map((x) => (x.id === c.id ? { ...x, open: true } : x)));
    setPicked(next);
    if (next.length === 2) {
      setMoves((m) => m + 1);
      const [a, b] = next.map((id) => cards.find((x) => x.id === id)!.kind);
      setTimeout(() => {
        setCards((cs) => cs.map((x) => (next.includes(x.id) ? (a === b ? { ...x, done: true } : { ...x, open: false }) : x)));
        setPicked([]);
      }, a === b ? 350 : 800);
    }
  };

  const stars = moves <= pairs + 2 ? 3 : moves <= pairs * 2 ? 2 : 1;

  const cardButton = (c: Card) => {
    const up = c.open || c.done;
    return (
      <button
        key={c.id}
        type="button"
        onClick={() => flip(c)}
        aria-label={up ? `Card ${c.id + 1}: ${NAMES[c.kind]}` : `Card ${c.id + 1}: face down`}
        aria-pressed={up}
        className="relative aspect-[3/4] border-0 bg-transparent p-0"
        style={{ transformStyle: "preserve-3d", transition: "transform 380ms var(--gz-motion-ease-bounce)", transform: up ? "rotateY(180deg)" : "none", cursor: up ? "default" : "pointer" }}
      >
        <span className="gz-card absolute inset-0 items-center justify-center p-0" style={{ backfaceVisibility: "hidden", background: `center / cover url(${art("card-back")})` }} />
        <span className={cn("gz-card absolute inset-0 items-center justify-center p-0", c.done && "gz-motion-jelly")} style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)", background: c.done ? "var(--gz-tint-success)" : undefined }}>
          <Plate name={PICTURES[c.kind]} className="h-3/5 w-3/4" />
        </span>
      </button>
    );
  };
  const wonBody = (
    <div className="flex justify-center gap-2 text-4xl" aria-label={`${stars} of 3 stars`}>
      {[0, 1, 2].map((i) => <Sun key={i} className={cn("size-14 gz-motion-pop", i >= stars && "opacity-25 grayscale")} style={{ animationDelay: `${i * 120}ms` }} />)}
    </div>
  );

  if (phone) {
    return (
      <GameShell layout="fill" data-phone-layout>
        <GameShellHud position="top" compact docked>
          <span className="demo-hud-pill">Moves {moves}</span>
          <span className="demo-hud-pill" aria-label={`Time ${secs} seconds`}>{Math.floor(secs / 60)}:{String(secs % 60).padStart(2, "0")}</span>
          {best !== null && <span className="demo-hud-pill">Best {best}</span>}
          <GameShellMenu title="Memory Match">
            <GameShellMenuItem icon={<RotateCcw size={20} tint={false} />} onClick={() => restart()}>Restart</GameShellMenuItem>
            <GameShellMenuLabel>Board size</GameShellMenuLabel>
            {[4, 6, 8].map((n) => (
              <GameShellMenuItem key={n} icon={pairs === n ? <Check size={20} tint={false} /> : <span />} aria-current={pairs === n || undefined} onClick={() => restart(n)}>
                {n * 2} cards
              </GameShellMenuItem>
            ))}
          </GameShellMenu>
        </GameShellHud>
        <GameShellStage label="Memory board">
          <div className="demo-board" style={{ perspective: 800 }}>
            <div className="demo-board__grid" style={{ ["--cols" as string]: landscape ? pairs : 4, ["--rows" as string]: landscape ? 2 : Math.ceil(cards.length / 4), ["--cell-ratio" as string]: landscape ? 1.12 : 4 / 3, ["--gap" as string]: "8px" }}>
              {cards.map(cardButton)}
            </div>
          </div>
        </GameShellStage>
        <GameShellOverlay layerId="memory-won" open={won} onOpenChange={(o) => !o && restart()} title="All pairs found!" description={`${moves} moves in ${secs} seconds.`} size="sm">
          <div className="grid gap-4">
            {wonBody}
            <Button onClick={() => restart()}>Play again</Button>
          </div>
        </GameShellOverlay>
      </GameShell>
    );
  }

  return (
    <div className="grid w-full gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="outline">Moves {moves}</Badge>
        <Badge variant="outline">{Math.floor(secs / 60)}:{String(secs % 60).padStart(2, "0")}</Badge>
        {best !== null && <Badge variant="secondary">Best {best} moves</Badge>}
        <div className="ml-auto flex items-start gap-2">
          <div className="w-32">
            <Select value={String(pairs)} onValueChange={(v) => restart(Number(v))}>
              <SelectTrigger aria-label="Board size" className="!min-h-9 text-sm"><SelectValue /></SelectTrigger>
              <SelectContent><SelectItem value="4">8 cards</SelectItem><SelectItem value="6">12 cards</SelectItem><SelectItem value="8">16 cards</SelectItem></SelectContent>
            </Select>
          </div>
          <Button size="sm" variant="outline" onClick={() => restart()}>Restart</Button>
        </div>
      </div>
      <div className={"mx-auto grid w-full max-w-lg grid-cols-4 gap-3"} style={{ perspective: 800 }}>
        {cards.map((c) => {
          const up = c.open || c.done;
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => flip(c)}
              aria-label={up ? `Card ${c.id + 1}: ${NAMES[c.kind]}` : `Card ${c.id + 1}: face down`}
              aria-pressed={up}
              className="relative aspect-[3/4] border-0 bg-transparent p-0"
              style={{ transformStyle: "preserve-3d", transition: "transform 380ms var(--gz-motion-ease-bounce)", transform: up ? "rotateY(180deg)" : "none", cursor: up ? "default" : "pointer" }}
            >
              <span className="gz-card absolute inset-0 items-center justify-center p-0" style={{ backfaceVisibility: "hidden", background: `center / cover url(${art("card-back")})` }} />
              <span className={cn("gz-card absolute inset-0 items-center justify-center p-0", c.done && "gz-motion-jelly")} style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)", background: c.done ? "var(--gz-tint-success)" : undefined }}>
                <Plate name={PICTURES[c.kind]} className="h-3/5 w-3/4" />
              </span>
            </button>
          );
        })}
      </div>
      <Dialog open={won} onOpenChange={(o) => !o && restart()}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>All pairs found!</DialogTitle>
            <DialogDescription>{moves} moves in {secs} seconds.</DialogDescription>
          </DialogHeader>
          <div className="flex justify-center gap-2 text-4xl" aria-label={`${stars} of 3 stars`}>
            {[0, 1, 2].map((i) => <Sun key={i} className={cn("size-14 gz-motion-pop", i >= stars && "opacity-25 grayscale")} style={{ animationDelay: `${i * 120}ms` }} />)}
          </div>
          <DialogFooter><Button onClick={() => restart()}>Play again</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
```

Docs: https://www.goozz.io/demos/memory-match/
