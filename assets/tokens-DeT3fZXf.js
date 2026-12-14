var e=`// Goozz Spatial token defaults. GENERATED from src/tokens/tokens.json by scripts/build-tokens.mjs — do not edit.
// Goozz Spatial paints from the live --gz-* custom properties (readSpatialTokens, readGoozzSpatialColors), so every
// palette and theme pack applies. These values are the fallback for SSR and for runtimes that cannot read CSS.
// Dependency-free on purpose: the PR workflow runs the tests without node_modules.

export type SpatialScheme = "light" | "dark";

/** Colour roles of a palette, keyed by the camelCase form of their tokens.json names (--gz-surface-top -> surfaceTop). */
export type SpatialPalette = {
  readonly page: string;
  readonly pageSky: string;
  readonly surface: string;
  readonly surfaceTop: string;
  readonly surfaceBottom: string;
  readonly surfaceWall: string;
  readonly surfaceSunken: string;
  readonly text: string;
  readonly textMuted: string;
  readonly textInverse: string;
  readonly outline: string;
  readonly outlineSoft: string;
  readonly primary: string;
  readonly primaryWall: string;
  readonly primaryText: string;
  readonly secondary: string;
  readonly secondaryWall: string;
  readonly secondaryText: string;
  readonly success: string;
  readonly successWall: string;
  readonly successText: string;
  readonly successBright: string;
  readonly reward: string;
  readonly rewardWall: string;
  readonly rewardText: string;
  readonly danger: string;
  readonly dangerWall: string;
  readonly dangerText: string;
  readonly info: string;
  readonly infoText: string;
  readonly accent: string;
  readonly accentText: string;
  readonly tintSuccess: string;
  readonly tintInfo: string;
  readonly tintDanger: string;
  readonly ring: string;
  readonly overlay: string;
  readonly contact: string;
  readonly tooltip: string;
  readonly tooltipText: string;
  readonly iconPrimary: string;
  readonly iconSecondary: string;
  readonly iconAccent: string;
  readonly iconSoft: string;
};

/** Colour roles in tokens.json order. readGoozzSpatialColors walks this list against the live --gz-* properties. */
export const SPATIAL_PALETTE_ROLES = ["page", "pageSky", "surface", "surfaceTop", "surfaceBottom", "surfaceWall", "surfaceSunken", "text", "textMuted", "textInverse", "outline", "outlineSoft", "primary", "primaryWall", "primaryText", "secondary", "secondaryWall", "secondaryText", "success", "successWall", "successText", "successBright", "reward", "rewardWall", "rewardText", "danger", "dangerWall", "dangerText", "info", "infoText", "accent", "accentText", "tintSuccess", "tintInfo", "tintDanger", "ring", "overlay", "contact", "tooltip", "tooltipText", "iconPrimary", "iconSecondary", "iconAccent", "iconSoft"] as const;

/** Village palette, the default. */
export const SPATIAL_DEFAULT_PALETTE: SpatialPalette = {
  page: "#F3E7C9",
  pageSky: "#BFE3EE",
  surface: "#FBF4E2",
  surfaceTop: "#FFFAF0",
  surfaceBottom: "#F5EAD0",
  surfaceWall: "#C9A979",
  surfaceSunken: "#E8D7AE",
  text: "#3B2618",
  textMuted: "#6B4E36",
  textInverse: "#FFF8E7",
  outline: "#5A3A28",
  outlineSoft: "#8A5B3C",
  primary: "#B04A2C",
  primaryWall: "#8C3920",
  primaryText: "#FFF8E7",
  secondary: "#E9C77E",
  secondaryWall: "#C9A35A",
  secondaryText: "#3B2618",
  success: "#4F7330",
  successWall: "#3A5622",
  successText: "#FFF8E7",
  successBright: "#8DB84A",
  reward: "#E2A93A",
  rewardWall: "#B9832A",
  rewardText: "#3B2618",
  danger: "#9E3A2C",
  dangerWall: "#76281E",
  dangerText: "#FFF8E7",
  info: "#5D7486",
  infoText: "#FFF8E7",
  accent: "#BFE3EE",
  accentText: "#3B2618",
  tintSuccess: "#EEF5DD",
  tintInfo: "#E3EBF0",
  tintDanger: "#F7E1D8",
  ring: "#B04A2C",
  overlay: "rgb(59 38 24 / 0.55)",
  contact: "rgb(59 38 24 / 0.38)",
  tooltip: "#5A3A28",
  tooltipText: "#F3E7C9",
  iconPrimary: "#F3C6A6",
  iconSecondary: "#F2D68E",
  iconAccent: "#F2BDB8",
  iconSoft: "#BFE3EE",
};

/** Scheme of the default palette. */
export const SPATIAL_DEFAULT_SCHEME: SpatialScheme = "light";

/** Name of the default palette (data-palette value). */
export const SPATIAL_DEFAULT_PALETTE_NAME = "village";

/** Every base token in numeric form. Lengths are design px, durations are ms, percentages are fractions. */
export type SpatialTokens = {
  readonly radius: {
    readonly sm: number;
    readonly md: number;
    readonly lg: number;
    readonly xl: number;
    readonly full: number;
  };
  readonly border: {
    readonly thin: number;
    readonly thick: number;
    readonly frame: number;
  };
  readonly depth: {
    readonly lift: number;
    readonly liftHover: number;
    readonly liftSm: number;
    readonly press: number;
  };
  readonly shadow: {
    readonly rim: string;
    readonly bevel: string;
    readonly well: string;
    readonly plastic: string;
    readonly specular: string;
  };
  readonly space: {
    readonly "1": number;
    readonly "2": number;
    readonly "3": number;
    readonly "4": number;
    readonly "5": number;
    readonly "6": number;
    readonly "8": number;
    readonly "10": number;
    readonly "12": number;
  };
  readonly size: {
    readonly touch: number;
    readonly controlSm: number;
    readonly controlMd: number;
    readonly controlLg: number;
  };
  readonly font: {
    readonly family: string;
    readonly familyDisplay: string;
    readonly familyPaper: string;
    readonly weightRegular: number;
    readonly weightThin: number;
    readonly weightStrong: number;
    readonly weightHeavy: number;
    readonly sizeXs: number;
    readonly sizeSm: number;
    readonly sizeMd: number;
    readonly sizeLg: number;
    readonly sizeXl: number;
    readonly size2xl: number;
    readonly size3xl: number;
    readonly lineHeight: number;
    readonly lineHeightHeading: number;
    readonly lineHeightTight: number;
  };
  readonly motion: {
    readonly instant: number;
    readonly fast: number;
    readonly base: number;
    readonly slow: number;
    readonly easeOut: readonly [number, number, number, number];
    readonly easeBounce: readonly [number, number, number, number];
    readonly easeSpring: readonly [number, number, number, number];
  };
  readonly feedback: {
    readonly hoverBrightness: number;
    readonly hoverSaturate: number;
    readonly hoverRise: number;
    readonly pressBrightness: number;
    readonly pressSquashX: number;
    readonly pressSquashY: number;
    readonly pendingSaturate: number;
    readonly pendingDrop: number;
  };
  readonly glass: {
    readonly fillAlpha: number;
    readonly fillAlphaDark: number;
    readonly fillHoverAlpha: number;
    readonly fillHoverAlphaDark: number;
    readonly tint: number;
    readonly tintSoft: number;
    readonly tintInfo: number;
    readonly board: number;
    readonly deepen: number;
    readonly track: number;
    readonly sheenAlpha: number;
    readonly sheenFade: number;
    readonly hoverBrightness: number;
    readonly hoverSaturate: number;
    readonly pressScale: number;
    readonly pressBrightness: number;
    readonly pressSaturate: number;
    readonly boardRadiusExtra: number;
  };
  readonly paper: {
    readonly ctaContrast: number;
    readonly labelFloor: number;
  };
};

/** Base tokens as tokens.json defines them. */
export const SPATIAL_TOKEN_DEFAULTS: SpatialTokens = {
  radius: {
    sm: 8,
    md: 12,
    lg: 16,
    xl: 22,
    full: 999,
  },
  border: {
    thin: 2,
    thick: 3,
    frame: 5,
  },
  depth: {
    lift: 7,
    liftHover: 9,
    liftSm: 5,
    press: 1,
  },
  shadow: {
    rim: "inset 0 2px 0 rgb(255 255 255 / 0.65), inset 0 6px 10px -4px rgb(255 255 255 / 0.24)",
    bevel: "inset 0 -4px 0 rgb(0 0 0 / 0.18), inset 0 -10px 12px -8px rgb(0 0 0 / 0.14)",
    well: "inset 0 3px 0 rgb(0 0 0 / 0.16), inset 0 8px 14px -4px rgb(0 0 0 / 0.15), inset 0 -1px 0 rgb(255 255 255 / 0.28)",
    plastic: "linear-gradient(180deg, rgb(255 255 255 / 0.4) 0%, rgb(255 255 255 / 0.12) 32%, rgb(255 255 255 / 0.02) 56%, rgb(0 0 0 / 0.11) 100%)",
    specular: "linear-gradient(90deg, rgb(255 255 255 / 0.72) 0%, rgb(255 255 255 / 0.36) 72%, transparent 100%)",
  },
  space: {
    "1": 4,
    "2": 8,
    "3": 12,
    "4": 16,
    "5": 20,
    "6": 24,
    "8": 32,
    "10": 40,
    "12": 48,
  },
  size: {
    touch: 44,
    controlSm: 36,
    controlMd: 48,
    controlLg: 56,
  },
  font: {
    family: "\\"Goozz Sans Text\\", ui-sans-serif, system-ui, sans-serif",
    familyDisplay: "\\"Goozz Sans Display\\", \\"Goozz Sans Text\\", ui-sans-serif, system-ui, sans-serif",
    familyPaper: "\\"Goozz Paper\\", ui-rounded, system-ui, sans-serif",
    weightRegular: 400,
    weightThin: 200,
    weightStrong: 700,
    weightHeavy: 800,
    sizeXs: 12,
    sizeSm: 14,
    sizeMd: 16,
    sizeLg: 20,
    sizeXl: 24,
    size2xl: 32,
    size3xl: 44,
    lineHeight: 1.45,
    lineHeightHeading: 1.3,
    lineHeightTight: 1.2,
  },
  motion: {
    instant: 80,
    fast: 140,
    base: 220,
    slow: 360,
    easeOut: [0.2, 0.8, 0.2, 1],
    easeBounce: [0.34, 1.56, 0.64, 1],
    easeSpring: [0.5, 1.8, 0.4, 0.8],
  },
  feedback: {
    hoverBrightness: 1.06,
    hoverSaturate: 1.08,
    hoverRise: 2,
    pressBrightness: 0.95,
    pressSquashX: 1.02,
    pressSquashY: 0.97,
    pendingSaturate: 0.92,
    pendingDrop: 2,
  },
  glass: {
    fillAlpha: 0.2,
    fillAlphaDark: 0.28,
    fillHoverAlpha: 0.3,
    fillHoverAlphaDark: 0.1,
    tint: 0.82,
    tintSoft: 0.62,
    tintInfo: 0.92,
    board: 0.72,
    deepen: 0.7,
    track: 0.45,
    sheenAlpha: 0.32,
    sheenFade: 0.55,
    hoverBrightness: 1.06,
    hoverSaturate: 1.1,
    pressScale: 1.06,
    pressBrightness: 1.12,
    pressSaturate: 1.2,
    boardRadiusExtra: 6,
  },
  paper: {
    ctaContrast: 6,
    labelFloor: 5,
  },
};

export type SpatialTokenKind = "px" | "ms" | "percent" | "number" | "bezier" | "raw";

/** Every base token as [css suffix, kind], in tokens.json order. --gz-<suffix> is the live property. */
export const SPATIAL_TOKEN_ENTRIES = [
  ["radius-sm", "px"],
  ["radius-md", "px"],
  ["radius-lg", "px"],
  ["radius-xl", "px"],
  ["radius-full", "px"],
  ["border-thin", "px"],
  ["border-thick", "px"],
  ["border-frame", "px"],
  ["depth-lift", "px"],
  ["depth-lift-hover", "px"],
  ["depth-lift-sm", "px"],
  ["depth-press", "px"],
  ["shadow-rim", "raw"],
  ["shadow-bevel", "raw"],
  ["shadow-well", "raw"],
  ["shadow-plastic", "raw"],
  ["shadow-specular", "raw"],
  ["space-1", "px"],
  ["space-2", "px"],
  ["space-3", "px"],
  ["space-4", "px"],
  ["space-5", "px"],
  ["space-6", "px"],
  ["space-8", "px"],
  ["space-10", "px"],
  ["space-12", "px"],
  ["size-touch", "px"],
  ["size-control-sm", "px"],
  ["size-control-md", "px"],
  ["size-control-lg", "px"],
  ["font-family", "raw"],
  ["font-family-display", "raw"],
  ["font-family-paper", "raw"],
  ["font-weight-regular", "number"],
  ["font-weight-thin", "number"],
  ["font-weight-strong", "number"],
  ["font-weight-heavy", "number"],
  ["font-size-xs", "px"],
  ["font-size-sm", "px"],
  ["font-size-md", "px"],
  ["font-size-lg", "px"],
  ["font-size-xl", "px"],
  ["font-size-2xl", "px"],
  ["font-size-3xl", "px"],
  ["font-line-height", "number"],
  ["font-line-height-heading", "number"],
  ["font-line-height-tight", "number"],
  ["motion-instant", "ms"],
  ["motion-fast", "ms"],
  ["motion-base", "ms"],
  ["motion-slow", "ms"],
  ["motion-ease-out", "bezier"],
  ["motion-ease-bounce", "bezier"],
  ["motion-ease-spring", "bezier"],
  ["feedback-hover-brightness", "number"],
  ["feedback-hover-saturate", "number"],
  ["feedback-hover-rise", "px"],
  ["feedback-press-brightness", "number"],
  ["feedback-press-squash-x", "number"],
  ["feedback-press-squash-y", "number"],
  ["feedback-pending-saturate", "number"],
  ["feedback-pending-drop", "px"],
  ["glass-fill-alpha", "number"],
  ["glass-fill-alpha-dark", "number"],
  ["glass-fill-hover-alpha", "number"],
  ["glass-fill-hover-alpha-dark", "number"],
  ["glass-tint", "percent"],
  ["glass-tint-soft", "percent"],
  ["glass-tint-info", "percent"],
  ["glass-board", "percent"],
  ["glass-deepen", "percent"],
  ["glass-track", "percent"],
  ["glass-sheen-alpha", "number"],
  ["glass-sheen-fade", "percent"],
  ["glass-hover-brightness", "number"],
  ["glass-hover-saturate", "number"],
  ["glass-press-scale", "number"],
  ["glass-press-brightness", "number"],
  ["glass-press-saturate", "number"],
  ["glass-board-radius-extra", "px"],
  ["paper-cta-contrast", "number"],
  ["paper-label-floor", "number"],
] as const;
`;export{e as default};