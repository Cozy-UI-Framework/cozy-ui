// A snug village map for the GameMap examples (MIT), 1200 × 800 map units.
// Original art: river, rice paddies, lanes, houses, bamboo and a hill.
import type { SVGProps } from "react";

const O = "var(--gz-outline)";

const house = (x: number, y: number, roof = "#C65A3A", s = 1) => (
  <g key={`${x}-${y}`} transform={`translate(${x} ${y}) scale(${s})`} strokeLinejoin="round">
    <ellipse cx="0" cy="22" rx="30" ry="7" fill="#000" opacity="0.12" />
    <rect x="-22" y="-4" width="44" height="26" rx="2" fill="#F1DDB0" stroke={O} strokeWidth="3" />
    <path d="M-30 -2 0 -26 30 -2Z" fill={roof} stroke={O} strokeWidth="3" />
    <rect x="-6" y="6" width="12" height="16" fill="#8A5B3C" stroke={O} strokeWidth="2.5" />
  </g>
);
const tree = (x: number, y: number, r = 16, c = "#7DAA45") => (
  <g key={`t${x}-${y}`}>
    <ellipse cx={x} cy={y + r * 0.9} rx={r} ry={r * 0.3} fill="#000" opacity="0.12" />
    <circle cx={x} cy={y} r={r} fill={c} stroke={O} strokeWidth="3" />
    <path d={`M${x - r * 0.5} ${y - r * 0.3}a${r * 0.6} ${r * 0.6} 0 0 1 ${r * 0.5} ${-r * 0.4}`} fill="none" stroke="#C9E58F" strokeWidth="3" strokeLinecap="round" />
  </g>
);
const bamboo = (x: number, y: number) => (
  <g key={`b${x}-${y}`} stroke={O} strokeWidth="2.5" strokeLinecap="round">
    <path d={`M${x} ${y}v-46M${x + 9} ${y + 4}v-40M${x - 9} ${y + 2}v-36`} />
    <path d={`M${x} ${y - 46}c8-4 14-2 18 2M${x} ${y - 30}c-8-4-14-2-18 2M${x + 9} ${y - 22}c7-4 12-1 15 2`} fill="none" stroke="#5E9E3E" strokeWidth="4" />
  </g>
);

