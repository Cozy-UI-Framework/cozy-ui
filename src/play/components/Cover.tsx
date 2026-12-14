import type { CSSProperties } from "react";
import type { PlayItem } from "../data/inventory";
import { capsuleArt, heroArt } from "../art";
import { iconFor } from "./icons";
import { useMaterialId } from "../theme";
import { playArtKit } from "../config";

/** Small supporting sprites of the kit, picked per item so neighbouring capsules differ. */
const SECOND = ["sun", "sprout", "coin", "pumpkin", "corn"];
const TONE_VAR: Record<PlayItem["art"]["tone"], string> = {
  primary: "var(--gz-primary)", success: "var(--gz-success)", reward: "var(--gz-reward)", info: "var(--gz-info)", danger: "var(--gz-danger)",
};

/**
 * The capsule art of an item. Generated art (the art folder, see art.ts) when it exists; otherwise a styled fallback made of
 * the kit: a palette-coloured scene, one of the kit's own illustrations (public/art/<material>/) and a big icon. The cover is
 * decorative (alt=""): the tile or the page next to it names the item.
 */
export function Cover({ item, variant = "capsule", eager = false }: { item: PlayItem; variant?: "capsule" | "hero"; eager?: boolean }) {
  const material = useMaterialId();
  const Icon = iconFor(item.art.icon);
  const art = variant === "hero" ? heroArt(item.id) ?? capsuleArt(item.id) : capsuleArt(item.id);
  const style = { "--tone": TONE_VAR[item.art.tone] } as CSSProperties;
  if (item.category === "art" && item.art.kit) {
    // An artwork is its own cover: the picture itself, in the material the visitor has chosen.
    return (
      <div className="pl-cover pl-cover--image" style={style}>
        <img className="pl-cover__img" src={playArtKit(material, item.art.kit)} alt="" width={1600} height={900} loading={eager ? "eager" : "lazy"} decoding="async" draggable={false} />
      </div>
    );
  }
  if (art) {
    return (
      <div className="pl-cover pl-cover--image" style={style}>
        <img className="pl-cover__img" src={art.src} srcSet={art.srcSet} alt="" width={616} height={353} loading={eager ? "eager" : "lazy"} decoding="async" draggable={false} />
      </div>
    );
  }
  return (
    <div className="pl-cover pl-cover--fallback" style={style} data-tone={item.art.tone}>
      <span className="pl-cover__glow" aria-hidden />
      <span className="pl-cover__dots" aria-hidden />
      <Icon className="pl-cover__icon" size={168} aria-hidden />
      {item.art.kit && <img className="pl-cover__kit pl-cover__kit2" src={playArtKit(material, SECOND[(item.id.length + item.id.charCodeAt(0)) % SECOND.length])} alt="" width={160} height={120} loading="lazy" decoding="async" draggable={false} />}
      {item.art.kit && <img className="pl-cover__kit" src={playArtKit(material, item.art.kit)} alt="" width={320} height={240} loading={eager ? "eager" : "lazy"} decoding="async" draggable={false} />}
      <span className="pl-cover__shine" aria-hidden />
    </div>
  );
}
