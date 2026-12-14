var e=`import * as React from "react";
import {
  prefersReducedTransparency,
  resolveSpatialMaterial,
  SPATIAL_FALLBACK_COLORS as FALLBACK_COLORS,
  type GoozzSpatialColors,
  type GoozzSpatialMaterial,
  type GoozzSpatialScheme,
} from "./material";
import { SPATIAL_DEFAULT_PALETTE, SPATIAL_DEFAULT_SCHEME, SPATIAL_PALETTE_ROLES, SPATIAL_TOKEN_DEFAULTS, type SpatialPalette } from "./tokens";
import { cssReadFrom, withScheme, type CssRead } from "./css";
import { pxToMeters, readSpatialTokens } from "./units";
import { spatialFontChoice, spatialTypeface, type GoozzSpatialFont } from "./typeface";
import type { SpatialTokens } from "./tokens";

// Material types, resolution and Liquid Glass colour math live in ./material (dependency-free, unit-tested without node_modules).
export {
  colorWithAlpha,
  computeSpatialGlassSwatch,
  mixHexColors,
  parseHexRgb,
  prefersReducedMotion,
  prefersReducedTransparency,
  resolveSpatialMaterial,
} from "./material";
export type {
  GoozzSpatialColors,
  GoozzSpatialMaterial,
  GoozzSpatialScheme,
  SpatialGlassVariant,
  SpatialGlassSwatch,
} from "./material";
// Shape and canvas helpers moved to ./geometry and ./paint; still exported from here.
export { createRoundedRectShape } from "./shapes";
export { drawRoundedRect } from "./paint";
export { makeCanvasTexture } from "./texture";
export type { SpatialPalette, SpatialTokens };

/** Optional scoped material provided by SpatialProvider (from prop or nearest [data-material] DOM ancestor). */
export const SpatialMaterialContext = React.createContext<GoozzSpatialMaterial | undefined>(undefined);

/**
 * Design px -> metres multiplier provided by SpatialProvider: 1 by default (48 design px = 0.18 m). A dense
 * panel sets a smaller scale to fit more kit-sized content in the same space.
 */
export const SpatialScaleContext = React.createContext(1);

function readCssColor(style: CSSStyleDeclaration, name: string, fallback: string): string {
  const v = style.getPropertyValue(name).trim();
  return v || fallback;
}

function readDomMaterial(el?: Element | null): GoozzSpatialMaterial {
  if (typeof document === "undefined") return "plastic";
  const scoped = el?.closest?.("[data-material]");
  const attr = (scoped ?? document.documentElement).getAttribute("data-material");
  return attr === "glass" ? "glass" : attr === "paper" ? "paper" : "plastic";
}

function readScheme(style: CSSStyleDeclaration): GoozzSpatialScheme {
  const cs = style.colorScheme?.toLowerCase() ?? "";
  if (cs.includes("dark") && !cs.includes("light")) return "dark";
  if (cs.includes("light") && !cs.includes("dark")) return "light";
  if (typeof window !== "undefined" && window.matchMedia?.("(prefers-color-scheme: dark)").matches) {
    return "dark";
  }
  return "light";
}

const kebabCase = (role: string) => role.replace(/[A-Z]/g, (c) => \`-\${c.toLowerCase()}\`);

/** The half of the theme every control in a scene shares: the palette, the scheme and the default material. */
export type SpatialPaletteState = SpatialPalette & {
  scheme: GoozzSpatialScheme;
  reducedTransparency: boolean;
  /** data-material on <html>: what a control uses when neither a prop nor a provider says otherwise. */
  domMaterial: GoozzSpatialMaterial;
  /** data-font on <html> ("sans" | "paper"): a typeface chosen over the material's, or null. */
  domFont: GoozzSpatialFont | null;
};

export type SpatialThemeState = { palette: SpatialPaletteState; tokens: SpatialTokens };

const SERVER_PALETTE: SpatialPaletteState = {
  ...SPATIAL_DEFAULT_PALETTE,
  scheme: SPATIAL_DEFAULT_SCHEME,
  reducedTransparency: false,
  domMaterial: "plastic",
  domFont: null,
};

function readPaletteFor(el: Element | null): SpatialPaletteState {
  if (typeof window === "undefined" || typeof document === "undefined") return SERVER_PALETTE;
  const style = window.getComputedStyle(el ?? document.documentElement);
  const colors = Object.fromEntries(
    SPATIAL_PALETTE_ROLES.map((role) => [role, readCssColor(style, \`--gz-\${kebabCase(role)}\`, FALLBACK_COLORS[role])]),
  ) as SpatialPalette;
  return { ...colors, scheme: readScheme(style), reducedTransparency: prefersReducedTransparency(), domMaterial: readDomMaterial(el), domFont: spatialFontChoice(document.documentElement.getAttribute("data-font")) };
}

/** Every base token as the active theme defines it, read from <html> or \`el\`. The tokens.json defaults without a DOM. */
export function readGoozzSpatialTokens(el?: Element | null): SpatialTokens {
  if (typeof window === "undefined" || typeof document === "undefined") return SPATIAL_TOKEN_DEFAULTS;
  const style = window.getComputedStyle(el ?? document.documentElement);
  return readSpatialTokens((property) => style.getPropertyValue(property));
}

function withMaterial(
  palette: SpatialPaletteState,
  overrideMaterial?: GoozzSpatialMaterial,
  contextMaterial?: GoozzSpatialMaterial,
): GoozzSpatialColors {
  const resolved = resolveSpatialMaterial({
    override: overrideMaterial,
    contextMaterial,
    domMaterial: palette.domMaterial,
    reducedTransparency: palette.reducedTransparency,
  });
  const { domMaterial, domFont, ...colors } = palette;
  return { ...colors, material: resolved.requested, isGlass: resolved.isGlass, isPaper: resolved.isPaper };
}

/** The palette roles, scheme and material as <html> (or \`el\`) defines them right now. */
export function readGoozzSpatialColors(
  el?: Element | null,
  overrideMaterial?: GoozzSpatialMaterial,
  contextMaterial?: GoozzSpatialMaterial,
): GoozzSpatialColors {
  return withMaterial(readPaletteFor(el ?? null), overrideMaterial, contextMaterial);
}

let theme: SpatialThemeState | null = null;
const subscribers = new Set<() => void>();
let stopObserving: (() => void) | null = null;

const readTheme = (): SpatialThemeState => ({ palette: readPaletteFor(null), tokens: readGoozzSpatialTokens() });
const getTheme = () => (theme ??= readTheme());

function refresh() {
  theme = readTheme();
  for (const subscriber of subscribers) subscriber();
}

function observe() {
  if (typeof document === "undefined") return () => {};
  const obs = new MutationObserver(refresh);
  obs.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-palette", "data-theme", "data-material", "data-font", "style", "class"],
  });
  const mqls =
    typeof window !== "undefined" && window.matchMedia
      ? [
          window.matchMedia("(prefers-color-scheme: dark)"),
          window.matchMedia("(prefers-reduced-transparency: reduce)"),
          window.matchMedia("(prefers-contrast: more)"),
        ]
      : [];
  for (const m of mqls) m.addEventListener("change", refresh);
  return () => {
    obs.disconnect();
    for (const m of mqls) m.removeEventListener("change", refresh);
  };
}

/**
 * Re-reads the theme once per change for every subscriber: one observer and three media queries for a whole
 * scene, however many controls it holds. Returns the unsubscribe function.
 */
export function subscribeSpatialTheme(subscriber: () => void): () => void {
  subscribers.add(subscriber);
  stopObserving ??= observe();
  return () => {
    subscribers.delete(subscriber);
    if (subscribers.size === 0) {
      stopObserving?.();
      stopObserving = null;
      theme = null;
    }
  };
}

/** Reactive hook that keeps 3D Spatial meshes synchronized with the active --gz-* palette and Liquid Glass material. */
export function useGoozzSpatialColors(overrideMaterial?: GoozzSpatialMaterial): GoozzSpatialColors {
  const contextMaterial = React.useContext(SpatialMaterialContext);
  const palette = React.useSyncExternalStore(subscribeSpatialTheme, () => getTheme().palette, () => SERVER_PALETTE);
  return React.useMemo(() => withMaterial(palette, overrideMaterial, contextMaterial), [palette, overrideMaterial, contextMaterial]);
}

/** Reactive hook for every base token as the active theme defines it. */
export function useGoozzSpatialTokens(): SpatialTokens {
  return React.useSyncExternalStore(subscribeSpatialTheme, () => getTheme().tokens, () => SPATIAL_TOKEN_DEFAULTS);
}

/** The design px -> metres scale in effect, from the nearest SpatialProvider. */
export function useSpatialScale(): number {
  return React.useContext(SpatialScaleContext);
}

export type SpatialTheme = {
  colors: GoozzSpatialColors;
  tokens: SpatialTokens;
  scale: number;
  /** Design px -> metres, at the scale in effect. */
  px: (px: number) => number;
  /**
   * Reads a custom property of the theme by its name, as its value is written: what cssColor, cssShadows,
   * cssGradient and paintBackground read the words of a rule through. Stable for as long as the theme is.
   */
  read: CssRead;
};

/**
 * An unseen element that carries data-material="glass", for reading the words of the Liquid Glass rules
 * (--gz-glass-rim, --gz-glass-fill): they are defined under that attribute, and <html> wears it only when the
 * whole site is glass. Scoped to a SpatialProvider or to a section, the material is still the material.
 */
let glassProbe: HTMLElement | null = null;
function glassWords(): Element | null {
  if (typeof document === "undefined") return null;
  glassProbe ??= document.createElement("div");
  if (!glassProbe.isConnected) {
    glassProbe.setAttribute("data-material", "glass");
    glassProbe.hidden = true;
    (document.body ?? document.documentElement).append(glassProbe);
  }
  return glassProbe;
}

/** What the stylesheet says of a custom property neither the palette nor the tokens hold (--gz-rarity-epic): asked of the document, where there is one — of its glass words too, whatever <html> itself is. */
function readFromDocument(name: string): string | undefined {
  if (typeof document === "undefined") return undefined;
  const ofGlass = window.getComputedStyle(glassWords() ?? document.documentElement).getPropertyValue(name).trim();
  return ofGlass || window.getComputedStyle(document.documentElement).getPropertyValue(name).trim() || undefined;
}

/** One subscription for everything a surface paints with: the palette, the tokens and the scale. */
export function useGoozzSpatialTheme(overrideMaterial?: GoozzSpatialMaterial): SpatialTheme {
  const colors = useGoozzSpatialColors(overrideMaterial);
  const liveTokens = useGoozzSpatialTokens();
  const palette = React.useSyncExternalStore(subscribeSpatialTheme, () => getTheme().palette, () => SERVER_PALETTE);
  // The typeface follows the control's own material (Goozz Paper under Paper), unless <html> has a data-font choice.
  const tokens = React.useMemo(
    () => spatialTypeface(liveTokens, { material: colors.material, domMaterial: palette.domMaterial, domFont: palette.domFont }),
    [liveTokens, colors.material, palette.domMaterial, palette.domFont],
  );
  const scale = useSpatialScale();
  const px = React.useCallback((value: number) => pxToMeters(value, scale), [scale]);
  // Read in the scheme in effect: a light-dark() of the sheet (glass.css's --gz-glass-fill) is one colour in light and another in dark.
  const read = React.useMemo(() => withScheme(cssReadFrom(colors, tokens, {}, readFromDocument), colors.scheme), [colors, tokens]);
  return React.useMemo(() => ({ colors, tokens, scale, px, read }), [colors, tokens, scale, px, read]);
}
`;export{e as default};