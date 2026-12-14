// An icon as SVG markup: the raw files of /svg and the reference for what the React component renders.
// Dependency-free.
import { tintFill, TINT_VARIABLE, type GoozzIconColors } from "./roles";
import { lineD, type IconSource } from "./types";

/** The root attributes every Goozz icon shares, Lucide's own: 24 grid, stroke 2, round caps and joins, no fill. */
export const SVG_DEFAULTS = {
  xmlns: "http://www.w3.org/2000/svg",
  width: 24,
  height: 24,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  "stroke-width": 2,
  "stroke-linecap": "round",
  "stroke-linejoin": "round",
} as const;

const escape = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

export type SvgOptions = { tint?: boolean; colors?: GoozzIconColors; size?: number; strokeWidth?: number; color?: string; title?: string };

/**
 * The icon as a standalone <svg>. The tint layer comes first (under the line), each path filled by its role: the
 * `colors` given, else the role's CSS variable, else the natural colour (also written as the fill attribute, for
 * renderers that ignore style). Details with a `minSize` above `size` are left out. With a title the icon is labelled (role="img"); without one it is hidden from
 * assistive technology.
 */
export function iconToSvg(icon: IconSource, options: SvgOptions = {}): string {
  const { tint = true, colors, size = 24, strokeWidth = 2, color = "currentColor", title } = options;
  const root: Record<string, string | number> = {
    ...SVG_DEFAULTS,
    width: size,
    height: size,
    stroke: color,
    "stroke-width": strokeWidth,
    class: `gz-icon gz-icon-${icon.name}`,
    focusable: "false",
    ...(title ? { role: "img" } : { "aria-hidden": "true" }),
  };
  const attrs = Object.entries(root).map(([k, v]) => `${k}="${escape(String(v))}"`).join(" ");
  const parts: string[] = [];
  if (title) parts.push(`<title>${escape(title)}</title>`);
  const shown = (minSize?: number) => !minSize || size >= minSize;
  const tints = icon.tint.filter((t) => shown(t.minSize));
  if (tint && tints.length) {
    parts.push(`<g class="gz-icon__tint" stroke="none" style="opacity:var(${TINT_VARIABLE},1)">`);
    for (const t of tints) parts.push(`<path d="${t.d}" fill="${t.natural}" style="fill:${escape(tintFill(t.role, t.natural, colors))}"/>`);
    parts.push("</g>");
  }
  for (const line of icon.line) if (shown(typeof line === "string" ? undefined : line.minSize)) parts.push(`<path d="${lineD(line)}"/>`);
  return `<svg ${attrs}>${parts.join("")}</svg>\n`;
}
