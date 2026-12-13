// Game item and character art for the docs examples (MIT). Same style as ./index.tsx:
// dark outline, flat fill, lighter top, darker shadow side, light from the top left.
import type { SVGProps } from "react";

type P = SVGProps<SVGSVGElement>;
const O = "var(--gz-outline)";
const sw = 3.2;
const common = { strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

export const StrawHat = (p: P) => (
  <svg viewBox="0 0 48 48" aria-hidden {...p} {...common}>
    <path d="M4 33 24 9l20 24c-6 5-34 5-40 0Z" fill="#E9C56A" stroke={O} strokeWidth={sw} />
    <path d="M24 9 31 33c-4 1.5-10 1.5-14 0Z" fill="#D4A84C" />
    <path d="M10 28 22 14" fill="none" stroke="#FFF0C2" strokeWidth="2.4" />
    <path d="M4 33c6 5 34 5 40 0" fill="none" stroke={O} strokeWidth={sw} />
    <path d="M14 37c2 4 6 6 10 6" fill="none" stroke="#C65A3A" strokeWidth="2.4" />
  </svg>
);

export const WateringCan = (p: P) => (
  <svg viewBox="0 0 48 48" aria-hidden {...p} {...common}>
    <path d="M30 22 44 12l1 5-12 10" fill="#7FB0C9" stroke={O} strokeWidth={sw} />
    <path d="M9 18h22v20a4 4 0 0 1-4 4H13a4 4 0 0 1-4-4Z" fill="#8FC1DA" stroke={O} strokeWidth={sw} />
    <path d="M23 18h8v20a4 4 0 0 1-4 4h-4Z" fill="#6E9FB8" />
    <path d="M9 18h22v20a4 4 0 0 1-4 4H13a4 4 0 0 1-4-4Z" fill="none" stroke={O} strokeWidth={sw} />
    <path d="M13 23v12" stroke="#D8EEF7" strokeWidth="2.4" />
    <path d="M13 18c0-8 14-8 14 0" fill="none" stroke={O} strokeWidth={sw} />
  </svg>
);

export const Lantern = (p: P) => (
  <svg viewBox="0 0 48 48" aria-hidden {...p} {...common}>
    <path d="M24 3v6" stroke={O} strokeWidth={sw} />
    <rect x="17" y="8" width="14" height="5" rx="2" fill="#E2A93A" stroke={O} strokeWidth={sw} />
    <path d="M24 13c11 0 15 6 15 13s-4 13-15 13S9 33 9 26s4-13 15-13Z" fill="#E0573B" stroke={O} strokeWidth={sw} />
    <path d="M24 13c5 0 7 6 7 13s-2 13-7 13" fill="none" stroke="#B43C26" strokeWidth="2.4" />
    <path d="M14 21c2-3 5-4 8-4" fill="none" stroke="#FFC8B4" strokeWidth="2.4" />
    <rect x="17" y="38" width="14" height="5" rx="2" fill="#E2A93A" stroke={O} strokeWidth={sw} />
    <path d="M24 43v3" stroke="#E2A93A" strokeWidth="2.4" />
  </svg>
);

export const Teapot = (p: P) => (
  <svg viewBox="0 0 48 48" aria-hidden {...p} {...common}>
    <path d="M36 24c6-2 9 2 6 6l-4 2" fill="none" stroke={O} strokeWidth={sw} />
    <path d="M12 24 4 18l2 8 6 4" fill="#5C9A8B" stroke={O} strokeWidth={sw} />
    <path d="M10 24c0-7 6-10 14-10s14 3 14 10v4c0 8-6 12-14 12S10 36 10 28Z" fill="#6FB3A2" stroke={O} strokeWidth={sw} />
    <path d="M28 15c5 2 8 6 8 13 0 6-4 10-10 11" fill="none" stroke="#4E8F80" strokeWidth="2.4" />
    <path d="M15 22c1-3 4-5 8-5" fill="none" stroke="#D6F0E8" strokeWidth="2.4" />
    <path d="M18 14c1-4 11-4 12 0" fill="#E2A93A" stroke={O} strokeWidth={sw} />
    <circle cx="24" cy="9" r="2.6" fill="#E2A93A" stroke={O} strokeWidth="2.4" />
  </svg>
);

export const Gem = (p: P) => (
  <svg viewBox="0 0 48 48" aria-hidden {...p} {...common}>
    <path d="M12 8h24l9 12-21 22L3 20Z" fill="#A77BE0" stroke={O} strokeWidth={sw} />
    <path d="M3 20h42L24 42Z" fill="#8456C4" />
    <path d="M3 20h42M17 8l-4 12 11 22 11-22-4-12" fill="none" stroke={O} strokeWidth="2.4" />
    <path d="M15 12h8" stroke="#E9DBFF" strokeWidth="2.4" />
    <path d="M12 8h24l9 12-21 22L3 20Z" fill="none" stroke={O} strokeWidth={sw} />
  </svg>
);

export const Hoe = (p: P) => (
  <svg viewBox="0 0 48 48" aria-hidden {...p} {...common}>
    <path d="M10 42 36 10" stroke={O} strokeWidth="7" />
    <path d="M10 42 36 10" stroke="#B98552" strokeWidth="3.4" />
    <path d="M30 6h12l2 7-10 3Z" fill="#AEB7BC" stroke={O} strokeWidth={sw} />
    <path d="M32 9h7" stroke="#E7EEF1" strokeWidth="2.2" />
  </svg>
);

/** A round, friendly animal face for portraits. */
function Face({ base, shade, inner, children, ear: _ear, ...p }: P & { base: string; shade: string; ear?: string; inner: string }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden {...p} {...common}>
      {children}
      <ellipse cx="32" cy="36" rx="22" ry="20" fill={base} stroke={O} strokeWidth={sw} />
      <path d="M44 22c6 4 9 9 9 15" fill="none" stroke={shade} strokeWidth="4" />
      <path d="M18 26c3-4 8-6 13-6" fill="none" stroke="#fff" strokeOpacity=".6" strokeWidth="3" />
      <circle cx="24" cy="36" r="3.2" fill={O} /><circle cx="40" cy="36" r="3.2" fill={O} />
      <circle cx="25" cy="35" r="1" fill="#fff" /><circle cx="41" cy="35" r="1" fill="#fff" />
      <ellipse cx="18" cy="43" rx="4" ry="2.6" fill={inner} opacity=".7" /><ellipse cx="46" cy="43" rx="4" ry="2.6" fill={inner} opacity=".7" />
      <path d="M29 44c2 2 4 2 6 0" fill="none" stroke={O} strokeWidth="2.4" />
    </svg>
  );
}

