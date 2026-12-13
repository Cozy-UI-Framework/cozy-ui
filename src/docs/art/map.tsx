// The village map of the GameMap examples, 1200 × 800 map units, built in code: the terrain (grass, the temple hill,
// the river, the lanes, the pond and two rice paddies) is SVG drawn here in the look of the docs' material, and every
// object on it (houses, the tea house, the temple, the market, trees, bamboo, the bridge, the dock, lotus) is a painted
// piece from public/art/<material>/map, placed in map units. The places of map-data.tsx stand on these objects.
import { useId } from "react";
import { useMaterial } from "@/docs/site/palette";
import { art, artMaterial, type ArtMaterial } from "./plate";

export const MAP_SIZE = { w: 1200, h: 800 } as const;

/** The river's centre line and width; the bridge carries the south lane over it at x 600. */
export const RIVER = { d: "M-20 515 C200 545 420 600 600 588 C760 576 860 522 1000 470 C1080 442 1140 428 1220 420", width: 84 };
const ROADS = [
  "M600 820 L600 410",
  "M600 410 C560 382 450 352 300 338 C190 328 100 318 30 300",
  "M600 410 C720 398 830 360 930 300 C1000 255 1030 200 1052 160",
  "M548 372 C528 330 505 305 478 292",
];
const HILL = "M870 -20 L1220 -20 L1220 300 C1120 312 1010 282 950 212 C905 160 880 80 870 -20 Z";
const POND = { cx: 300, cy: 172, rx: 96, ry: 56 };
const PADDIES = [
  { x: 80, y: 652, w: 440, h: 128 },
  { x: 790, y: 616, w: 370, h: 150 },
];

type MapObject = { art: string; x: number; y: number; w: number };
/** Objects by where they stand: x, y is the middle of the base, w the width in map units. */
export const MAP_OBJECTS: MapObject[] = [
  ...[[70, 196], [128, 232], [182, 180], [96, 262], [206, 252], [150, 286]].map(([x, y]) => ({ art: "bamboo", x, y, w: 62 })),
  { art: "lotus", x: 262, y: 178, w: 52 },
  { art: "lotus", x: 338, y: 190, w: 44 },
  { art: "temple", x: 1060, y: 132, w: 120 },
  { art: "house", x: 700, y: 212, w: 62 },
  { art: "house2", x: 566, y: 246, w: 64 },
  { art: "house", x: 398, y: 238, w: 70 },
  { art: "home", x: 476, y: 282, w: 96 },
  { art: "teahouse", x: 682, y: 312, w: 92 },
  ...[[828, 206], [886, 196], [858, 248], [918, 242]].map(([x, y]) => ({ art: "mango", x, y, w: 54 })),
  { art: "tree", x: 1150, y: 334, w: 52 },
  { art: "tree", x: 972, y: 352, w: 50 },
  { art: "banyan", x: 548, y: 368, w: 112 },
  { art: "house", x: 784, y: 362, w: 62 },
  { art: "house2", x: 420, y: 432, w: 62 },
  { art: "tree", x: 214, y: 432, w: 50 },
  { art: "tree", x: 282, y: 470, w: 44 },
  { art: "dock", x: 1040, y: 452, w: 96 },
  { art: "stalls", x: 746, y: 486, w: 150 },
  { art: "bridge", x: 600, y: 588, w: 64 },
  { art: "tree", x: 1124, y: 584, w: 48 },
  { art: "tree", x: 690, y: 712, w: 50 },
  { art: "tree", x: 40, y: 612, w: 46 },
].sort((a, b) => a.y - b.y);
/** Width over height of each piece, to stand it on its base. */
const RATIO: Record<string, number> = { house: 0.97, house2: 0.96, home: 1.18, teahouse: 0.96, temple: 0.77, stalls: 2.57, banyan: 1.21, tree: 0.99, mango: 1.05, bamboo: 0.91, bridge: 0.44, dock: 1.41, lotus: 1.12 };
const box = (o: MapObject) => {
  const h = o.w / (RATIO[o.art] ?? 1);
  // The bridge lies flat across the river, so it is centred on its point; everything else stands on it.
  return o.art === "bridge" ? { x: o.x - o.w / 2, y: o.y - h / 2, w: o.w, h } : { x: o.x - o.w / 2, y: o.y - h, w: o.w, h };
};

