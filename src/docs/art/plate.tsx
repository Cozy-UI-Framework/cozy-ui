// Painted art for the docs examples: coloured pencil on cream paper, drawn with gpt-image-2 in the Goozz Paper style
// (some pieces come from the Goozz UI story video). The files live in public/art; they are docs only and never ship in a
// package. Lantern dims them a step (src/styles/docs.css, .gz-art-plate), since a bitmap cannot follow the palette.
import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";

/** The URL of a painted piece, e.g. art("mole") or art("parallax/sky"). */
export const art = (name: string) => `${import.meta.env.BASE_URL}art/${name}.webp`;

type PlateProps = { name: string; alt?: string; className?: string; style?: CSSProperties; fit?: "cover" | "contain" };

/** One painted piece as an image. Decorative unless it has alt text. */
export function Plate({ name, alt, className, style, fit = "contain" }: PlateProps) {
  return (
    <img
      src={art(name)}
      alt={alt ?? ""}
      aria-hidden={alt ? undefined : true}
      draggable={false}
      decoding="async"
      className={cn("gz-art-plate pointer-events-none select-none", className)}
      style={{ objectFit: fit, maxWidth: "none", ...style }}
    />
  );
}