export const VillageMapArt = (p: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 1200 800" preserveAspectRatio="none" aria-hidden {...p}>
    <defs>
      <pattern id="vm-paddy" width="64" height="44" patternUnits="userSpaceOnUse">
        <rect width="64" height="44" fill="#B5D86A" />
        <path d="M0 0h64M0 0v44" stroke="#8CB24C" strokeWidth="4" />
        <path d="M10 14v6M22 26v6M36 12v6M48 28v6M14 34v4M54 10v6" stroke="#6E9A3A" strokeWidth="2.5" strokeLinecap="round" />
      </pattern>
      <pattern id="vm-grass" width="80" height="80" patternUnits="userSpaceOnUse">
        <rect width="80" height="80" fill="#A9CF73" />
        <path d="M12 20l3-6 3 6M52 58l3-6 3 6M60 18l2-5 2 5M24 64l2-5 2 5" fill="none" stroke="#8DB85B" strokeWidth="2" strokeLinecap="round" />
      </pattern>
    </defs>
    <rect width="1200" height="800" fill="url(#vm-grass)" />
    {/* hill in the north-east */}
    <path d="M820 0h380v300c-60 30-150 10-210-30-70-50-150-120-170-270Z" fill="#9CC46A" stroke={O} strokeWidth="4" />
    <path d="M900 0c20 120 90 190 190 230" fill="none" stroke="#B9DB86" strokeWidth="10" strokeLinecap="round" />
    {/* river */}
    <path d="M-20 520C120 470 230 560 360 600S600 640 700 560 900 420 1000 470 1160 620 1220 600" fill="none" stroke={O} strokeWidth="78" strokeLinecap="round" />
    <path d="M-20 520C120 470 230 560 360 600S600 640 700 560 900 420 1000 470 1160 620 1220 600" fill="none" stroke="#8CC6DC" strokeWidth="70" strokeLinecap="round" />
    <path d="M60 510c60-10 110 10 150 30M480 630c60 4 120-4 160-30M900 450c40-8 80 4 110 24" fill="none" stroke="#D8EEF7" strokeWidth="5" strokeLinecap="round" />
    {/* rice paddies south of the river */}
    <rect x="70" y="620" width="420" height="150" rx="14" fill="url(#vm-paddy)" stroke={O} strokeWidth="4" />
    <rect x="760" y="600" width="380" height="170" rx="14" fill="url(#vm-paddy)" stroke={O} strokeWidth="4" />
    {/* lanes */}
    <path d="M600 800V420C600 360 560 330 500 320L120 300M600 420c80-30 160-40 260-120 40-32 80-80 100-150" fill="none" stroke={O} strokeWidth="30" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M600 800V420C600 360 560 330 500 320L120 300M600 420c80-30 160-40 260-120 40-32 80-80 100-150" fill="none" stroke="#E7CF98" strokeWidth="22" strokeLinecap="round" strokeLinejoin="round" />
    {/* bridge */}
    <g transform="translate(600 600)">
      <rect x="-26" y="-54" width="52" height="108" rx="6" fill="#B07A4E" stroke={O} strokeWidth="4" />
      <path d="M-26-34h52M-26-14h52M-26 6h52M-26 26h52" stroke="#8A5B3C" strokeWidth="3" />
    </g>
    {/* pond */}
    <ellipse cx="300" cy="170" rx="90" ry="54" fill="#8CC6DC" stroke={O} strokeWidth="4" />
    <path d="M250 150c20-10 50-12 70-4" stroke="#D8EEF7" strokeWidth="5" fill="none" strokeLinecap="round" />
    <circle cx="340" cy="190" r="9" fill="#7DAA45" stroke={O} strokeWidth="2.5" />
    <circle cx="270" cy="185" r="7" fill="#F2A6B8" stroke={O} strokeWidth="2" />
    {/* village houses */}
    {[house(470, 260), house(540, 220, "#D88A3A"), house(400, 230, "#A9573A"), house(680, 300, "#C65A3A", 1.1), house(450, 380, "#B9694A"), house(730, 390, "#D88A3A", 0.9)]}
    {/* market stalls */}
    <g transform="translate(700 470)">
      {[0, 46, 92].map((dx) => (
        <g key={dx} transform={`translate(${dx} 0)`}>
          <rect x="-18" y="-8" width="36" height="22" fill="#F1DDB0" stroke={O} strokeWidth="2.5" />
          <path d="M-22-8h44l-6-14h-32Z" fill={dx === 46 ? "#4F97C7" : "#E07F5C"} stroke={O} strokeWidth="2.5" strokeLinejoin="round" />
        </g>
      ))}
    </g>
    {/* banyan by the lane */}
    {tree(560, 360, 30, "#6F9440")}
    {[tree(150, 380), tree(200, 420, 13), tree(860, 220), tree(1040, 380, 18), tree(1110, 330, 14), tree(80, 120, 20), tree(140, 80, 15), tree(980, 700, 14), tree(40, 640, 15)]}
    {/* bamboo grove (west) */}
    {[bamboo(70, 240), bamboo(110, 210), bamboo(60, 180), bamboo(140, 250), bamboo(190, 230)]}
    {/* hill temple */}
    <g transform="translate(1060 120)" strokeLinejoin="round">
      <ellipse cy="40" rx="56" ry="10" fill="#000" opacity="0.12" />
      <rect x="-40" y="0" width="80" height="40" fill="#F4E3BC" stroke={O} strokeWidth="3" />
      <path d="M-54 4-36-22h72L54 4Z" fill="#C65A3A" stroke={O} strokeWidth="3" />
      <path d="M-44-22-30-44h60L44-22Z" fill="#D86B48" stroke={O} strokeWidth="3" />
      <rect x="-9" y="14" width="18" height="26" fill="#8A5B3C" stroke={O} strokeWidth="2.5" />
    </g>
  </svg>
);
