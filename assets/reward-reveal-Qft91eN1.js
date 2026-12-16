var e=`import { PortalTheme } from "./portal-theme";
import * as React from "react";
import { Dialog as DialogPrimitive } from "radix-ui";
import { cn } from "@/lib/utils";
import { Button } from "./button";
import { Dialog, DialogDescription, DialogOverlay, DialogPortal, DialogTitle } from "./dialog";
import { CloseGlyph } from "./glyphs";
import { ArrowBigUp, RewardStar } from "@goozz-ui/icons";
import { GameIcon, rarityLabel, rarityStyle, type Rarity, type RarityConfig } from "./game-core";

/* A celebration modal: a chest or level-up hero, then the rewards pop in one by
   one with a rarity glow. The game decides what was won; this shows it and
   reports the claim. */

/** One thing the player received. */
export type RevealReward<T = unknown> = {
  /** Stable id. */
  id: string;
  /** A React node (SVG, sprite, <img>) or an image URL. */
  icon?: React.ReactNode;
  name: string;
  /** How many. Shown as "×3" when above 1. */
  amount?: number;
  /** Colours the glow and edge. common, uncommon, rare, epic, legendary, or your own key in \`rarities\`. */
  rarity?: Rarity;
  /** Your own object. */
  data?: T;
};

/** Every built-in string. \`{items}\` is replaced. */
export type RewardRevealLabels = {
  /** Accessible name of the reward list. Default "Rewards". */
  rewards: string;
  /** Read out when the rewards appear. Default "You received {items}." */
  received: string;
  /** Primary button. Default "Claim". */
  claim: string;
  /** Read out when there are no rewards. Default "No rewards." */
  none: string;
};

const DEFAULT_LABELS: RewardRevealLabels = { rewards: "Rewards", received: "You received {items}.", claim: "Claim", none: "No rewards." };

function rewardText<T>(r: RevealReward<T>, rarities?: Record<string, RarityConfig>) {
  const rl = r.rarity ? rarityLabel(r.rarity, rarities) : undefined;
  return \`\${r.amount != null && r.amount > 1 ? \`\${r.amount} × \` : ""}\${r.name}\${rl ? \` (\${rl})\` : ""}\`;
}

function Chest() {
  return (
    <svg className="gz-reward__chest" viewBox="0 0 140 120" aria-hidden>
      <ellipse cx="70" cy="110" rx="52" ry="7" fill="rgb(0 0 0 / 0.2)" />
      {/* back of the open chest and the glow inside */}
      <ellipse className="gz-reward__chest-glow" cx="70" cy="56" rx="46" ry="15" fill="var(--gz-reward)" />
      <rect x="22" y="58" width="96" height="48" rx="9" fill="#a8683a" stroke="var(--gz-outline)" strokeWidth="4" />
      <path d="M26 78h88" stroke="var(--gz-outline)" strokeWidth="3" opacity="0.35" />
      <rect x="22" y="58" width="96" height="14" rx="6" fill="#c98750" stroke="var(--gz-outline)" strokeWidth="4" />
      <rect x="58" y="62" width="24" height="26" rx="6" fill="var(--gz-reward)" stroke="var(--gz-outline)" strokeWidth="4" />
      <circle cx="70" cy="74" r="4" fill="var(--gz-outline)" />
      {/* lid, hinged at the back */}
      <g className="gz-reward__lid">
        <path d="M22 58V42a48 26 0 0 1 96 0v16z" fill="#c98750" stroke="var(--gz-outline)" strokeWidth="4" strokeLinejoin="round" />
        <path d="M30 40a42 20 0 0 1 80 0" fill="none" stroke="rgb(255 255 255 / 0.4)" strokeWidth="4" strokeLinecap="round" />
        <rect x="58" y="50" width="24" height="12" rx="4" fill="var(--gz-reward)" stroke="var(--gz-outline)" strokeWidth="4" />
      </g>
    </svg>
  );
}

// The stars and the level arrow are Goozz Icons in the line hand: an outline line over the palette's reward gold
// (a strong tint, never a solid fill). \`size\` is the px each is drawn at, so the star's shine shows from 20 px up.
// The hero stars (110 and 132 px) take a lighter line, 1.4 of the 24 grid (7 to 8 px), so the outline stays an
// outline at that size and the shine stands clear of it; the sparks keep the standard 2.
function Star({ className, size }: { className?: string; size: number }) {
  return <RewardStar className={className} size={size} strokeWidth={size > 48 ? 1.4 : 2} color="var(--gz-outline)" colors={{ secondary: "var(--gz-reward)" }} />;
}

function LevelUp({ level }: { level?: React.ReactNode }) {
  return (
    <div className="gz-reward__badge" aria-hidden>
      <Star className="gz-reward__badge-star" size={132} />
      {level != null ? <span className="gz-reward__badge-level">{level}</span> : (
        <ArrowBigUp className="gz-reward__badge-arrow" size={44} color="var(--gz-outline)" colors={{ secondary: "#FFF6DA" }} />
      )}
    </div>
  );
}

type RewardRevealProps<T = unknown> = {
  open: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Hero at the top: a chest that opens, a level badge, or just sparkles. Default "generic". */
  variant?: "chest" | "level-up" | "generic";
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  /** The new level, shown inside the level-up badge. */
  level?: React.ReactNode;
  /** Replaces the built-in hero. */
  hero?: React.ReactNode;
  rewards: RevealReward<T>[];
  /** Custom rarity colours and names, as for the item components. */
  rarities?: Record<string, RarityConfig>;
  /** Called by the primary button. Close the modal (and give the rewards) here. */
  onClaim?: () => void;
  /** A second button next to Claim, e.g. "Claim ×2" after watching an ad. */
  secondaryAction?: { label: React.ReactNode; onClick: () => void; disabled?: boolean };
  /** Delay between rewards in ms. Default 140. Reduced motion shows them all at once. */
  stagger?: number;
  /** Show the corner close button. Escape and the overlay always call \`onOpenChange(false)\`. Default false: the player picks Claim. */
  showCloseButton?: boolean;
  className?: string;
  /** Override built-in text for translation. */
  labels?: Partial<RewardRevealLabels>;
};

/** Celebration modal with a chest or level-up hero and staggered, rarity-glowing rewards. */
function RewardReveal<T = unknown>({
  open, onOpenChange, variant = "generic", title, subtitle, level, hero, rewards, rarities, onClaim, secondaryAction, stagger = 140, showCloseButton = false, className, labels: labelsProp,
}: RewardRevealProps<T>) {
  const L = { ...DEFAULT_LABELS, ...labelsProp };
  const claimRef = React.useRef<HTMLButtonElement>(null);

  // A live region that exists before its text, so screen readers announce the rewards.
  const [said, setSaid] = React.useState("");
  const summary = rewards.length ? L.received.replace("{items}", rewards.map((r) => rewardText(r, rarities)).join(", ")) : L.none;
  React.useEffect(() => {
    if (!open) { setSaid(""); return; }
    const id = setTimeout(() => setSaid(summary), 250);
    return () => clearTimeout(id);
  }, [open, summary]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <PortalTheme>{(theme) => (
        <DialogPortal>
          <DialogOverlay className="gz-reward__overlay" />
          <DialogPrimitive.Content {...theme}
            data-slot="reward-reveal"
            data-variant={variant}
            tabIndex={-1}
            className={cn("gz-dialog gz-reward", className)}
            style={{ "--stagger": \`\${stagger}ms\` } as React.CSSProperties}
            onOpenAutoFocus={(e) => { e.preventDefault(); claimRef.current?.focus({ preventScroll: true }); }}
          >
            <div className="gz-reward__hero" aria-hidden>
              <div className="gz-reward__rays" />
              {hero ?? (variant === "chest" ? <Chest /> : variant === "level-up" ? <LevelUp level={level} /> : <Star className="gz-reward__bigstar" size={110} />)}
              <Star className="gz-reward__spark gz-reward__spark--a" size={22} />
              <Star className="gz-reward__spark gz-reward__spark--b" size={16} />
              <Star className="gz-reward__spark gz-reward__spark--c" size={14} />
            </div>
            <div className="gz-reward__head">
              <DialogTitle className="gz-reward__title">{title}</DialogTitle>
              {subtitle != null ? <DialogDescription className="gz-reward__subtitle">{subtitle}</DialogDescription> : <DialogDescription className="gz-sr-only">{summary}</DialogDescription>}
            </div>
            <ul className="gz-reward__list" aria-label={L.rewards} data-count={rewards.length}>
              {rewards.map((r, i) => (
                <li
                  key={r.id}
                  className="gz-reward__item"
                  data-rarity={r.rarity}
                  style={{ ...rarityStyle(r.rarity, rarities), "--i": i } as React.CSSProperties}
                >
                  <span className="gz-reward__icon" aria-hidden><GameIcon icon={r.icon} alt="" /></span>
                  {r.amount != null && r.amount > 1 && <span className="gz-reward__amount" aria-hidden>×{r.amount}</span>}
                  <span className="gz-reward__name">{r.name}</span>
                  {r.rarity && <span className="gz-reward__rarity" aria-hidden>{rarityLabel(r.rarity, rarities)}</span>}
                </li>
              ))}
            </ul>
            <p className="gz-sr-only" role="status">{said}</p>
            <div className="gz-reward__actions">
              <Button ref={claimRef} size="lg" variant="reward" className="gz-reward__claim" onClick={() => onClaim?.()}>{L.claim}</Button>
              {secondaryAction && (
                <Button size="lg" variant="secondary" disabled={secondaryAction.disabled} onClick={secondaryAction.onClick}>{secondaryAction.label}</Button>
              )}
            </div>
            {showCloseButton && (
              <DialogPrimitive.Close asChild>
                <Button variant="outline" size="icon-sm" className="gz-dialog__close" aria-label="Close">
                  <CloseGlyph />
                </Button>
              </DialogPrimitive.Close>
            )}
          </DialogPrimitive.Content>
        </DialogPortal>
      )}</PortalTheme>
    </Dialog>
  );
}

export { RewardReveal };
export type { RewardRevealProps };
`;export{e as default};