export const CatFace = (p: P) => (
  <Face base="#F2B66B" shade="#D8964A" ear="#F2B66B" inner="#F49A9A" {...p}>
    <path d="M14 26 12 8l14 9Z" fill="#F2B66B" stroke={O} strokeWidth={sw} />
    <path d="M50 26 52 8l-14 9Z" fill="#F2B66B" stroke={O} strokeWidth={sw} />
    <path d="M16 20 15 13l6 4Z" fill="#F49A9A" />
    <path d="M48 20 49 13l-6 4Z" fill="#F49A9A" />
  </Face>
);

export const BuffaloFace = (p: P) => (
  <Face base="#8C8F96" shade="#6E7178" ear="#8C8F96" inner="#E7A3A3" {...p}>
    <path d="M14 22C6 20 3 12 6 6c3 5 8 7 12 8" fill="#EDE3CF" stroke={O} strokeWidth={sw} />
    <path d="M50 22c8-2 11-10 8-16-3 5-8 7-12 8" fill="#EDE3CF" stroke={O} strokeWidth={sw} />
  </Face>
);

export const RabbitFace = (p: P) => (
  <Face base="#F4ECE0" shade="#DCCFBC" ear="#F4ECE0" inner="#F49A9A" {...p}>
    <path d="M22 22c-4-10-4-18 0-20 4 2 6 10 4 20" fill="#F4ECE0" stroke={O} strokeWidth={sw} />
    <path d="M42 22c4-10 4-18 0-20-4 2-6 10-4 20" fill="#F4ECE0" stroke={O} strokeWidth={sw} />
    <path d="M23 18c-1-5-1-10 0-12" fill="none" stroke="#F49A9A" strokeWidth="2.4" />
    <path d="M41 18c1-5 1-10 0-12" fill="none" stroke="#F49A9A" strokeWidth="2.4" />
  </Face>
);

export const DuckFace = (p: P) => (
  <svg viewBox="0 0 64 64" aria-hidden {...p} {...common}>
    <ellipse cx="32" cy="34" rx="21" ry="20" fill="#FFE07A" stroke={O} strokeWidth={sw} />
    <path d="M44 20c6 4 9 9 9 15" fill="none" stroke="#E8C24E" strokeWidth="4" />
    <path d="M18 24c3-4 8-6 13-6" fill="none" stroke="#fff" strokeOpacity=".6" strokeWidth="3" />
    <circle cx="24" cy="32" r="3.2" fill={O} /><circle cx="40" cy="32" r="3.2" fill={O} />
    <path d="M22 42c4-4 16-4 20 0-4 5-16 5-20 0Z" fill="#F2913A" stroke={O} strokeWidth={sw} />
    <path d="M30 14c-2-5 2-9 6-8" fill="none" stroke={O} strokeWidth="2.6" />
  </svg>
);
