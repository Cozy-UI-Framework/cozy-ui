var e=`// The kit's skeleton (.gz-skeleton in components.css, under Liquid Glass in glass.css, drawn in 2D by
// src/components/ui/skeleton.tsx): a sunken placeholder with a sheen that slides across it, the words of its
// rule kept for the painters and the animation it plays kept as its rule writes it. Dependency-free: pnpm test.

/** What .gz-skeleton paints itself with in plastic, as its rule writes it: the sheen layer the animation slides, and the sunken face under it. */
export const SKELETON_PLASTIC = {
  sheen: "linear-gradient(100deg, transparent 30%, color-mix(in srgb, var(--gz-surface-top) 70%, transparent) 50%, transparent 70%)",
  background: "var(--gz-surface-sunken)",
} as const;

/** What it paints itself with under Liquid Glass: the white sheen layer over the clear fill (the veil of the glass surface). */
export const SKELETON_GLASS = {
  sheen: "linear-gradient(100deg, transparent 30%, rgb(255 255 255 / 0.45) 50%, transparent 70%)",
} as const;

/** The animations a skeleton plays, as its rule writes them. */
export const SKELETON_ANIMATION = {
  /** gz-sheen: the sheen layer slides from 100% to -50%, round after round. */
  sheen: "gz-sheen 1.6s ease-in-out infinite",
} as const;

/** The sheen is one image 300% of the placeholder's width and its whole height (.gz-skeleton: background-size 300% 100%). */
export const SKELETON_SHEEN_SHARE = 3;
`;export{e as default};