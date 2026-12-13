var e=`// Every @keyframes of the kit, exactly as components.css (plastic) and glass.css (Liquid Glass) write them, for
// kitAnimation(): a component writes the \`animation:\` its rule plays and the keyframes come by their name, so no
// keyframe is retyped in a component and two components never edit one table. tests/spatial-keyframes.test.mjs
// holds every line against the stylesheets and names any @keyframes they have and this does not. A pure module
// (it imports only the reader), so it runs under node: pnpm test.
import { readSpatialKeyframes } from "./keyframes";
import type { GoozzSpatialMaterial, SpatialKeyframes } from "./material";
import { SPATIAL_TOKEN_DEFAULTS, type SpatialTokens } from "./tokens";

/** The @keyframes of components.css; a name glass.css defines again is kept for each material apart. */
export const KIT_KEYFRAMES: Record<string, string | { plastic: string; glass: string }> = {
  "gz-ach-pop": "@keyframes gz-ach-pop { 0% { opacity: 0; scale: 0.2; rotate: -40deg; } 55% { opacity: 1; scale: 1.28; rotate: 12deg; } 78% { scale: 0.94; rotate: -4deg; } 100% { scale: 1; rotate: 0deg; } }",
  "gz-bob": "@keyframes gz-bob { 0%, 100% { translate: 0 0; } 50% { translate: 0 -5px; } }",
  "gz-bounce-in": "@keyframes gz-bounce-in { 0% { opacity: 0; scale: 0.7; } 55% { opacity: 1; scale: 1.05; } 75% { scale: 0.98; } 100% { scale: 1; } }",
  "gz-bounce-in-up": "@keyframes gz-bounce-in-up { 0% { opacity: 0; scale: 0.7; translate: 0 12px; } 55% { opacity: 1; scale: 1.05; translate: 0 0; } 75% { scale: 0.98; } 100% { scale: 1; } }",
  "gz-buff-blink": "@keyframes gz-buff-blink { 0%, 100% { opacity: 1; } 50% { opacity: 0.45; } }",
  "gz-clock-drift": "@keyframes gz-clock-drift { from { translate: -8px 0; } to { translate: 10px 0; } }",
  "gz-clock-flash": "@keyframes gz-clock-flash { 0%, 91% { opacity: 0; } 92% { opacity: 0.55; } 94% { opacity: 0; } 96% { opacity: 0.35; } 98%, 100% { opacity: 0; } }",
  "gz-clock-rain": "@keyframes gz-clock-rain { from { translate: 0 -6px; } to { translate: -3px 10px; } }",
  "gz-clock-snow": "@keyframes gz-clock-snow { from { translate: -4px -6px; } to { translate: 5px 8px; } }",
  "gz-clock-twinkle": "@keyframes gz-clock-twinkle { 0%, 100% { opacity: 0.55; } 50% { opacity: 1; } }",
  "gz-currency-rise": "@keyframes gz-currency-rise { 0% { opacity: 0; translate: 0 8px; scale: 0.8; } 15% { opacity: 1; translate: 0 -2px; scale: 1.05; } 25% { scale: 1; } 70% { opacity: 1; } 100% { opacity: 0; translate: 0 -26px; } }",
  "gz-currency-shake-a": "@keyframes gz-currency-shake-a { 0%, 100% { translate: 0; } 15% { translate: -6px; } 30% { translate: 6px; } 45% { translate: -5px; } 60% { translate: 4px; } 80% { translate: -2px; } }",
  "gz-currency-shake-b": "@keyframes gz-currency-shake-b { 0%, 100% { translate: 0; } 15% { translate: -6px; } 30% { translate: 6px; } 45% { translate: -5px; } 60% { translate: 4px; } 80% { translate: -2px; } }",
  "gz-daily-bounce": "@keyframes gz-daily-bounce { 0%, 100% { translate: 0 0; } 40% { translate: 0 -5px; } 60% { translate: 0 -5px; } 80% { translate: 0 0; } }",
  "gz-drop-out": "@keyframes gz-drop-out { to { opacity: 0; scale: 0.9; } }",
  "gz-fade-in": "@keyframes gz-fade-in { from { opacity: 0; } }",
  "gz-fade-out": "@keyframes gz-fade-out { to { opacity: 0; } }",
  "gz-foil": "@keyframes gz-foil { from { background-position: 0% 0%; } to { background-position: 100% 100%; } }",
  "gz-fold": "@keyframes gz-fold { from { height: var(--radix-accordion-content-height); } to { height: 0; opacity: 0; } }",
  "gz-glint": "@keyframes gz-glint { 0%, 100% { filter: brightness(1); } 50% { filter: brightness(1.18); } }",
  "gz-indeterminate": "@keyframes gz-indeterminate { 0% { translate: -110% 0; } 100% { translate: 240% 0; } }",
  "gz-jelly": "@keyframes gz-jelly { 0% { scale: 1; } 30% { scale: 1.18 0.86; } 50% { scale: 0.9 1.1; } 70% { scale: 1.05 0.96; } 100% { scale: 1; } }",
  "gz-map-march": "@keyframes gz-map-march { to { stroke-dashoffset: -28; } }",
  "gz-map-panel-in": "@keyframes gz-map-panel-in { from { translate: -24px 0; opacity: 0; } }",
  "gz-map-ping": "@keyframes gz-map-ping { 0% { opacity: 0.9; scale: 0.4; } 100% { opacity: 0; scale: 1.4; } }",
  "gz-map-pop": "@keyframes gz-map-pop { from { opacity: 0; } }",
  "gz-map-sheet-in": "@keyframes gz-map-sheet-in { from { translate: 0 100%; } }",
  "gz-perk-pop": "@keyframes gz-perk-pop { 0% { opacity: 0; transform: translateY(18px) scale(0.82); } 100% { opacity: 1; transform: none; } }",
  "gz-plot-bounce": "@keyframes gz-plot-bounce { 0%, 100% { translate: 0 0; scale: 1 1; } 45% { translate: 0 -9%; scale: 0.96 1.06; } 70% { translate: 0 0; scale: 1.06 0.94; } }",
  "gz-plot-pop": "@keyframes gz-plot-pop { 0% { opacity: 1; scale: 1; translate: 0 0; } 35% { opacity: 1; scale: 1.5; translate: 0 -30%; } 100% { opacity: 0; scale: 1.1; translate: 0 -120%; } }",
  "gz-plot-twinkle": "@keyframes gz-plot-twinkle { 0%, 100% { scale: 1; rotate: 0deg; } 50% { scale: 1.2; rotate: 20deg; } }",
  "gz-pop": "@keyframes gz-pop { 0% { opacity: 0; scale: 0.6; } 60% { opacity: 1; scale: 1.08; } 100% { scale: 1; } }",
  "gz-toast-in": "@keyframes gz-toast-in { 0% { opacity: 0; scale: 0.6 1; } 60% { opacity: 1; scale: 1.08 1; } 100% { scale: 1; } }",
  "gz-pulse-soft": "@keyframes gz-pulse-soft { 0%, 100% { scale: 1; } 50% { scale: 0.92; } }",
  "gz-purchase-pop": "@keyframes gz-purchase-pop { 0% { scale: 0.3; rotate: -10deg; opacity: 0; } 60% { scale: 1.15; rotate: 4deg; opacity: 1; } 100% { scale: 1; rotate: 0deg; } }",
  "gz-quests-glint": "@keyframes gz-quests-glint { 0%, 100% { scale: 1; } 50% { scale: 1.08; } }",
  "gz-reward-badge": "@keyframes gz-reward-badge { 0% { opacity: 0; scale: 0.2; rotate: -40deg; } 60% { opacity: 1; scale: 1.15; rotate: 8deg; } 100% { scale: 1; rotate: 0deg; } }",
  "gz-reward-glow": { plastic: "@keyframes gz-reward-glow { 0%, 100% { box-shadow: var(--gz-shadow-rim), 0 4px 0 var(--gz-outline), 0 0 10px 0 color-mix(in srgb, var(--rarity) 45%, transparent); } 50% { box-shadow: var(--gz-shadow-rim), 0 4px 0 var(--gz-outline), 0 0 26px 6px color-mix(in srgb, var(--rarity) 70%, transparent); } }", glass: "@keyframes gz-reward-glow { 0%, 100% { box-shadow: var(--gz-glass-rim), var(--gz-glass-float), 0 0 10px 0 color-mix(in srgb, var(--rarity) 45%, transparent); } 50% { box-shadow: var(--gz-glass-rim), var(--gz-glass-float), 0 0 26px 6px color-mix(in srgb, var(--rarity) 70%, transparent); } }" },
  "gz-reward-lid": "@keyframes gz-reward-lid { 0% { translate: 0 0; rotate: 0deg; } 100% { translate: 0 -22px; rotate: -16deg; } }",
  "gz-reward-pop": "@keyframes gz-reward-pop { 0% { opacity: 0; scale: 0.3; translate: 0 18px; rotate: -8deg; } 60% { opacity: 1; scale: 1.12; rotate: 3deg; translate: 0 0; } 100% { opacity: 1; scale: 1; rotate: 0deg; translate: 0 0; } }",
  "gz-reward-twinkle": "@keyframes gz-reward-twinkle { 0%, 100% { opacity: 0.2; scale: 0.5; rotate: 0deg; } 50% { opacity: 1; scale: 1.1; rotate: 20deg; } }",
  "gz-rise": "@keyframes gz-rise { from { opacity: 0; translate: 0 8px; } }",
  "gz-shake": "@keyframes gz-shake { 0%, 100% { translate: 0 0; } 20% { translate: -6px 0; } 40% { translate: 5px 0; } 60% { translate: -3px 0; } 80% { translate: 2px 0; } }",
  "gz-sheen": "@keyframes gz-sheen { from { background-position: 100% 0, 0 0; } to { background-position: -50% 0, 0 0; } }",
  "gz-skill-pulse": "@keyframes gz-skill-pulse { 0% { opacity: 0.9; scale: 1; } 100% { opacity: 0; scale: 1.38; } }",
  "gz-skill-sheet-in": "@keyframes gz-skill-sheet-in { from { translate: 0 100%; } }",
  "gz-slide-b": "@keyframes gz-slide-b { from { translate: 0 110%; } }",
  "gz-slide-b-out": "@keyframes gz-slide-b-out { to { translate: 0 110%; } }",
  "gz-slide-l": "@keyframes gz-slide-l { from { translate: -110% 0; } }",
  "gz-slide-l-out": "@keyframes gz-slide-l-out { to { translate: -110% 0; } }",
  "gz-slide-r": "@keyframes gz-slide-r { from { translate: 110% 0; } }",
  "gz-slide-r-out": "@keyframes gz-slide-r-out { to { translate: 110% 0; } }",
  "gz-slide-t": "@keyframes gz-slide-t { from { translate: 0 -110%; } }",
  "gz-slide-t-out": "@keyframes gz-slide-t-out { to { translate: 0 -110%; } }",
  "gz-spin": "@keyframes gz-spin { to { rotate: 360deg; } }",
  "gz-squish": "@keyframes gz-squish { 0% { scale: 1; } 40% { scale: 1.35 0.8; } 100% { scale: 1; } }",
  "gz-squish-2": "@keyframes gz-squish-2 { 0% { scale: 1; } 40% { scale: 1.35 0.8; } 100% { scale: 1; } }",
  "gz-stamp": "@keyframes gz-stamp { 0% { opacity: 0; scale: 1.8; rotate: -12deg; } 100% { opacity: 1; scale: 1; rotate: 0deg; } }",
  "gz-status-ring": "@keyframes gz-status-ring { 0% { scale: 0.85; opacity: 0.75; } 100% { scale: 1.9; opacity: 0; } }",
  "gz-stripes": "@keyframes gz-stripes { to { background-position: 0 0, 22.63px 0, 0 0; } }",
  "gz-swing": "@keyframes gz-swing { 0% { opacity: 0; rotate: 14deg; } 35% { opacity: 1; rotate: -8deg; } 60% { rotate: 4deg; } 80% { rotate: -2deg; } 100% { rotate: 0deg; } }",
  "gz-unfold": "@keyframes gz-unfold { from { height: 0; opacity: 0; } to { height: var(--radix-accordion-content-height); opacity: 1; } }",
  "gz-wiggle": "@keyframes gz-wiggle { 0%, 100% { rotate: 0deg; } 20% { rotate: -9deg; } 40% { rotate: 7deg; } 60% { rotate: -4deg; } 80% { rotate: 2deg; } }",
};

export type SpatialAnimationOptions = {
  /** The theme's tokens, which the --gz-motion-* names of the shorthand resolve to. The kit's defaults when left out. */
  tokens?: SpatialTokens;
  /** Whose @keyframes to read when glass.css defines a name again. Plastic when left out. */
  material?: GoozzSpatialMaterial;
  /**
   * The delay before the run, for a rule that computes it (.gz-reward__item staggers gz-reward-pop by
   * calc(520ms + var(--i) * var(--stagger))): give each piece its own. The reader only names such a delay.
   */
  delayMs?: number;
};

const cache = new WeakMap<SpatialTokens, Map<string, SpatialKeyframes>>();

/**
 * An animation of the kit from the \`animation:\` its rule plays, written exactly as the stylesheet has it:
 * "gz-bob 1.6s ease-in-out infinite". The @keyframes are found by the shorthand's first word and read once for a
 * set of tokens (readSpatialKeyframes). A shorthand that names no @keyframes of the kit throws: what a component
 * animates is what the stylesheet says, or nothing.
 */
export function kitAnimation(animation: string, options: SpatialAnimationOptions = {}): SpatialKeyframes {
  const tokens = options.tokens ?? SPATIAL_TOKEN_DEFAULTS;
  const name = animation.split(/\\s/)[0];
  const found = Object.hasOwn(KIT_KEYFRAMES, name) ? KIT_KEYFRAMES[name] : undefined;
  if (!found) throw new Error(\`Goozz Spatial: "\${name}" is not an @keyframes of the kit (\${animation})\`);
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