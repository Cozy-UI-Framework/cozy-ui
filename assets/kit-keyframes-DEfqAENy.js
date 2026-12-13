var e=`// Every @keyframes of the kit, exactly as components.css (plastic) and glass.css (Liquid Glass) write them, for
// kitAnimation(): a component writes the \`animation:\` its rule plays and the keyframes come by their name, so no
// keyframe is retyped in a component and two components never edit one table. tests/spatial-keyframes.test.mjs
// holds every line against the stylesheets and names any @keyframes they have and this does not. A pure module
// (it imports only the reader), so it runs under node: pnpm test.
import { readSpatialKeyframes } from "./keyframes";
import type { CozySpatialMaterial, SpatialKeyframes } from "./material";
import { SPATIAL_TOKEN_DEFAULTS, type SpatialTokens } from "./tokens";

/** The @keyframes of components.css; a name glass.css defines again is kept for each material apart. */
export const KIT_KEYFRAMES: Record<string, string | { plastic: string; glass: string }> = {
  "cz-ach-pop": "@keyframes cz-ach-pop { 0% { opacity: 0; scale: 0.2; rotate: -40deg; } 55% { opacity: 1; scale: 1.28; rotate: 12deg; } 78% { scale: 0.94; rotate: -4deg; } 100% { scale: 1; rotate: 0deg; } }",
  "cz-bob": "@keyframes cz-bob { 0%, 100% { translate: 0 0; } 50% { translate: 0 -5px; } }",
  "cz-bounce-in": "@keyframes cz-bounce-in { 0% { opacity: 0; scale: 0.7; } 55% { opacity: 1; scale: 1.05; } 75% { scale: 0.98; } 100% { scale: 1; } }",
  "cz-bounce-in-up": "@keyframes cz-bounce-in-up { 0% { opacity: 0; scale: 0.7; translate: 0 12px; } 55% { opacity: 1; scale: 1.05; translate: 0 0; } 75% { scale: 0.98; } 100% { scale: 1; } }",
  "cz-buff-blink": "@keyframes cz-buff-blink { 0%, 100% { opacity: 1; } 50% { opacity: 0.45; } }",
  "cz-clock-drift": "@keyframes cz-clock-drift { from { translate: -8px 0; } to { translate: 10px 0; } }",
  "cz-clock-flash": "@keyframes cz-clock-flash { 0%, 91% { opacity: 0; } 92% { opacity: 0.55; } 94% { opacity: 0; } 96% { opacity: 0.35; } 98%, 100% { opacity: 0; } }",
  "cz-clock-rain": "@keyframes cz-clock-rain { from { translate: 0 -6px; } to { translate: -3px 10px; } }",
  "cz-clock-snow": "@keyframes cz-clock-snow { from { translate: -4px -6px; } to { translate: 5px 8px; } }",
  "cz-clock-twinkle": "@keyframes cz-clock-twinkle { 0%, 100% { opacity: 0.55; } 50% { opacity: 1; } }",
  "cz-currency-rise": "@keyframes cz-currency-rise { 0% { opacity: 0; translate: 0 8px; scale: 0.8; } 15% { opacity: 1; translate: 0 -2px; scale: 1.05; } 25% { scale: 1; } 70% { opacity: 1; } 100% { opacity: 0; translate: 0 -26px; } }",
  "cz-currency-shake-a": "@keyframes cz-currency-shake-a { 0%, 100% { translate: 0; } 15% { translate: -6px; } 30% { translate: 6px; } 45% { translate: -5px; } 60% { translate: 4px; } 80% { translate: -2px; } }",
  "cz-currency-shake-b": "@keyframes cz-currency-shake-b { 0%, 100% { translate: 0; } 15% { translate: -6px; } 30% { translate: 6px; } 45% { translate: -5px; } 60% { translate: 4px; } 80% { translate: -2px; } }",
  "cz-daily-bounce": "@keyframes cz-daily-bounce { 0%, 100% { translate: 0 0; } 40% { translate: 0 -5px; } 60% { translate: 0 -5px; } 80% { translate: 0 0; } }",
  "cz-drop-out": "@keyframes cz-drop-out { to { opacity: 0; scale: 0.9; } }",
  "cz-fade-in": "@keyframes cz-fade-in { from { opacity: 0; } }",
  "cz-fade-out": "@keyframes cz-fade-out { to { opacity: 0; } }",
  "cz-foil": "@keyframes cz-foil { from { background-position: 0% 0%; } to { background-position: 100% 100%; } }",
  "cz-fold": "@keyframes cz-fold { from { height: var(--radix-accordion-content-height); } to { height: 0; opacity: 0; } }",
  "cz-glint": "@keyframes cz-glint { 0%, 100% { filter: brightness(1); } 50% { filter: brightness(1.18); } }",
  "cz-indeterminate": "@keyframes cz-indeterminate { 0% { translate: -110% 0; } 100% { translate: 240% 0; } }",
  "cz-jelly": "@keyframes cz-jelly { 0% { scale: 1; } 30% { scale: 1.18 0.86; } 50% { scale: 0.9 1.1; } 70% { scale: 1.05 0.96; } 100% { scale: 1; } }",
  "cz-map-march": "@keyframes cz-map-march { to { stroke-dashoffset: -28; } }",
  "cz-map-panel-in": "@keyframes cz-map-panel-in { from { translate: -24px 0; opacity: 0; } }",
  "cz-map-ping": "@keyframes cz-map-ping { 0% { opacity: 0.9; scale: 0.4; } 100% { opacity: 0; scale: 1.4; } }",
  "cz-map-pop": "@keyframes cz-map-pop { from { opacity: 0; } }",
  "cz-map-sheet-in": "@keyframes cz-map-sheet-in { from { translate: 0 100%; } }",
  "cz-perk-pop": "@keyframes cz-perk-pop { 0% { opacity: 0; transform: translateY(18px) scale(0.82); } 100% { opacity: 1; transform: none; } }",
  "cz-plot-bounce": "@keyframes cz-plot-bounce { 0%, 100% { translate: 0 0; scale: 1 1; } 45% { translate: 0 -9%; scale: 0.96 1.06; } 70% { translate: 0 0; scale: 1.06 0.94; } }",
  "cz-plot-pop": "@keyframes cz-plot-pop { 0% { opacity: 1; scale: 1; translate: 0 0; } 35% { opacity: 1; scale: 1.5; translate: 0 -30%; } 100% { opacity: 0; scale: 1.1; translate: 0 -120%; } }",
  "cz-plot-twinkle": "@keyframes cz-plot-twinkle { 0%, 100% { scale: 1; rotate: 0deg; } 50% { scale: 1.2; rotate: 20deg; } }",
  "cz-pop": "@keyframes cz-pop { 0% { opacity: 0; scale: 0.6; } 60% { opacity: 1; scale: 1.08; } 100% { scale: 1; } }",
  "cz-toast-in": "@keyframes cz-toast-in { 0% { opacity: 0; scale: 0.6 1; } 60% { opacity: 1; scale: 1.08 1; } 100% { scale: 1; } }",
  "cz-pulse-soft": "@keyframes cz-pulse-soft { 0%, 100% { scale: 1; } 50% { scale: 0.92; } }",
  "cz-purchase-pop": "@keyframes cz-purchase-pop { 0% { scale: 0.3; rotate: -10deg; opacity: 0; } 60% { scale: 1.15; rotate: 4deg; opacity: 1; } 100% { scale: 1; rotate: 0deg; } }",
  "cz-quests-glint": "@keyframes cz-quests-glint { 0%, 100% { scale: 1; } 50% { scale: 1.08; } }",
  "cz-reward-badge": "@keyframes cz-reward-badge { 0% { opacity: 0; scale: 0.2; rotate: -40deg; } 60% { opacity: 1; scale: 1.15; rotate: 8deg; } 100% { scale: 1; rotate: 0deg; } }",
  "cz-reward-glow": { plastic: "@keyframes cz-reward-glow { 0%, 100% { box-shadow: var(--cz-shadow-rim), 0 4px 0 var(--cz-outline), 0 0 10px 0 color-mix(in srgb, var(--rarity) 45%, transparent); } 50% { box-shadow: var(--cz-shadow-rim), 0 4px 0 var(--cz-outline), 0 0 26px 6px color-mix(in srgb, var(--rarity) 70%, transparent); } }", glass: "@keyframes cz-reward-glow { 0%, 100% { box-shadow: var(--cz-glass-rim), var(--cz-glass-float), 0 0 10px 0 color-mix(in srgb, var(--rarity) 45%, transparent); } 50% { box-shadow: var(--cz-glass-rim), var(--cz-glass-float), 0 0 26px 6px color-mix(in srgb, var(--rarity) 70%, transparent); } }" },
  "cz-reward-lid": "@keyframes cz-reward-lid { 0% { translate: 0 0; rotate: 0deg; } 100% { translate: 0 -22px; rotate: -16deg; } }",
  "cz-reward-pop": "@keyframes cz-reward-pop { 0% { opacity: 0; scale: 0.3; translate: 0 18px; rotate: -8deg; } 60% { opacity: 1; scale: 1.12; rotate: 3deg; translate: 0 0; } 100% { opacity: 1; scale: 1; rotate: 0deg; translate: 0 0; } }",
  "cz-reward-twinkle": "@keyframes cz-reward-twinkle { 0%, 100% { opacity: 0.2; scale: 0.5; rotate: 0deg; } 50% { opacity: 1; scale: 1.1; rotate: 20deg; } }",
  "cz-rise": "@keyframes cz-rise { from { opacity: 0; translate: 0 8px; } }",
  "cz-shake": "@keyframes cz-shake { 0%, 100% { translate: 0 0; } 20% { translate: -6px 0; } 40% { translate: 5px 0; } 60% { translate: -3px 0; } 80% { translate: 2px 0; } }",
  "cz-sheen": "@keyframes cz-sheen { from { background-position: 100% 0, 0 0; } to { background-position: -50% 0, 0 0; } }",
  "cz-skill-pulse": "@keyframes cz-skill-pulse { 0% { opacity: 0.9; scale: 1; } 100% { opacity: 0; scale: 1.38; } }",
  "cz-skill-sheet-in": "@keyframes cz-skill-sheet-in { from { translate: 0 100%; } }",
  "cz-slide-b": "@keyframes cz-slide-b { from { translate: 0 110%; } }",
  "cz-slide-b-out": "@keyframes cz-slide-b-out { to { translate: 0 110%; } }",
  "cz-slide-l": "@keyframes cz-slide-l { from { translate: -110% 0; } }",
  "cz-slide-l-out": "@keyframes cz-slide-l-out { to { translate: -110% 0; } }",
  "cz-slide-r": "@keyframes cz-slide-r { from { translate: 110% 0; } }",
  "cz-slide-r-out": "@keyframes cz-slide-r-out { to { translate: 110% 0; } }",
  "cz-slide-t": "@keyframes cz-slide-t { from { translate: 0 -110%; } }",
  "cz-slide-t-out": "@keyframes cz-slide-t-out { to { translate: 0 -110%; } }",
  "cz-spin": "@keyframes cz-spin { to { rotate: 360deg; } }",
  "cz-squish": "@keyframes cz-squish { 0% { scale: 1; } 40% { scale: 1.35 0.8; } 100% { scale: 1; } }",
  "cz-squish-2": "@keyframes cz-squish-2 { 0% { scale: 1; } 40% { scale: 1.35 0.8; } 100% { scale: 1; } }",
  "cz-stamp": "@keyframes cz-stamp { 0% { opacity: 0; scale: 1.8; rotate: -12deg; } 100% { opacity: 1; scale: 1; rotate: 0deg; } }",
  "cz-status-ring": "@keyframes cz-status-ring { 0% { scale: 0.85; opacity: 0.75; } 100% { scale: 1.9; opacity: 0; } }",
  "cz-stripes": "@keyframes cz-stripes { to { background-position: 0 0, 22.63px 0, 0 0; } }",
  "cz-swing": "@keyframes cz-swing { 0% { opacity: 0; rotate: 14deg; } 35% { opacity: 1; rotate: -8deg; } 60% { rotate: 4deg; } 80% { rotate: -2deg; } 100% { rotate: 0deg; } }",
  "cz-unfold": "@keyframes cz-unfold { from { height: 0; opacity: 0; } to { height: var(--radix-accordion-content-height); opacity: 1; } }",
  "cz-wiggle": "@keyframes cz-wiggle { 0%, 100% { rotate: 0deg; } 20% { rotate: -9deg; } 40% { rotate: 7deg; } 60% { rotate: -4deg; } 80% { rotate: 2deg; } }",
};

export type SpatialAnimationOptions = {
  /** The theme's tokens, which the --cz-motion-* names of the shorthand resolve to. The kit's defaults when left out. */
  tokens?: SpatialTokens;
  /** Whose @keyframes to read when glass.css defines a name again. Plastic when left out. */
  material?: CozySpatialMaterial;
  /**
   * The delay before the run, for a rule that computes it (.cz-reward__item staggers cz-reward-pop by
   * calc(520ms + var(--i) * var(--stagger))): give each piece its own. The reader only names such a delay.
   */
  delayMs?: number;
};

const cache = new WeakMap<SpatialTokens, Map<string, SpatialKeyframes>>();

/**
 * An animation of the kit from the \`animation:\` its rule plays, written exactly as the stylesheet has it:
 * "cz-bob 1.6s ease-in-out infinite". The @keyframes are found by the shorthand's first word and read once for a
 * set of tokens (readSpatialKeyframes). A shorthand that names no @keyframes of the kit throws: what a component
 * animates is what the stylesheet says, or nothing.
 */
export function kitAnimation(animation: string, options: SpatialAnimationOptions = {}): SpatialKeyframes {
  const tokens = options.tokens ?? SPATIAL_TOKEN_DEFAULTS;
  const name = animation.split(/\\s/)[0];
  const found = Object.hasOwn(KIT_KEYFRAMES, name) ? KIT_KEYFRAMES[name] : undefined;
  if (!found) throw new Error(\`Cozy Spatial: "\${name}" is not an @keyframes of the kit (\${animation})\`);
  const keyframes = typeof found === "string" ? found : found[options.material === "glass" ? "glass" : "plastic"] /* paper draws the plastic keyframes; <SpatialPaper> re-skins them */;
  if (options.delayMs === undefined) {
    const by = \`\${options.material ?? "plastic"}\\n\${animation}\`;
    let read = cache.get(tokens)?.get(by);
    if (!read) {
      read = readSpatialKeyframes(animation, keyframes, tokens);
      let reads = cache.get(tokens);
      if (!reads) cache.set(tokens, (reads = new Map()));
      reads.set(by, read);
    }
    return read;
  }
  // A delay the rule computes is the caller's to give: the reader only names it.
  const { unsupported: named, ...read } = readSpatialKeyframes(animation, keyframes, tokens);
  const unsupported = named?.filter((missed) => !missed.startsWith("animation: calc("));
  return { ...read, delayMs: options.delayMs, ...(unsupported?.length ? { unsupported } : {}) };
}
`;export{e as default};