type Look = { grass: string; grass2: string; hill: string; hillEdge: string; water: string; waterEdge: string; road: string; roadEdge: string; paddy: string; paddyRow: string; line: string };
const LOOK: Record<ArtMaterial, Look> = {
  paper: { grass: "#C6D58E", grass2: "#AFC474", hill: "#9DB866", hillEdge: "#4A3426", water: "#93C6DC", waterEdge: "#4A3426", road: "#EBD3A0", roadEdge: "#4A3426", paddy: "#D3E07E", paddyRow: "#9DB35A", line: "#4A3426" },
  plastic: { grass: "#8ED35A", grass2: "#76BE45", hill: "#5FB040", hillEdge: "#3F8A2C", water: "#4DB4F0", waterEdge: "#2B86C4", road: "#F3CF8E", roadEdge: "#C99A55", paddy: "#C6E64E", paddyRow: "#94BC2E", line: "#2E5E22" },
  glass: { grass: "#CDEBB2", grass2: "#B9E09A", hill: "#A9D98C", hillEdge: "#FFFFFF", water: "#A9DDF7", waterEdge: "#FFFFFF", road: "#F6E4C4", roadEdge: "#FFFFFF", paddy: "#DDF0A4", paddyRow: "#B5D776", line: "#FFFFFF" },
};

/** The terrain alone, as SVG in map units, in a material's look. Pure: it also renders to markup for a WebGL face. */
export function VillageTerrain({ material, uid = "gz-map" }: { material: ArtMaterial; uid?: string }) {
  const k = LOOK[material];
  const glass = material === "glass";
  const plastic = material === "plastic";
  const id = (s: string) => `${uid}-${s}`;
  const edge = glass ? 3 : 4;
  return (
    <g>
      <defs>
        <filter id={id("wobble")} x="-2%" y="-2%" width="104%" height="104%">
          <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="7" />
          <feDisplacementMap in="SourceGraphic" scale={material === "paper" ? 5 : 0} />
        </filter>
        <filter id={id("raise")} x="-5%" y="-5%" width="110%" height="115%">
          <feDropShadow dx="0" dy={plastic ? 6 : glass ? 3 : 0} stdDeviation={plastic ? 1.5 : 4} floodColor={plastic ? "#2E5E22" : "#5A7A8A"} floodOpacity={plastic ? 0.45 : glass ? 0.25 : 0} />
        </filter>
        <filter id={id("grain")}>
          <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" seed="3" />
          <feColorMatrix values="0 0 0 0 0.29  0 0 0 0 0.2  0 0 0 0 0.15  0 0 0 0.55 -0.18" />
        </filter>
        <pattern id={id("rows")} width="28" height="18" patternUnits="userSpaceOnUse">
          <rect width="28" height="18" fill={k.paddy} />
          <path d="M4 13v-6M11 13v-7M18 13v-6M25 13v-7" stroke={k.paddyRow} strokeWidth="3" strokeLinecap="round" />
        </pattern>
        <pattern id={id("tufts")} width="90" height="70" patternUnits="userSpaceOnUse">
          <path d="M18 30l4-9 3 9M62 58l3-8 4 8M48 14l3-7 3 7" fill="none" stroke={k.grass2} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </pattern>
      </defs>
      <rect x="-20" y="-20" width="1240" height="840" fill={k.grass} />
      <rect x="-20" y="-20" width="1240" height="840" fill={`url(#${id("tufts")})`} />
      <g filter={`url(#${id("wobble")})`}>
        <path d={HILL} fill={k.hill} stroke={k.hillEdge} strokeWidth={edge} filter={`url(#${id("raise")})`} />
        <path d="M930 -10 C 950 90 990 160 1060 205 C1110 235 1170 245 1220 240" fill="none" stroke={glass ? "#FFFFFF" : k.grass} strokeWidth="6" strokeLinecap="round" opacity="0.7" />
        {PADDIES.map((p, i) => (
          <g key={i} filter={`url(#${id("raise")})`}>
            <rect x={p.x} y={p.y} width={p.w} height={p.h} rx="18" fill={`url(#${id("rows")})`} stroke={k.line} strokeWidth={edge} opacity={glass ? 0.9 : 1} />
            {Array.from({ length: Math.floor(p.w / 110) }, (_, j) => <path key={j} d={`M${p.x + (j + 1) * (p.w / (Math.floor(p.w / 110) + 1))} ${p.y + 4}v${p.h - 8}`} stroke={k.line} strokeWidth="2.5" opacity="0.45" />)}
            <path d={`M${p.x + 4} ${p.y + p.h / 2}h${p.w - 8}`} stroke={k.line} strokeWidth="2.5" opacity="0.45" />
          </g>
        ))}
        <path d={RIVER.d} fill="none" stroke={k.waterEdge} strokeWidth={RIVER.width + edge * 2} strokeLinecap="round" />
        <path d={RIVER.d} fill="none" stroke={k.water} strokeWidth={RIVER.width} strokeLinecap="round" opacity={glass ? 0.92 : 1} />
        <path d={RIVER.d} fill="none" stroke="#FFFFFF" strokeWidth="5" strokeDasharray="60 140" strokeLinecap="round" opacity="0.65" transform="translate(0 -14)" />
        <ellipse {...POND} fill={k.waterEdge} />
        <ellipse cx={POND.cx} cy={POND.cy} rx={POND.rx - edge} ry={POND.ry - edge} fill={k.water} />
        <path d={`M${POND.cx - 55} ${POND.cy - 22} q30 -16 70 -6`} fill="none" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" opacity="0.7" />
        {ROADS.map((d, i) => <path key={`e${i}`} d={d} fill="none" stroke={k.roadEdge} strokeWidth={i === 3 ? 20 + edge * 2 : 26 + edge * 2} strokeLinecap="round" strokeLinejoin="round" />)}
        {ROADS.map((d, i) => <path key={`r${i}`} d={d} fill="none" stroke={k.road} strokeWidth={i === 3 ? 20 : 26} strokeLinecap="round" strokeLinejoin="round" />)}
      </g>
      {material === "paper" && <rect x="-20" y="-20" width="1240" height="840" filter={`url(#${id("grain")})`} opacity="0.5" style={{ mixBlendMode: "multiply" }} />}
    </g>
  );
}

