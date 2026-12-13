// An original layered landscape for the parallax docs and demos, drawn for Goozz UI (MIT, like the rest): a sky with a
// sun, two ranges of mountains, drifting clouds, a hill with a small castle and a front row of grass. Every colour is a
// --gz-* variable, so it follows the palette (Lantern turns it to dusk) and the material. Each piece is an SVG that fills a
// ParallaxLayer; its viewBox is 1600 by 900 and the art spills past it, so a pan or a zoom never shows an edge.
import { seeded, type Cam } from "@/lib/camera";
import { cn } from "@/lib/utils";
import { useMoment } from "@/components/ui/moment-core";
import { ParallaxLayer, ParallaxScene } from "@/components/ui/parallax-scene";

const O = "var(--gz-outline)";
const line = { stroke: O, strokeWidth: 3, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
const VIEW = "0 0 1600 900";

/** Where things stand, in the 1600 by 900 art. Cameras are in stage units: art x / 1.6, art y / 0.9. */
export const VILLAGE = { castle: { x: 1050, y: 540 }, sun: { x: 360, y: 200 } } as const;
/** An art point as the stage point a camera looks at it from. */
export const stageOf = (x: number, y: number) => ({ x: x / 1.6, y: y / 0.9 });

type Art = { className?: string };
const Svg = ({ children, className }: Art & { children: React.ReactNode }) => (
  <svg viewBox={VIEW} preserveAspectRatio="xMidYMid slice" aria-hidden className={className}>
    {children}
  </svg>
);

export function Sky(props: Art) {
  return (
    <Svg {...props}>
      <defs>
        <linearGradient id="gz-art-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: "color-mix(in srgb, var(--gz-info) 38%, var(--gz-page-sky))" }} />
          <stop offset="0.72" style={{ stopColor: "var(--gz-page-sky)" }} />
          <stop offset="1" style={{ stopColor: "color-mix(in srgb, var(--gz-reward) 22%, var(--gz-page-sky))" }} />
        </linearGradient>
      </defs>
      <rect x="-400" y="-225" width="2400" height="1350" style={{ fill: "url(#gz-art-sky)" }} />
      <circle cx={VILLAGE.sun.x} cy={VILLAGE.sun.y} r="92" style={{ fill: "color-mix(in srgb, var(--gz-reward) 28%, transparent)" }} />
      <circle cx={VILLAGE.sun.x} cy={VILLAGE.sun.y} r="58" style={{ fill: "var(--gz-reward)", ...line }} />
    </Svg>
  );
}

export const FAR = "M-400 900 L-400 520 L-210 420 L-20 520 L210 330 L420 500 L640 390 L860 530 L1090 360 L1320 520 L1560 400 L1800 540 L2000 450 L2000 900 Z";
export const NEAR = "M-400 900 L-400 640 L-150 520 L90 640 L330 500 L580 650 L820 540 L1010 660 L1290 520 L1540 650 L1760 560 L2000 650 L2000 900 Z";

export function FarMountains(props: Art) {
  return (
    <Svg {...props}>
      <path d={FAR} style={{ fill: "color-mix(in srgb, var(--gz-info) 52%, var(--gz-page-sky))", ...line, strokeWidth: 2.5 }} />
      {[[210, 330], [1090, 360], [640, 390]].map(([x, y]) => (
        <path key={x} d={`M${x} ${y} L${x - 46} ${y + 64} L${x - 14} ${y + 52} L${x + 8} ${y + 78} L${x + 30} ${y + 54} L${x + 54} ${y + 66} Z`} style={{ fill: "var(--gz-surface-top)", ...line, strokeWidth: 2 }} />
      ))}
    </Svg>
  );
}

export function NearMountains(props: Art) {
  return (
    <Svg {...props}>
      <path d={NEAR} style={{ fill: "color-mix(in srgb, var(--gz-info) 72%, var(--gz-success) 14%)", ...line }} />
      <path d="M-400 900 L-400 780 C-100 740 200 790 520 760 C820 730 1000 790 1300 760 C1600 730 1800 780 2000 760 L2000 900 Z" style={{ fill: "color-mix(in srgb, var(--gz-success) 55%, var(--gz-info))", ...line }} />
    </Svg>
  );
}

const CLOUDS = [
  { x: 120, y: 120, s: 1.1, v: 9 }, { x: 640, y: 210, s: 0.8, v: 6 }, { x: 1180, y: 110, s: 1.3, v: 11 }, { x: 1650, y: 250, s: 0.9, v: 7 },
  { x: -300, y: 260, s: 1, v: 8 },
];

/** Clouds that drift to the right on the kit clock (still under reduced motion) and wrap round past the art. */
export function Clouds(props: Art) {
  const { t } = useMoment({ rest: 0 });
  return (
    <Svg {...props}>
      {CLOUDS.map((c, i) => {
        const x = ((((c.x + c.v * t * 4 + 400) % 2400) + 2400) % 2400) - 400;
        return (
          <g key={i} transform={`translate(${x.toFixed(1)} ${c.y}) scale(${c.s})`} style={{ fill: "var(--gz-surface-top)", ...line, strokeWidth: 3 }}>
            <path d="M-90 40 C-130 40 -130 -10 -80 -10 C-80 -60 -10 -70 10 -30 C40 -60 100 -40 90 0 C140 0 140 40 100 40 Z" />
          </g>
        );
      })}
    </Svg>
  );
}

export const HILL = "M-400 900 L-400 770 C-60 720 300 740 640 700 C860 670 900 580 1050 560 C1200 580 1280 670 1500 700 C1740 730 1900 720 2000 760 L2000 900 Z";

/** The hill with the castle on it. The castle stands at VILLAGE.castle. */
export function CastleHill(props: Art) {
  const { x, y } = VILLAGE.castle;
  const wall = { fill: "var(--gz-surface)", ...line };
  const roof = { fill: "var(--gz-primary)", ...line };
  const win = { fill: "var(--gz-reward)", stroke: O, strokeWidth: 2 };
  return (
    <Svg {...props}>
      <path
        d={HILL}
        style={{ fill: "var(--gz-success)", ...line }}
      />
      <path d="M700 700 C860 670 900 590 1050 575 C1200 590 1280 670 1470 700" style={{ fill: "none", stroke: "var(--gz-success-bright)", strokeWidth: 6, strokeLinecap: "round", opacity: 0.8 }} />
      <g>
        <rect x={x - 100} y={y - 80} width="200" height="95" style={wall} />
        <rect x={x - 40} y={y - 150} width="80" height="90" style={wall} />
        <path d={`M${x - 52} ${y - 150} L${x} ${y - 215} L${x + 52} ${y - 150} Z`} style={roof} />
        {[-1, 1].map((side) => (
          <g key={side}>
            <rect x={x + side * 100 - 24} y={y - 140} width="48" height="150" style={wall} />
            <path d={`M${x + side * 100 - 32} ${y - 140} L${x + side * 100} ${y - 196} L${x + side * 100 + 32} ${y - 140} Z`} style={roof} />
            <rect x={x + side * 100 - 6} y={y - 110} width="12" height="22" rx="6" style={win} />
          </g>
        ))}
        <rect x={x - 8} y={y - 128} width="16" height="26" rx="8" style={win} />
        <path d={`M${x - 24} ${y + 15} L${x - 24} ${y - 22} A24 24 0 0 1 ${x + 24} ${y - 22} L${x + 24} ${y + 15} Z`} style={{ fill: "var(--gz-surface-wall)", ...line }} />
        {Array.from({ length: 8 }, (_, i) => <rect key={i} x={x - 96 + i * 26} y={y - 94} width="14" height="14" style={wall} />)}
        <path d={`M${x} ${y - 215} L${x} ${y - 250}`} style={{ stroke: O, strokeWidth: 3 }} />
        <path d={`M${x} ${y - 250} L${x + 34} ${y - 240} L${x} ${y - 230} Z`} style={{ fill: "var(--gz-danger)", ...line, strokeWidth: 2 }} />
      </g>
      {[[560, 705], [620, 712], [1480, 700], [1560, 708], [1700, 722]].map(([tx, ty], i) => (
        <g key={i}>
          <rect x={tx - 5} y={ty - 26} width="10" height="30" style={{ fill: "var(--gz-outline-soft)", stroke: O, strokeWidth: 2 }} />
          <path d={`M${tx} ${ty - 110} L${tx - 36} ${ty - 22} L${tx + 36} ${ty - 22} Z`} style={{ fill: "var(--gz-success-wall)", ...line }} />
        </g>
      ))}
    </Svg>
  );
}

/** A front row of grass and flowers, for the near layer (blur it a step to put it out of focus). */
export function Grass(props: Art) {
  const rand = seeded(11);
  const blades = Array.from({ length: 70 }, (_, i) => ({ x: -420 + i * 36 + rand() * 20, h: 70 + rand() * 90, lean: (rand() - 0.5) * 40, back: i % 2 === 0 }));
  const flowers = Array.from({ length: 9 }, (_, i) => ({ x: -300 + i * 250 + rand() * 120, h: 110 + rand() * 60, danger: i % 2 === 0 }));
  return (
    <Svg {...props}>
      <rect x="-420" y="880" width="2400" height="260" style={{ fill: "var(--gz-success-wall)" }} />
      {blades.map((b, i) => (
        <path key={i} d={`M${b.x} 920 Q${b.x + b.lean * 0.4} ${920 - b.h * 0.5} ${b.x + b.lean} ${920 - b.h} Q${b.x + b.lean + 12} ${920 - b.h * 0.45} ${b.x + 30} 920 Z`} style={{ fill: b.back ? "var(--gz-success)" : "var(--gz-success-bright)", ...line, strokeWidth: 2.5 }} />
      ))}
      {flowers.map((f, i) => (
        <g key={i}>
          <path d={`M${f.x} 930 L${f.x + 4} ${930 - f.h}`} style={{ stroke: "var(--gz-success-wall)", strokeWidth: 5, strokeLinecap: "round" }} />
          <circle cx={f.x + 4} cy={930 - f.h} r="19" style={{ fill: f.danger ? "var(--gz-danger)" : "var(--gz-reward)", ...line }} />
          <circle cx={f.x + 4} cy={930 - f.h} r="7" style={{ fill: "var(--gz-surface-top)", stroke: O, strokeWidth: 2 }} />
        </g>
      ))}
    </Svg>
  );
}

/** The scene's layers by depth, for the examples that do not care to list them. */
export const DEPTHS = { sky: 0.08, far: 0.3, near: 0.5, clouds: 0.65, hill: 1, grass: 1.8 } as const;

/** The whole village as one scene, for demos that are about something else (a tear between two views of it). */
export function Village({ camera, className }: { camera?: Cam; className?: string }) {
  return (
    <ParallaxScene camera={camera} className={cn("absolute inset-0 !rounded-none", className)}>
      <ParallaxLayer depth={DEPTHS.sky}><Sky /></ParallaxLayer>
      <ParallaxLayer depth={DEPTHS.far}><FarMountains /></ParallaxLayer>
      <ParallaxLayer depth={DEPTHS.near}><NearMountains /></ParallaxLayer>
      <ParallaxLayer depth={DEPTHS.clouds}><Clouds /></ParallaxLayer>
      <ParallaxLayer depth={DEPTHS.hill}><CastleHill /></ParallaxLayer>
      <ParallaxLayer depth={DEPTHS.grass} blur={1}><Grass /></ParallaxLayer>
    </ParallaxScene>
  );
}
