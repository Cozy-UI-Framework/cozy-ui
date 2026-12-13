// Painted art for the docs examples, one set per material: public/art/paper (coloured pencil on cream paper, drawn with
// gpt-image-2 in the Goozz Paper style; some pieces come from the Goozz UI story video), public/art/plastic (glossy toy
// plastic) and public/art/glass (liquid glass), the last two restyled from the paper set so every piece keeps its place.
// The picture follows the material switch. The files are docs only and never ship in a package. Lantern dims them a step
// (src/styles/docs.css, .gz-art-plate), since a bitmap cannot follow the palette.
import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";
import { useMaterial } from "@/docs/site/palette";

export type ArtMaterial = "plastic" | "glass" | "paper";
/** The art set for a material id: plastic for any material without a set of its own. */
export const artMaterial = (material?: string): ArtMaterial => (material === "glass" || material === "paper" ? material : "plastic");

/** The URL of a painted piece in a material's set, e.g. art("mole", "paper") or art("parallax/sky"). */
export const art = (name: string, material?: string) => `${import.meta.env.BASE_URL}art/${artMaterial(material)}/${name}.webp`;

/** art() for the material the docs show now; re-renders when it changes. */
export function useArt() {
  const material = useMaterial();
  return (name: string) => art(name, material);
}

type PlateProps = { name: string; alt?: string; className?: string; style?: CSSProperties; fit?: "cover" | "contain" | "fill" };

/** One painted piece as an image. Decorative unless it has alt text. */
export function Plate({ name, alt, className, style, fit = "contain" }: PlateProps) {
  const url = useArt();
  return (
    <img
      src={url(name)}
      alt={alt ?? ""}
      aria-hidden={alt ? undefined : true}
      draggable={false}
      decoding="async"
      className={cn("gz-art-plate pointer-events-none select-none", className)}
      style={{ objectFit: fit, maxWidth: "none", ...style }}
    />
  );
}
