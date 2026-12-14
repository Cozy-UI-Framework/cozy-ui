var e=`// Type ramp for Goozz Spatial text. Each role takes size, weight and line height from the same tokens as its
// 2D counterpart, so a 3D label is set like the 2D component it mirrors.
// Dependency-free (types only from ./tokens): the PR workflow runs the tests without node_modules.
import type { SpatialTokens } from "./tokens";

export type SpatialTextVariant =
  /** size-3xl, weight-regular: hero numbers. */
  | "display"
  /** size-lg: card titles (.gz-card__title). */
  | "title"
  /** size-xl: dialog and sheet titles (.gz-dialog__title, which the sheet's content is given too). */
  | "heading"
  /** size-xl, weight-strong: numeric readouts (.gz-gauge__readout). */
  | "value"
  /** size-md: single-line control text (.gz-button). */
  | "label"
  /** size-md: body copy. */
  | "body"
  /** size-md, weight-strong: emphasised text, the weight a 2D <strong> gets. */
  | "strong"
  /** size-sm on the tight line: the label of a small button (.gz-button--sm sets the size alone; the line is .gz-button's). */
  | "label-sm"
  /** size-sm: descriptions and secondary text (.gz-card__description). */
  | "small"
  /** size-sm at the rule's own 600 on its 1.25 line: the label of a status pill (.gz-status__label; the kit has no token for either number). */
  | "status"
  /** size-xs, weight-strong: the smallest permitted text (.gz-gauge__tick-text). */
  | "caption"
  /** size-sm on a line 1.4 times its size, as .gz-tooltip writes it (the kit has no token for 1.4): the tag of a tooltip. */
  | "tooltip"
  /** size-xs, weight-regular: the smallest regular text (.gz-menu__label, .gz-menu__shortcut). */
  | "tiny"
  /** size-xl, weight-regular: the initials of a large avatar (.gz-avatar__fallback--lg, whose face the kit has no variant for). */
  | "avatar"
  /** size-md on a line 1.35 times it, as .gz-alert__title writes it (the kit has no token for 1.35): the title of an alert. */
  | "alert";

export type SpatialTextStyle = {
  /** Font size in design px. */
  size: number;
  weight: number;
  lineHeight: number;
};

/**
 * What a piece of text is set in: a named role of the ramp above, or the style a rule writes of its own (a score at
 * weight 800, a title at the size its rule gives): \`{ size, weight, lineHeight }\` in design px, as the rule says it.
 */
export type SpatialTextSpec = SpatialTextVariant | SpatialTextStyle;

export function resolveTextStyle(tokens: SpatialTokens, variant: SpatialTextSpec): SpatialTextStyle {
  if (typeof variant === "object") return variant;
  const f = tokens.font;
  switch (variant) {
    case "display":
      return { size: f.size3xl, weight: f.weightRegular, lineHeight: f.lineHeightHeading };
    case "title":
      return { size: f.sizeLg, weight: f.weightRegular, lineHeight: f.lineHeightHeading };
    case "heading":
      return { size: f.sizeXl, weight: f.weightRegular, lineHeight: f.lineHeightHeading };
    case "value":
      return { size: f.sizeXl, weight: f.weightStrong, lineHeight: f.lineHeightTight };
    case "label":
      return { size: f.sizeMd, weight: f.weightRegular, lineHeight: f.lineHeightTight };
    case "body":
      return { size: f.sizeMd, weight: f.weightRegular, lineHeight: f.lineHeight };
    case "strong":
      return { size: f.sizeMd, weight: f.weightStrong, lineHeight: f.lineHeightTight };
    case "label-sm":
      return { size: f.sizeSm, weight: f.weightRegular, lineHeight: f.lineHeightTight };
    case "small":
      return { size: f.sizeSm, weight: f.weightRegular, lineHeight: f.lineHeight };
    case "status":
      // .gz-status__label { font-weight: 600; line-height: 1.25 }: the rule's own numbers, not a token's.
      return { size: f.sizeSm, weight: 600, lineHeight: 1.25 };
    case "tooltip":
      return { size: f.sizeSm, weight: f.weightRegular, lineHeight: 1.4 };
    case "tiny":
      return { size: f.sizeXs, weight: f.weightRegular, lineHeight: f.lineHeight };
    case "avatar":
      // .gz-avatar__fallback sets only font-size; the weight and the line are the ones it inherits.
      return { size: f.sizeXl, weight: f.weightRegular, lineHeight: f.lineHeight };
    case "alert":
      // .gz-alert__title: font-size var(--gz-font-size-md), line-height 1.35; the weight is the regular one
      // the :where(...) rule at the head of the sheet gives every heading-like title.
      return { size: f.sizeMd, weight: f.weightRegular, lineHeight: 1.35 };
    default:
      return { size: f.sizeXs, weight: f.weightStrong, lineHeight: f.lineHeight };
  }
}

/** The canvas font shorthand for a style: "400 16px \\"Goozz Sans Text\\", ui-sans-serif, system-ui, sans-serif". */
export function fontShorthand(style: SpatialTextStyle, family: string): string {
  return \`\${style.weight} \${style.size}px \${family}\`;
}

/** Line box height in design px. */
export function lineHeightPx(style: SpatialTextStyle): number {
  return style.size * style.lineHeight;
}

/**
 * Greedy word wrap. \`measure\` returns the advance of a string in the same unit as \`maxWidth\`; a word wider
 * than the line is broken by character instead of overflowing.
 */
export function wrapLines(text: string, measure: (line: string) => number, maxWidth: number): string[] {
  const lines: string[] = [];
  for (const paragraph of text.split("\\n")) {
    let line = "";
    for (const word of paragraph.split(/\\s+/).filter(Boolean)) {
      if (line && measure(\`\${line} \${word}\`) > maxWidth) {
        lines.push(line);
        line = "";
      }
      if (!line && measure(word) > maxWidth) {
        let piece = "";
        for (const ch of word) {
          if (piece && measure(piece + ch) > maxWidth) {
            lines.push(piece);
            piece = "";
          }
          piece += ch;
        }
        line = piece;
        continue;
      }
      line = line ? \`\${line} \${word}\` : word;
    }
    lines.push(line);
  }
  return lines;
}
`;export{e as default};