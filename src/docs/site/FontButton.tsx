import * as React from "react";
import { resolveFont, type FontChoice } from "./font-choice";

/** "Aa" set in a font choice's face (auto: the face the page is set in now). */
export function FontGlyph({ choice, size = 17 }: { choice: FontChoice; size?: number }) {
  return <span className="site-font-glyph" style={{ fontFamily: choice.family, fontSize: size }} aria-hidden>Aa</span>;
}

/** The header's font button; its glyph is the current face. Also the placeholder shown until the menu chunk loads. */
export const FontButton = React.forwardRef<HTMLButtonElement, { font: string } & React.ComponentProps<"button">>(
  function FontButton({ font, ...props }, ref) {
    const current = resolveFont(font);
    return (
      <button ref={ref} type="button" className="site-icon-btn" aria-label={`Font: ${current.name}`} title="Font" {...props}>
        <FontGlyph choice={current} />
      </button>
    );
  },
);
