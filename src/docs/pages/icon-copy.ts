// What the icon gallery copies. Dependency-free (the tests load it in Node).
import { ICON_DATA, type IconData } from "../../../packages/goozz-ui-icons/src/data/index";
import { iconToSvg, type SvgOptions } from "../../../packages/goozz-ui-icons/src/svg";
import type { IconSource } from "../../../packages/goozz-ui-icons/src/types";

/** "chevron-down" → "ChevronDown": the export name, as Lucide names its components. */
export const pascal = (name: string) => name.split("-").map((part) => part[0].toUpperCase() + part.slice(1)).join("");

/** The import line a click copies. */
export const importLine = (name: string) => `import { ${pascal(name)} } from "@goozz-ui/icons";`;

/** The JSX for the icon. */
export const jsxLine = (name: string) => `<${pascal(name)} />`;

/** The icon as standalone SVG markup: the same writer that produces the package's /svg files (`iconToSvg`). */
export function svgOf(name: string, options: SvgOptions = {}): string {
  const icon = (ICON_DATA as Record<string, IconData>)[name];
  if (!icon) throw new Error(`no icon named ${name}`);
  return iconToSvg(icon as unknown as IconSource, options).trimEnd();
}

/** What the live region says after the automatic copy. */
export const announce = (result: "copied" | "manual", line: string) =>
  result === "copied" ? `Copied: ${line}` : `Press Ctrl/Cmd+C to copy: ${line}`;
