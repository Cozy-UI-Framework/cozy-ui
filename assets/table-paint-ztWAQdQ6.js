var e=`// The flat pieces the kit's table paints itself (.gz-table__row in components.css and glass.css): the row's
// background while it is hovered or chosen, and the 2px rule under it. The colours are the rule's own words,
// read whole by the kit's reader (\`read\`); this only lays them on the row's canvas.
// Dependency-free: the PR workflow runs the tests without node_modules.
import { cssColor, cssColorString, type CssRead } from "./css";
import { TABLE } from "./table-state";

export type TableRowFace = {
  /** The row's background, as the rule writes it ("color-mix(in srgb, var(--gz-secondary) 22%, transparent)"); null leaves the board's face showing through. */
  tint: string | null;
  /** The 2px rule under the row, as the rule writes it; null draws none (the last row of a body). */
  border: string | null;
  /** The focus ring the rule draws inside a clickable row (.gz-table--data .is-clickable:focus-visible: outline 3px solid var(--gz-ring), offset -3px), as it writes the colour; null draws none. */
  ring: string | null;
};

/**
 * One row's face: its tint over what the board shows — a plain row at rest keeps it out (null), a data one
 * wears its cells' own face — then the border-bottom rule at the foot of the row, as the 2D row draws it, and
 * the keyboard's ring inside the row where the rule draws one.
 */
export function paintTableRow(ctx: CanvasRenderingContext2D, k: number, width: number, height: number, face: TableRowFace, read: CssRead): void {
  if (face.tint) {
    const tint = cssColor(face.tint, read);
    if (tint) {
      ctx.fillStyle = cssColorString(tint);
      ctx.fillRect(0, 0, width * k, height * k);
    }
  }
  if (face.border) {
    const rule = cssColor(face.border, read);
    if (rule) {
      const depth = Math.min(TABLE.rowBorder * k, height * k);
      ctx.fillStyle = cssColorString(rule);
      ctx.fillRect(0, height * k - depth, width * k, depth);
    }
  }
  if (face.ring) {
    const ring = cssColor(face.ring, read);
    if (ring) {
      const outset = Math.min(TABLE.focusOffset * k, width * k / 2, height * k / 2);
      const wide = Math.min(TABLE.focusOutline * k, width * k / 2 - outset, height * k / 2 - outset);
      ctx.fillStyle = cssColorString(ring);
      // The 3px of the outline run from \`outset\` in, along all four edges, as an outline of -3px offset draws it.
      ctx.fillRect(outset, outset, width * k - 2 * outset, wide);
      ctx.fillRect(outset, height * k - outset - wide, width * k - 2 * outset, wide);
      ctx.fillRect(outset, outset + wide, wide, height * k - 2 * outset - 2 * wide);
      ctx.fillRect(width * k - outset - wide, outset + wide, wide, height * k - 2 * outset - 2 * wide);
    }
  }
}
`;export{e as default};