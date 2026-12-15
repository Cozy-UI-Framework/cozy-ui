import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import type { PlayItem } from "../data/inventory";
import { PlayLink } from "../router";
import { useProgress } from "../progress";
import { playerFullscreen } from "../fullscreen";
import { Play } from "./icons";

/** The Play button of an item: opens the in-store player (a game or app: it asks for fullscreen from this very click) or, for a film, the item's own page. Opening collects it. */
export function PlayButton({ item, size = "sm", variant = "reward", children, className }: { item: PlayItem; size?: "sm" | "default" | "lg"; variant?: "reward" | "default" | "secondary"; children?: ReactNode; className?: string }) {
  const progress = useProgress();
  const label = children ?? item.play.label;
  const inner = (<><Play size={size === "sm" ? 16 : 20} tint={false} aria-hidden /><span>{label}<span className="gz-sr-only">: {item.title}</span></span></>);
  return (
    <Button asChild variant={variant} size={size} className={className}>
      <PlayLink to={item.play.to} onClick={() => { if (item.game) void playerFullscreen.enter(); else progress.open(item.id); }}>{inner}</PlayLink>
    </Button>
  );
}
