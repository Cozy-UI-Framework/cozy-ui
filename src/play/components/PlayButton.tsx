import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import type { PlayItem } from "../data/inventory";
import { docsUrl } from "../config";
import { PlayLink } from "../router";
import { useProgress } from "../progress";
import { Play } from "./icons";

/** The Play button of an item: opens the real demo or page (the docs site, absolute URL) or, for the films, the item's own page. Opening collects it. */
export function PlayButton({ item, size = "sm", variant = "reward", children, className }: { item: PlayItem; size?: "sm" | "default" | "lg"; variant?: "reward" | "default" | "secondary"; children?: ReactNode; className?: string }) {
  const progress = useProgress();
  const label = children ?? item.play.label;
  const inner = (<><Play size={size === "sm" ? 16 : 20} tint={false} aria-hidden /><span>{label}<span className="gz-sr-only">: {item.title}</span></span></>);
  return (
    <Button asChild variant={variant} size={size} className={className}>
      {item.play.store
        ? <PlayLink to={item.play.to} onClick={() => progress.open(item.id)}>{inner}</PlayLink>
        : <a href={docsUrl(item.play.to)} onClick={() => progress.open(item.id)}>{inner}</a>}
    </Button>
  );
}
