// The tint layer's colour roles and the one sentence that documents the default. Dependency-free: the kit's tests
// load it without node_modules.

/** The four colour roles a tint path can name. */
export const TINT_ROLES = ["primary", "secondary", "accent", "soft"] as const;
export type TintRole = (typeof TINT_ROLES)[number];

/** Colours for one icon's tint roles; a role left out falls back to the CSS variable, then to the icon's own colour. */
export type GoozzIconColors = Partial<Record<TintRole, string>>;

/**
 * The default, said the same way everywhere a person or an agent reads about the icons: the package README, the docs
 * page, the JSDoc of `tint`, the MCP data, llms.txt and the kit's agent skill. tests/icons-tint-default.test.mjs
 * checks that each of them carries it word for word.
 */
export const TINT_DEFAULT_SENTENCE =
  "Goozz Icons draw a soft tint under the line by default; pass `tint={false}` (or set `--gz-icon-tint: 0`) for a plain line icon like Lucide.";

/** The CSS variable an ancestor sets for a role (each kit palette will set all four). */
export const roleVariable = (role: TintRole) => `--gz-icon-${role}`;

/** The CSS variable that scales the whole tint layer: 1 (the default) shows it, 0 hides it. Glass may lower it. */
export const TINT_VARIABLE = "--gz-icon-tint";

/**
 * The fill of a tint path, most specific first: the `colors` prop, then the role's CSS variable on an ancestor, then
 * the icon's own natural colour as the var() fallback.
 */
export const tintFill = (role: TintRole, natural: string, colors?: GoozzIconColors) =>
  colors?.[role] ?? `var(${roleVariable(role)}, ${natural})`;
