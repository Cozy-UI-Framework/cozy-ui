// Small toy-like illustrations for the docs examples, drawn for Goozz UI (MIT, like the rest).
// One light from the top left; every shape has a dark outline, a flat fill, a lighter top and a shadow side.
import type { CSSProperties, SVGProps } from "react";
import { Plate } from "./plate";

type P = SVGProps<SVGSVGElement>;
const O = "var(--gz-outline)";
const sw = 3.2;
const common = { strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

export const Coin = (p: P) => (
  <svg viewBox="0 0 48 48" aria-hidden {...p}>
    <ellipse cx="24" cy="29" rx="17" ry="13" fill="#B9832A" stroke={O} strokeWidth={sw} />
    <ellipse cx="24" cy="23" rx="17" ry="13" fill="#E9B44A" stroke={O} strokeWidth={sw} />
    <ellipse cx="24" cy="23" rx="10.5" ry="7.5" fill="none" stroke="#B9832A" strokeWidth="2.4" />
    <path d="M14 18.5c2.5-3 6-4.5 10-4.5" fill="none" stroke="#FFF3CF" strokeWidth="2.6" {...common} />
  </svg>
);

export const Grain = (p: P) => (
  <svg viewBox="0 0 48 48" aria-hidden {...p} {...common}>
    {[[10, 30, -38], [20, 22, -38], [30, 14, -38]].map(([x, y, r], i) => (
      <g key={i} transform={`translate(${x} ${y}) rotate(${r})`}>
        <path d="M0 0c5-6 13-6 17 0-4 6-12 6-17 0Z" fill="#E2A93A" stroke={O} strokeWidth="2.6" />
        <path d="M3 -.5c4-2.6 8-2.6 11 0" fill="none" stroke="#FFE7A8" strokeWidth="1.8" />
        <path d="M17 0l4-.5" stroke={O} strokeWidth="2" />
      </g>
    ))}
  </svg>
);

export const Sprout = (p: P) => (
  <svg viewBox="0 0 48 48" aria-hidden {...p} {...common}>
    <path d="M6 40c3-5 8-7 18-7s15 2 18 7Z" fill="#8A5B3C" stroke={O} strokeWidth={sw} />
    <path d="M24 34V20" stroke={O} strokeWidth={sw} />
    <path d="M24 22c-1-7-6-11-14-10 0 7 5 11 14 10Z" fill="#8DB84A" stroke={O} strokeWidth={sw} />
    <path d="M24 19c1-7 6-11 14-10 0 7-5 11-14 10Z" fill="#6F9440" stroke={O} strokeWidth={sw} />
    <path d="M13 15c3 .5 6 2.5 8 5" fill="none" stroke="#C9E58F" strokeWidth="2" />
  </svg>
);

export const Tree = (p: P) => (
  <svg viewBox="0 0 48 48" aria-hidden {...p} {...common}>
    <path d="M21 42V28h6v14Z" fill="#8A5B3C" stroke={O} strokeWidth={sw} />
    <circle cx="16" cy="22" r="10" fill="#6F9440" stroke={O} strokeWidth={sw} />
    <circle cx="32" cy="22" r="10" fill="#6F9440" stroke={O} strokeWidth={sw} />
    <circle cx="24" cy="15" r="11" fill="#8DB84A" stroke={O} strokeWidth={sw} />
    <path d="M17 12c2-3 5-4.5 8-4.5" fill="none" stroke="#C9E58F" strokeWidth="2.4" />
    <circle cx="31" cy="20" r="2.2" fill="#E07F5C" stroke={O} strokeWidth="1.6" />
  </svg>
);

export const Barn = (p: P) => (
  <svg viewBox="0 0 48 48" aria-hidden {...p} {...common}>
    <path d="M9 22h30v19H9Z" fill="#E9C77E" stroke={O} strokeWidth={sw} />
    <path d="M5 23 24 8l19 15-3 3H8Z" fill="#C65A3A" stroke={O} strokeWidth={sw} />
    <path d="M11 20 24 10.5 37 20" fill="none" stroke="#F2A07B" strokeWidth="2.2" />
    <path d="M19 41V30h10v11" fill="#8A5B3C" stroke={O} strokeWidth={sw} />
    <path d="M19 30l10 11M29 30 19 41" stroke="#5A3A28" strokeWidth="2" />
  </svg>
);

export const Tools = (p: P) => (
  <svg viewBox="0 0 48 48" aria-hidden {...p} {...common}>
    <path d="M12 38 30 20" stroke={O} strokeWidth="8" />
    <path d="M12 38 30 20" stroke="#B57A4E" strokeWidth="3.4" />
    <path d="M27 10c6-3 12 0 13 6l-5 1-3-4-4 3Z" fill="#9CB8C4" stroke={O} strokeWidth={sw} />
    <path d="M36 36 18 18" stroke={O} strokeWidth="8" />
    <path d="M36 36 18 18" stroke="#B57A4E" strokeWidth="3.4" />
    <path d="M10 10h9v9l-4 2-6-6Z" fill="#E9C77E" stroke={O} strokeWidth={sw} />
  </svg>
);

/** A small diorama for the HUD block: a cottage, trees, a fence and a field under a sunny sky (painted, see ./plate). */
export const Scene = ({ className, style }: { className?: string; style?: CSSProperties }) => (
  <Plate name="village-scene" fit="cover" alt="A snug village yard with a tiled cottage, trees and a green field" className={className} style={style} />
);

export const Sun = (p: P) => (
  <svg viewBox="0 0 48 48" aria-hidden {...p} {...common}>
    {Array.from({ length: 8 }, (_, i) => (
      <path key={i} d="M24 4v6" stroke="#E2A93A" strokeWidth="4" transform={`rotate(${i * 45} 24 24)`} />
    ))}
    <circle cx="24" cy="24" r="11" fill="#F2C25A" stroke={O} strokeWidth={sw} />
    <path d="M18 20c1.5-2.5 4-4 7-4" fill="none" stroke="#FFF3CF" strokeWidth="2.4" />
  </svg>
);

export const Fish = (p: P) => (
  <svg viewBox="0 0 48 48" aria-hidden {...p} {...common}>
    <path d="M36 24 45 16v16Z" fill="#E07F5C" stroke={O} strokeWidth={sw} />
    <path d="M5 24c6-10 22-12 32 0-10 12-26 10-32 0Z" fill="#F2A07B" stroke={O} strokeWidth={sw} />
    <path d="M11 20c4-4 10-5 16-3" fill="none" stroke="#FFE1D2" strokeWidth="2.4" />
    <circle cx="13" cy="23" r="2" fill={O} />
  </svg>
);

export const Pumpkin = (p: P) => (
  <svg viewBox="0 0 48 48" aria-hidden {...p} {...common}>
    <path d="M24 12c-1-4 1-7 5-8" fill="none" stroke="#557A2C" strokeWidth="4" />
    <ellipse cx="16" cy="28" rx="10" ry="13" fill="#E08A3A" stroke={O} strokeWidth={sw} />
    <ellipse cx="32" cy="28" rx="10" ry="13" fill="#E08A3A" stroke={O} strokeWidth={sw} />
    <ellipse cx="24" cy="28" rx="8" ry="14" fill="#F2A04A" stroke={O} strokeWidth={sw} />
    <path d="M20 19c1.5-2 3-3 5-3" fill="none" stroke="#FFD8A8" strokeWidth="2.2" />
  </svg>
);
