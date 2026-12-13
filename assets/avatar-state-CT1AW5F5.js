var e=`// The kit's avatar (.gz-avatar in components.css, under Liquid Glass in glass.css, drawn in 2D by
// src/components/ui/avatar.tsx): the three sizes and their borders, the tilt it makes when the pointer is over
// it, the words its fallback paints itself with, and what Liquid Glass keeps of it. Dependency-free: pnpm test.
import type { SpatialTextVariant } from "./text-style";

/** The sizes of the avatar, as the 2D component names them. */
export type AvatarSize = "sm" | "default" | "lg";

/** .gz-avatar, as its rule draws it: 48px round (.gz-avatar--sm 36px, .gz-avatar--lg 72px), its solid drop \`0 4px 0 var(--gz-outline)\`. */
export const AVATAR = {
  size: { sm: 36, default: 48, lg: 72 } as Record<AvatarSize, number>,
  drop: 4,
} as const;

/** What each size writes for its border (.gz-avatar: var(--gz-border-thick); .gz-avatar--sm: var(--gz-border-thin)) and its initials (.gz-avatar__fallback: font-size md; --sm: sm; --lg: xl). */
export const AVATAR_SIZE_RULE: Record<AvatarSize, { border: "thin" | "thick"; initials: SpatialTextVariant }> = {
  sm: { border: "thin", initials: "small" },
  default: { border: "thick", initials: "label" },
  lg: { border: "thick", initials: "avatar" },
};

/** .gz-avatar:hover: the disc leans back 6deg and stands 2px taller, on the rule's own transition. */
export const AVATAR_HOVER = { turn: -6, rise: 2 } as const;

/** What .gz-avatar__fallback paints itself with, as its rule writes it: the radial gem of --gz-secondary, and the ink of the initials. */
export const AVATAR_FALLBACK = {
  background:
    "radial-gradient(circle at 35% 25%, color-mix(in srgb, var(--gz-secondary) 55%, #fff) 0 15%, var(--gz-secondary) 55%, var(--gz-secondary-wall) 100%)",
  ink: "var(--gz-secondary-text)",
} as const;

/** What Liquid Glass keeps of the avatar (glass.css): the disc stays the accent it is, and the piece floats on the token's own shadow. */
export const AVATAR_GLASS = {
  float: "0 8px 22px -8px rgb(0 0 0 / 0.28), 0 2px 5px rgb(0 0 0 / 0.08)",
} as const;
`;export{e as default};