/** The whole map for a GameMap background: terrain plus the painted objects, stretched to the map box like map units. */
export const VillageMapArt = ({ className }: { className?: string }) => {
  const material = artMaterial(useMaterial());
  const uid = `gz-map${useId().replace(/[^a-zA-Z0-9-]/g, "")}`;
  return (
    <svg viewBox="0 0 1200 800" preserveAspectRatio="none" aria-hidden className={className ?? "block h-full w-full"}>
      <VillageTerrain material={material} uid={uid} />
      {MAP_OBJECTS.map((o, i) => {
        const b = box(o);
        return <image key={i} href={art(`map/${o.art}`, material)} x={b.x} y={b.y} width={b.w} height={b.h} preserveAspectRatio="xMidYMax meet" className="gz-art-plate" />;
      })}
    </svg>
  );
};

const loadImage = (src: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });

/**
 * The same map as one image URL, for a WebGL face (which draws an image, not a DOM): the terrain markup and every
 * object painted onto a canvas `scale` px per map unit. `markup` turns the terrain element into SVG text (the kit's iconMarkup).
 */
export async function villageMapImage(material: string, markup: (node: React.ReactElement) => Promise<string>, scale = 2): Promise<string> {
  const m = artMaterial(material);
  const terrain = await markup(
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800" width={1200 * scale} height={800 * scale} preserveAspectRatio="none">
      <VillageTerrain material={m} uid="gz-map-face" />
    </svg>,
  );
  const canvas = document.createElement("canvas");
  canvas.width = 1200 * scale;
  canvas.height = 800 * scale;
  const ctx = canvas.getContext("2d")!;
  ctx.drawImage(await loadImage(`data:image/svg+xml,${encodeURIComponent(terrain)}`), 0, 0, canvas.width, canvas.height);
  const pieces = await Promise.all(MAP_OBJECTS.map((o) => loadImage(art(`map/${o.art}`, m))));
  MAP_OBJECTS.forEach((o, i) => {
    const b = box(o);
    const img = pieces[i];
    // Fit the piece in its box, standing on the box's bottom edge (as preserveAspectRatio xMidYMax meet does).
    const s = Math.min(b.w / img.width, b.h / img.height);
    const w = img.width * s;
    const h = img.height * s;
    ctx.drawImage(img, (b.x + (b.w - w) / 2) * scale, (b.y + b.h - h) * scale, w * scale, h * scale);
  });
  return canvas.toDataURL("image/webp", 0.9);
}
