// Small toy-like illustrations for the docs examples, drawn for Goozz UI (MIT, like the rest).
// One light from the top left; every shape has a dark outline, a flat fill, a lighter top and a shadow side.
import type { SVGProps } from "react";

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

/** A small diorama for the HUD block: sky, hills, a field, a cottage and trees. */
export const Scene = (p: P) => (
  <svg viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" role="img" aria-label="A snug village yard with a tiled cottage, trees and a green field" {...p} {...common}>
    <defs>
      <linearGradient id="sky" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#9FD3E6" /><stop offset="1" stopColor="#E6F2E4" /></linearGradient>
      <linearGradient id="field" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#9CC85A" /><stop offset="1" stopColor="#6F9440" /></linearGradient>
    </defs>
    <rect width="1600" height="1000" fill="url(#sky)" />
    <circle cx="1310" cy="170" r="80" fill="#FFE7A8" />
    <g fill="#FFFFFF" opacity=".9">
      <ellipse cx="300" cy="150" rx="120" ry="34" /><ellipse cx="380" cy="128" rx="70" ry="40" />
      <ellipse cx="980" cy="110" rx="90" ry="26" /><ellipse cx="1040" cy="95" rx="55" ry="30" />
    </g>
    <path d="M0 470c180-120 330-140 520-60s330 40 520-50 360-60 560 40v600H0Z" fill="#A9CFA0" />
    <path d="M0 540c200-80 380-90 600-20s420 30 620-30 260-30 380 10v500H0Z" fill="#8DBA6E" />
    <path d="M0 600h1600v400H0Z" fill="url(#field)" />
    {Array.from({ length: 9 }, (_, i) => (
      <path key={i} d={`M${-200 + i * 220} 1000 L${520 + i * 90} 600`} stroke="#5F8A36" strokeWidth="10" opacity=".55" />
    ))}
    <path d="M0 760c300-30 520-20 700 20s300 70 400 240H0Z" fill="#C9A06A" stroke="#8A5B3C" strokeWidth="6" />
    <path d="M60 800c260-20 460-10 620 30" fill="none" stroke="#E2C493" strokeWidth="8" />
    {/* cottage */}
    <g stroke={O} strokeWidth="8">
      <path d="M560 470h420v250H560Z" fill="#E9C77E" />
      <path d="M560 470h420v40H560Z" fill="#D9B46A" strokeWidth="0" />
      <path d="M510 488 770 320l260 168-30 30H540Z" fill="#C65A3A" />
      <path d="M580 470 770 345l190 125" fill="none" stroke="#F2A07B" strokeWidth="10" />
      <path d="M720 720V590h100v130" fill="#8A5B3C" />
      <path d="M610 560h70v60h-70ZM860 560h70v60h-70Z" fill="#9FD3E6" />
      <path d="M645 560v60M895 560v60" strokeWidth="5" />
      <path d="M540 720h460v26H540Z" fill="#A9563F" />
    </g>
    {/* trees */}
    {[[340, 560, 1], [1180, 540, 1.15], [1360, 600, .9]].map(([x, y, s], i) => (
      <g key={i} transform={`translate(${x} ${y}) scale(${s})`} stroke={O} strokeWidth="7">
        <path d="M-14 130V40h28v90Z" fill="#8A5B3C" />
        <circle cx="-45" cy="10" r="55" fill="#6F9440" /><circle cx="45" cy="10" r="55" fill="#6F9440" />
        <circle cx="0" cy="-35" r="62" fill="#8DB84A" />
        <path d="M-35 -55c15-20 35-28 55-28" fill="none" stroke="#C9E58F" strokeWidth="10" />
      </g>
    ))}
    {/* fence */}
    <g stroke={O} strokeWidth="6" fill="#E2C493">
      {Array.from({ length: 7 }, (_, i) => <path key={i} d={`M${1060 + i * 70} 760v-90l18-16 18 16v90Z`} />)}
      <path d="M1050 690h500v18H1050ZM1050 730h500v18H1050Z" />
    </g>
    {/* hay bale and grain basket */}
    <g stroke={O} strokeWidth="7">
      <ellipse cx="300" cy="760" rx="90" ry="30" fill="#B9832A" />
      <path d="M210 760c0-80 40-130 90-130s90 50 90 130" fill="#E2A93A" />
      <path d="M240 700c20-30 45-45 70-45" fill="none" stroke="#FFE7A8" strokeWidth="8" />
    </g>
  </svg>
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

export const Mole = (p: P) => (
  <svg viewBox="0 0 64 64" aria-hidden {...p} {...common}>
    <path d="M12 62V34a20 20 0 0 1 40 0v28Z" fill="#8A6A55" stroke={O} strokeWidth="3.6" />
    <path d="M20 26c3-6 9-9 15-9" fill="none" stroke="#B59682" strokeWidth="3" />
    <ellipse cx="32" cy="42" rx="11" ry="8" fill="#E9C9A8" stroke={O} strokeWidth="3" />
    <ellipse cx="32" cy="37" rx="4" ry="3" fill="#E07F8A" stroke={O} strokeWidth="2.4" />
    <circle cx="24" cy="30" r="2.6" fill={O} /><circle cx="40" cy="30" r="2.6" fill={O} />
    <path d="M29 46c2 2 4 2 6 0" fill="none" stroke={O} strokeWidth="2.4" />
    <path d="M14 52h-6M50 52h6" stroke="#E9C9A8" strokeWidth="6" />
  </svg>
);
