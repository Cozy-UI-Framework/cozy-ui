// One React component per icon, all made by createIcon. Written with createElement (no JSX), so Node runs the
// source as it is in the package's own tests.
import { createElement, forwardRef, type ForwardRefExoticComponent, type ReactNode, type RefAttributes, type SVGProps } from "react";
import { tintFill, TINT_VARIABLE, type GoozzIconColors, type TintRole } from "../roles";

export type { GoozzIconColors, TintRole };

/** A tint path as a component carries it: [role, natural colour, path data]. */
export type IconTint = readonly [role: TintRole, natural: string, d: string];

export interface GoozzIconProps extends Omit<SVGProps<SVGSVGElement>, "ref"> {
  /** Width and height. Default 24. */
  size?: number | string;
  /** The line colour. Default `currentColor`. */
  color?: string;
  /** The line width in grid units. Default 2. */
  strokeWidth?: number | string;
  /** Keep the line `strokeWidth` px wide at any size (it is scaled by 24 / size). Default false. */
  absoluteStrokeWidth?: boolean;
  /**
   * The soft tint layer under the line. Default true.
   *
   * Goozz Icons draw a soft tint under the line by default; pass `tint={false}` (or set `--gz-icon-tint: 0`) for a plain line icon like Lucide.
   */
  tint?: boolean;
  /**
   * Colours for the tint roles of this icon: `{ primary, secondary, accent, soft }`. A role left out takes the
   * `--gz-icon-<role>` variable of an ancestor (each kit palette sets them), else the icon's own natural colour.
   */
  colors?: GoozzIconColors;
  /** An accessible name. A labelled icon renders `role="img"` and a `<title>`; an unlabelled one is `aria-hidden`. */
  title?: string;
}

export type GoozzIcon = ForwardRefExoticComponent<GoozzIconProps & RefAttributes<SVGSVGElement>>;

/** Whether the props name the icon for assistive technology: a title, a role or any aria-* but aria-hidden. */
export const isLabelled = (props: Record<string, unknown>) =>
  Object.keys(props).some((key) => (key === "title" || key === "role" || (key.startsWith("aria-") && key !== "aria-hidden")) && props[key] != null);

/** "chevron-down" → "ChevronDown". */
const displayName = (name: string) => name.split("-").map((part) => part[0].toUpperCase() + part.slice(1)).join("");

/**
 * Makes an icon component: the line paths stroked in `color`, round caps and joins, no fill, with the tint layer
 * under them. Use it for an icon of your own drawn on the same 24 grid.
 */
export function createIcon(name: string, line: readonly string[], tint: readonly IconTint[] = []): GoozzIcon {
  const Icon = forwardRef<SVGSVGElement, GoozzIconProps>(function GoozzIcon(
    { size = 24, color = "currentColor", strokeWidth = 2, absoluteStrokeWidth = false, className, tint: showTint = true, colors, title, children, ...rest },
    ref,
  ) {
    const labelled = isLabelled({ title, ...rest });
    const label = title ?? (typeof rest["aria-label"] === "string" ? rest["aria-label"] : undefined);
    const width = absoluteStrokeWidth ? (Number(strokeWidth) * 24) / Number(size) : strokeWidth;
    const content: ReactNode[] = [];
    if (labelled && label) content.push(createElement("title", { key: "title" }, label));
    if (showTint && tint.length) {
      content.push(
        createElement(
          "g",
          { key: "tint", className: "gz-icon__tint", stroke: "none", style: { opacity: `var(${TINT_VARIABLE}, 1)` } },
          tint.map(([role, natural, d], i) => createElement("path", { key: i, d, fill: natural, style: { fill: tintFill(role, natural, colors) } })),
        ),
      );
    }
    for (const [i, d] of line.entries()) content.push(createElement("path", { key: `l${i}`, d }));
    return createElement(
      "svg",
      {
        ref,
        xmlns: "http://www.w3.org/2000/svg",
        width: size,
        height: size,
        viewBox: "0 0 24 24",
        fill: "none",
        stroke: color,
        strokeWidth: Number.isFinite(width) ? width : strokeWidth,
        strokeLinecap: "round",
        strokeLinejoin: "round",
        focusable: "false",
        ...(labelled ? { role: "img" } : { "aria-hidden": "true" }),
        ...rest,
        className: ["gz-icon", `gz-icon-${name}`, className].filter(Boolean).join(" "),
      },
      ...content,
      children,
    );
  });
  Icon.displayName = displayName(name);
  return Icon;
}
