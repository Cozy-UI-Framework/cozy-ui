import "../../../public/r/goozz.css";
import React from "react";
import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { AbsoluteFill, Audio, Sequence, continueRender, delayRender, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { cursorAt, sinceClick, type Way } from "../kit";
import { DrawScope, type Phase } from "./draw";

/* Goozz UI · Paper: 960x540 (rendered at 2x: 1920x1080), 30 fps, 38 s. Every piece is the real kit CSS in data-material="paper",
   drawn by the kit's own painter and played back frame by frame (draw.tsx), so the render is the same every time. */

export const P = { intro: 0, draw: 150, material: 450, palettes: 630, press: 840, end: 1020 };
export const PAPER_TOTAL = 1200;
const INK = "#5b3a2c";

function useFonts() {
  const [handle] = useState(() => delayRender("fonts"));
  const [ok, setOk] = useState(false);
  useEffect(() => {
    const faces = [
      new FontFace("Goozz Paper", `url(${staticFile("GoozzPaper-Regular.woff2")})`, { weight: "400" }),
      new FontFace("Goozz Paper", `url(${staticFile("GoozzPaper-ExtraBold.woff2")})`, { weight: "800" }),
    ];
    Promise.all(faces.map((f) => f.load())).then((loaded) => { loaded.forEach((f) => document.fonts.add(f)); setOk(true); continueRender(handle); });
  }, [handle]);
  return ok;
}

/** The sheet of paper everything sits on: warm, with a soft grain and a vignette. */
function Sheet({ children, palette = "village" }: { children: ReactNode; palette?: string }) {
  return (
    <AbsoluteFill data-palette={palette} style={{ background: "var(--gz-page)", fontFamily: "\"Goozz Paper\", sans-serif", color: "var(--gz-text)" }}>
      <AbsoluteFill style={{ opacity: 0.5, mixBlendMode: "multiply", backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='240' height='240'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3' seed='4'/%3E%3CfeColorMatrix values='0 0 0 0 .55  0 0 0 0 .42  0 0 0 0 .32  0 0 0 .22 0'/%3E%3C/filter%3E%3Crect width='240' height='240' filter='url(%23n)'/%3E%3C/svg%3E\")" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, transparent 55%, rgb(120 80 50 / .16))" }} />
      {children}
    </AbsoluteFill>
  );
}

function SceneFade({ len, children }: { len: number; children: ReactNode }) {
  const f = useCurrentFrame();
  const o = interpolate(f, [0, 8, len - 8, len], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return <AbsoluteFill style={{ opacity: o }}>{children}</AbsoluteFill>;
}

/** A hand-written caption: the words come in one by one, a little rotated, like pencil on paper. */
function Caption({ title, sub, x = 56, y = 70, w = 380 }: { title: string; sub: ReactNode; x?: number; y?: number; w?: number }) {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const words = title.split(" ");
  const subIn = spring({ frame: f - 8 - words.length * 3, fps, config: { damping: 16 } });
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w }}>
      <div style={{ fontSize: 40, fontWeight: 800, lineHeight: 1.05, letterSpacing: "-0.02em", display: "flex", flexWrap: "wrap", columnGap: 11 }}>
        {words.map((wd, i) => {
          const t = spring({ frame: f - 4 - i * 3, fps, config: { damping: 13 } });
          return <span key={i} style={{ opacity: t, translate: `0 ${(1 - t) * 14}px`, rotate: `${(1 - t) * -6}deg`, display: "inline-block" }}>{wd}</span>;
        })}
      </div>
      <Scribble f={f - 10 - words.length * 3} width={Math.min(w, words.join(" ").length * 19)} />
      <div style={{ marginTop: 12, fontSize: 17, lineHeight: 1.4, color: "var(--gz-text-muted)", opacity: subIn, translate: `0 ${(1 - subIn) * 10}px` }}>{sub}</div>
    </div>
  );
}

/** A pencil underline that draws itself. */
function Scribble({ f, width, color = "var(--gz-primary)" }: { f: number; width: number; color?: string }) {
  const t = interpolate(f, [0, 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const d = `M2 7 C ${width * 0.3} 2, ${width * 0.6} 11, ${width - 2} 4 M${width * 0.12} 10 C ${width * 0.4} 6, ${width * 0.7} 12, ${width * 0.9} 8`;
  return (
    <svg width={width} height={14} style={{ display: "block", marginTop: 4, overflow: "visible" }}>
      <path d={d} fill="none" stroke={color} strokeWidth={3} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - t} opacity={0.75} />
    </svg>
  );
}

const Coin = ({ size = 20 }: { size?: number }) => (
  <svg viewBox="0 0 48 48" width={size} height={size} style={{ flex: "none" }}>
    <ellipse cx="24" cy="29" rx="17" ry="13" fill="#B9832A" stroke="#3B2618" strokeWidth="3" />
    <ellipse cx="24" cy="23" rx="17" ry="13" fill="#E9B44A" stroke="#3B2618" strokeWidth="3" />
    <ellipse cx="24" cy="23" rx="10.5" ry="7.5" fill="none" stroke="#B9832A" strokeWidth="2.4" />
  </svg>
);
const Sprout = ({ size = 22 }: { size?: number }) => (
  <svg viewBox="0 0 48 48" width={size} height={size} style={{ flex: "none" }}>
    <path d="M24 42 V24" stroke="#3B2618" strokeWidth="3.5" strokeLinecap="round" />
    <path d="M24 26 C 12 26 8 16 9 10 C 18 10 24 16 24 26Z" fill="#7BB35A" stroke="#3B2618" strokeWidth="3" strokeLinejoin="round" />
    <path d="M24 22 C 32 22 38 14 38 8 C 30 8 24 13 24 22Z" fill="#9BCB6E" stroke="#3B2618" strokeWidth="3" strokeLinejoin="round" />
  </svg>
);

// ---------- cursor (960x540 space) ----------
const WAYS: Way[] = [
  { f: P.material, x: 880, y: 520 },
  { f: P.material + 36, x: 202, y: 266 }, { f: P.material + 44, x: 202, y: 266, click: true },
  { f: P.material + 86, x: 296, y: 266 }, { f: P.material + 94, x: 296, y: 266, click: true },
  // palettes: chips at y 254 + 44i
  { f: P.palettes + 22, x: 150, y: 298 }, { f: P.palettes + 30, x: 150, y: 298, click: true },
  { f: P.palettes + 62, x: 150, y: 342 }, { f: P.palettes + 70, x: 150, y: 342, click: true },
  { f: P.palettes + 102, x: 150, y: 386 }, { f: P.palettes + 110, x: 150, y: 386, click: true },
  { f: P.palettes + 142, x: 150, y: 430 }, { f: P.palettes + 150, x: 150, y: 430, click: true },
  // press: buttons at y 300
  { f: P.press + 22, x: 128, y: 300 }, { f: P.press + 30, x: 128, y: 300, click: true },
  { f: P.press + 66, x: 252, y: 300 }, { f: P.press + 74, x: 252, y: 300, click: true },
  { f: P.press + 110, x: 358, y: 300 }, { f: P.press + 118, x: 358, y: 300, click: true },
  { f: P.press + 170, x: 560, y: 470 },
  { f: P.end + 96, x: 560, y: 420 }, { f: P.end + 110, x: 480, y: 374 }, { f: P.end + 118, x: 480, y: 374, click: true },
  { f: P.end + 150, x: 640, y: 470 },
];
const CURSOR_ON: [number, number][] = [[P.material, P.end + 180]];
function Cursor() {
  const f = useCurrentFrame();
  if (!CURSOR_ON.some(([a, b]) => f >= a && f < b)) return null;
  const p = cursorAt(WAYS, f), since = sinceClick(WAYS, f);
  const press = since < 8 ? interpolate(since, [0, 3, 8], [1, 0.82, 1]) : 1;
  const ripple = since < 16 ? since / 16 : 1;
  return (
    <div style={{ position: "absolute", left: p.x, top: p.y, pointerEvents: "none", zIndex: 100 }}>
      {ripple < 1 && <div style={{ position: "absolute", left: -20 * ripple - 3, top: -20 * ripple - 3, width: 40 * ripple + 6, height: 40 * ripple + 6, borderRadius: "50%", border: `2.5px solid ${INK}`, opacity: (1 - ripple) * 0.7 }} />}
      <svg width="23" height="27" viewBox="0 0 23 27" style={{ scale: press, transformOrigin: "0 0", filter: "drop-shadow(0 2px 3px rgb(60 30 20 / 0.35))" }}>
        <path d="M2 1.5 2 21.5 7.3 16.6 10.6 24.6 14.4 23 11.1 15.2 18.2 15.2Z" fill="#fffaf0" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
      </svg>
    </div>
  );
}
const pressed = (f: number, at: number) => f >= at && f < at + 7;

// ---------- the rice field card ----------
function RiceCard({ x, y, press }: { x: number; y: number; press?: boolean }) {
  return (
    <div className="gz-card" style={{ position: "absolute", left: x, top: y, width: 340, height: 300, padding: 0, animation: "none" }}>
      <div style={{ position: "absolute", left: 24, top: 20, display: "flex", alignItems: "center", gap: 10, fontSize: 22, fontWeight: 800 }}><Sprout size={30} />Rice field</div>
      <div style={{ position: "absolute", left: 24, top: 62, fontSize: 15, color: "var(--gz-text-muted)" }}>Ready in 2 minutes</div>
      <div className="gz-progress gz-progress--success" style={{ position: "absolute", left: 24, top: 96, width: 292 }}>
        <div className="gz-progress__fill" style={{ transform: "translateX(-30%)" }} />
      </div>
      <div style={{ position: "absolute", left: 24, top: 138, display: "flex", gap: 8 }}>
        <span className="gz-badge gz-badge--primary">Lv 4</span><span className="gz-badge">+14</span><span className="gz-badge gz-badge--info">Rain</span>
      </div>
      <div style={{ position: "absolute", left: 24, top: 184, display: "flex", alignItems: "center", gap: 12, fontSize: 16 }}>
        <span className="gz-switch" data-state="checked" style={{ display: "inline-flex" }}><span className="gz-switch__thumb" style={{ animation: "none" }} /></span>Auto-harvest
      </div>
      <button className="gz-button gz-button--reward" data-force={press ? "active" : undefined} style={{ position: "absolute", left: 24, top: 232, width: 140, fontFamily: "inherit" }}>Harvest</button>
      <button className="gz-button gz-button--primary" style={{ position: "absolute", left: 180, top: 232, width: 110, fontFamily: "inherit" }}>Sell</button>
    </div>
  );
}

// ---------- scenes ----------
function Intro() {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const logo = spring({ frame: f - 4, fps, config: { damping: 9, mass: 0.8 } });
  const words = ["Every", "component,", "drawn", "in", "coloured", "pencil."];
  return (
    <SceneFade len={150}>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 128 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, scale: logo, opacity: Math.min(1, logo) }}>
          <img src={staticFile("logo.svg")} width={62} height={62} />
          <div style={{ fontSize: 46, fontWeight: 800, letterSpacing: "-0.02em" }}>Goozz <span style={{ color: "var(--gz-primary)" }}>UI</span></div>
        </div>
        <div style={{ display: "flex", gap: 12, marginTop: 26, fontSize: 34, fontWeight: 400, letterSpacing: "-0.02em" }}>
          {words.map((w, i) => {
            const t = spring({ frame: f - 14 - i * 4, fps, config: { damping: 13 } });
            return <span key={w} style={{ opacity: t, translate: `0 ${(1 - t) * 18}px`, rotate: `${(1 - t) * (i % 2 ? 5 : -5)}deg`, display: "inline-block", fontWeight: i >= 4 ? 800 : 400 }}>{w}</span>;
          })}
        </div>
      </AbsoluteFill>
      <DrawScope phases={[{ at: 46 }]} speed={1.1}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 334, display: "flex", justifyContent: "center", alignItems: "center", gap: 22 }}>
          <span className="gz-badge gz-badge--reward" style={{ fontSize: 16, padding: "6px 14px" }}>New · Paper</span>
          <button className="gz-button gz-button--primary gz-button--lg" style={{ fontFamily: "inherit" }}>Get started</button>
          <button className="gz-button gz-button--outline gz-button--lg" style={{ fontFamily: "inherit" }}>Read the docs</button>
        </div>
      </DrawScope>
    </SceneFade>
  );
}

/** A small farm card, the same in each of the three columns. */
function MiniCard() {
  return (
    <div className="gz-card" style={{ position: "relative", width: 270, height: 206, padding: 0, animation: "none" }}>
      <div style={{ position: "absolute", left: 20, top: 16, display: "flex", alignItems: "center", gap: 8, fontSize: 19, fontWeight: 800 }}><Sprout size={24} />Rice field</div>
      <div style={{ position: "absolute", left: 20, top: 50, fontSize: 13, color: "var(--gz-text-muted)" }}>Ready in 2 minutes</div>
      <div className="gz-progress gz-progress--success" style={{ position: "absolute", left: 20, top: 78, width: 230 }}>
        <div className="gz-progress__fill" style={{ transform: "translateX(-30%)" }} />
      </div>
      <div style={{ position: "absolute", left: 20, top: 112, display: "flex", gap: 8 }}>
        <span className="gz-badge gz-badge--primary">Lv 4</span><span className="gz-badge">+14</span>
      </div>
      <button className="gz-button gz-button--reward" style={{ position: "absolute", left: 20, top: 148, width: 130, fontFamily: "inherit" }}>Harvest</button>
    </div>
  );
}

/** The three ways a piece can appear, as the site's Paper menu offers them: at once (the default), drawn in, drawn in with the pencil. */
const WAYS3 = [
  { at: 34, title: "Default", sub: "Drawn at once.", code: 'motion: "none"' },
  { at: 74, title: "Animated", sub: "Sketched, then coloured in.", code: 'motion: "draw"' },
  { at: 166, title: "Animated + pencil", sub: "On twos, the pencil at work.", code: 'motion: "cartoon"' },
];
function ThreeWays() {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const active = WAYS3.reduce((a, w, i) => (f >= w.at ? i : a), -1);
  return (
    <SceneFade len={300}>
      <Caption title="Three ways to appear." sub={<>Pick one for the page, a section or a single piece. The pencil is yours to show or hide.</>} x={45} y={40} w={870} />
      {WAYS3.map((w, i) => {
        const x = 45 + i * 300, on = i === active;
        const lab = spring({ frame: f - 10 - i * 4, fps, config: { damping: 15 } });
        return (
          <div key={w.title}>
            <DrawScope phases={[i === 0 ? { at: w.at, instant: true } : { at: w.at }]} motion={i === 1 ? "draw" : "cartoon"} speed={i === 2 ? 1.5 : 1.25}
              style={{ inset: undefined, left: x, top: 168, width: 270, height: 220 }}>
              <MiniCard />
            </DrawScope>
            <div style={{ position: "absolute", left: x, top: 404, width: 270, opacity: lab, translate: `0 ${(1 - lab) * 10}px` }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 20, fontWeight: 800, color: on ? "var(--gz-text)" : "var(--gz-text-muted)" }}>
                <span style={{ display: "inline-grid", placeItems: "center", width: 26, height: 26, borderRadius: 99, border: "2.5px solid currentColor", fontSize: 14 }}>{i + 1}</span>{w.title}
              </div>
              <Scribble f={f - w.at} width={150} />
              <div style={{ marginTop: 6, fontSize: 14, color: "var(--gz-text-muted)" }}>{w.sub}</div>
              <div style={{ marginTop: 8, display: "inline-block", padding: "4px 10px", borderRadius: 8, background: "#2A2238", color: "#F3E7C9", fontFamily: "ui-monospace, Menlo, monospace", fontSize: 13, boxShadow: "0 3px 0 #1a1424" }}>{w.code}</div>
            </div>
          </div>
        );
      })}
    </SceneFade>
  );
}

const MATS = ["plastic", "glass", "paper"] as const;
function Materials() {
  const f = useCurrentFrame();
  const phases: Phase[] = [{ at: 0, material: "plastic" }, { at: 46, material: "glass" }, { at: 96, material: "paper" }];
  const k = f >= 96 ? 2 : f >= 46 ? 1 : 0;
  return (
    <SceneFade len={180}>
      <Caption title="One attribute." sub={<>Plastic, Liquid Glass or Paper: the same components, a different material.</>} y={70} />
      <div style={{ position: "absolute", left: 56, top: 330, padding: "10px 16px", borderRadius: 12, background: "#2A2238", color: "#F3E7C9", fontFamily: "ui-monospace, Menlo, monospace", fontSize: 17, boxShadow: "0 4px 0 #1a1424" }}>
        &lt;html <span style={{ color: "#9fd3a8" }}>data-material</span>=<span style={{ color: "#E2A93A" }}>"{MATS[k]}"</span>&gt;
      </div>
      <DrawScope phases={phases} className={k === 1 ? "gz-glass-backdrop" : undefined} style={{ inset: undefined, left: 470, top: 40, width: 440, height: 460, borderRadius: 28 }}>
        <RiceCard x={50} y={70} />
      </DrawScope>
      <DrawScope phases={[{ at: 0, instant: true }]} style={{ inset: undefined, left: 56, top: 236, width: 330, height: 60 }}>
        <div className="gz-toggle-group" style={{ display: "inline-flex" }}>
          {MATS.map((m, i) => <span key={m} className="gz-toggle" data-state={k === i ? "on" : "off"} style={{ width: 90, justifyContent: "center", textTransform: "capitalize" }}>{m === "glass" ? "Glass" : m}</span>)}
        </div>
      </DrawScope>
    </SceneFade>
  );
}

const PALETTES = [["village", "Village", "#C65A3A"], ["meadow", "Meadow", "#3F6E2A"], ["lotus", "Lotus", "#B8487A"], ["river", "River", "#2D6A92"], ["lantern", "Lantern", "#1B1828"]] as const;
const PAL_CLICKS = [30, 70, 110, 150];
function Palettes() {
  const f = useCurrentFrame();
  const idx = PAL_CLICKS.filter((c) => f >= c + 2).length;
  const phases: Phase[] = [{ at: 0, palette: "village", instant: true }, ...PAL_CLICKS.map((c, i) => ({ at: c + 2, palette: PALETTES[i + 1][0] }))];
  return (
    <SceneFade len={210}>
      <Sheet palette={PALETTES[idx][0]}>
        <Caption title="Five palettes, re-drawn." sub={<>A new colour is drawn right over the old one. Every pair still passes WCAG AA.</>} y={70} w={500} />
        <DrawScope phases={phases.map((p) => ({ ...p, instant: true }))} style={{ inset: undefined, left: 56, top: 236, width: 260, height: 260 }}>
          {PALETTES.map(([id, label, sw], i) => (
            <button key={id} className="gz-button gz-button--outline gz-button--sm" data-force={pressed(f, PAL_CLICKS[i - 1] ?? -99) ? "active" : undefined}
              style={{ position: "absolute", left: 0, top: i * 44, width: 160, justifyContent: "flex-start", fontFamily: "inherit", outline: i === idx ? "3px solid var(--gz-ring)" : undefined, outlineOffset: 3 }}>
              <span style={{ width: 16, height: 16, borderRadius: 99, background: sw, border: "2px solid var(--gz-outline)" }} />{label}
            </button>
          ))}
        </DrawScope>
        <DrawScope phases={phases} speed={1.1}>
          <RiceCard x={520} y={150} />
        </DrawScope>
      </Sheet>
    </SceneFade>
  );
}

const TOASTS = [
  { at: 32, title: "Harvested!", desc: "+14 coins", icon: <Coin size={24} /> },
  { at: 76, title: "Rice planted", desc: "Ready in 2 minutes", icon: <Sprout size={24} /> },
  { at: 120, title: "Sold at the market", desc: "+120 coins", icon: <Coin size={24} /> },
];
function Press() {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const shown = TOASTS.filter((t) => f >= t.at);
  const btn = (cls: string, label: string, left: number, width: number, cx: number, at: number) => {
    const p = cursorAt(WAYS, f + P.press);
    const hover = Math.abs(p.x - cx) < width / 2 && Math.abs(p.y - 300) < 26;
    return <button className={`gz-button gz-button--lg ${cls}`} data-force={pressed(f, at) ? "active" : hover ? "hover" : undefined} style={{ position: "absolute", left, top: 0, width, fontFamily: "inherit" }}>{label}</button>;
  };
  return (
    <SceneFade len={180}>
      <Caption title="Still a toy you can press." sub={<>Hover lifts the sheet, a press squashes it into its wall. Toasts are drawn as they pop in.</>} y={70} w={420} />
      <DrawScope phases={[{ at: 0, instant: true }]} style={{ inset: undefined, left: 56, top: 274, width: 420, height: 90 }}>
        {btn("gz-button--reward", "Harvest", 0, 140, 128, 30)}
        {btn("gz-button--primary", "Plant", 158, 110, 252, 74)}
        {btn("gz-button--outline", "Sell", 286, 100, 358, 118)}
      </DrawScope>
      <DrawScope phases={[{ at: 0 }]} style={{ inset: undefined, left: 560, top: 60, width: 360, height: 420 }}>
        {shown.map((t, i) => {
          const pop = spring({ frame: f - t.at, fps, config: { damping: 12 } });
          const slot = shown.length - 1 - i;
          return (
            <div key={t.at} data-draw-at={t.at} className="gz-toast gz-toast--success" style={{ position: "absolute", left: 20, top: 20 + slot * 92, width: 300, display: "flex", gap: 12, alignItems: "center", padding: "12px 16px", animation: "none", opacity: Math.min(1, pop * 1.5), translate: `0 ${(1 - pop) * -16}px` }}>
              {t.icon}
              <div><div style={{ fontSize: 16, fontWeight: 800 }}>{t.title}</div><div style={{ fontSize: 13, color: "var(--gz-text-muted)" }}>{t.desc}</div></div>
            </div>
          );
        })}
      </DrawScope>
    </SceneFade>
  );
}

function End() {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const a = spring({ frame: f - 2, fps, config: { damping: 10 } });
  const b = spring({ frame: f - 14, fps, config: { damping: 14 } });
  const c = spring({ frame: f - 24, fps, config: { damping: 14 } });
  return (
    <SceneFade len={180}>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 52 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, scale: a }}>
          <img src={staticFile("logo.svg")} width={74} height={74} />
          <div style={{ fontSize: 60, fontWeight: 800, letterSpacing: "-0.02em" }}>Goozz <span style={{ color: "var(--gz-primary)" }}>UI</span></div>
        </div>
        <div style={{ marginTop: 22, opacity: b, translate: `0 ${(1 - b) * 12}px`, padding: "10px 18px", borderRadius: 12, background: "#2A2238", color: "#F3E7C9", fontFamily: "ui-monospace, Menlo, monospace", fontSize: 22, boxShadow: "0 4px 0 #1a1424" }}>
          <span style={{ color: "#E2A93A" }}>npm</span> i @goozz-ui/ui
        </div>
        <div style={{ marginTop: 16, opacity: c, fontSize: 21 }}>framework.solo.engineer/goozz-ui</div>
        <div style={{ marginTop: 6, opacity: c, fontSize: 15, color: "var(--gz-text-muted)" }}>Free &amp; MIT · Plastic · Liquid Glass · Paper · 3D, VR &amp; AR</div>
        <div style={{ marginTop: 6, opacity: c, fontSize: 14, color: "var(--gz-text-muted)" }}>music and sound made in code</div>
      </AbsoluteFill>
      <DrawScope phases={[{ at: 40 }]}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 346, display: "flex", justifyContent: "center", gap: 18 }}>
          <button className="gz-button gz-button--reward gz-button--lg" data-force={pressed(f, 118) ? "active" : undefined} style={{ fontFamily: "inherit" }}>Try Paper on the site</button>
        </div>
      </DrawScope>
    </SceneFade>
  );
}

// ---------- sound ----------
// frame, file, volume, frames to play, where in the file to start (frames), playback rate
type Cue = { at: number; src: string; vol: number; len?: number; from?: number; rate?: number };
// a one-shot heard again (a press, a page turn, a coin) comes at its own pitch each time, a hand is never twice the same
const shots: Record<string, number> = {};
const cue = (at: number, src: string, vol: number, len?: number): Cue => {
  const n = (shots[src] = (shots[src] ?? -1) + 1);
  return { at, src: `paper/${src}.wav`, vol: SFX * vol * (1 - (n % 3) * 0.08), len, rate: [1, 0.94, 1.06, 0.97, 1.03][n % 5] };
};
// The pencil takes are long (sketch 8 s, hatch 10 s): every drawing starts at its own place in them and at its own pitch,
// so no two drawings sound like one sound played again.
let pens = 0;
const pen = (at: number, kind: "sketch" | "hatch", vol: number, len: number): Cue => {
  const n = pens++, frames = kind === "sketch" ? 240 : 300;
  return { at, src: `paper/${kind}.wav`, vol: SFX * vol, len, from: (n * 67 + 11) % (frames - len - 4), rate: 0.9 + ((n * 0.071) % 0.2) };
};
// every effect sits a little under the song (they always sound louder in the mix); the song is laid by scripts/make-paper-music.sh
const SFX = 0.75;
const CUES: Cue[] = [
  cue(P.intro + 4, "page", 0.45), cue(P.intro + 6, "pop", 0.5),
  pen(P.intro + 46, "sketch", 0.5, 34), pen(P.intro + 72, "hatch", 0.4, 44),
  cue(P.draw + 0, "page", 0.4),
  cue(P.draw + WAYS3[0].at, "pop", 0.55),
  cue(P.draw + WAYS3[1].at, "draw", 0.55, 48),
  pen(P.draw + WAYS3[2].at, "sketch", 0.55, 36), pen(P.draw + WAYS3[2].at + 34, "hatch", 0.45, 56),
  cue(P.material + 0, "page", 0.4),
  cue(P.material + 44, "tap", 0.8), cue(P.material + 46, "glass", 0.45),
  cue(P.material + 94, "tap", 0.8), pen(P.material + 97, "sketch", 0.5, 24), pen(P.material + 118, "hatch", 0.42, 50),
  cue(P.palettes + 0, "page", 0.4),
  ...PAL_CLICKS.flatMap((c) => [cue(P.palettes + c, "tap", 0.75), pen(P.palettes + c + 3, "hatch", 0.32, 26)]),
  cue(P.press + 0, "page", 0.4),
  ...TOASTS.flatMap((t, i) => [cue(P.press + t.at - 2, "tap", 0.85), cue(P.press + t.at + 1, i === 1 ? "pop" : "coin", 0.5)]),
  cue(P.end + 2, "chime", 0.65), pen(P.end + 42, "sketch", 0.4, 24), cue(P.end + 118, "tap", 0.8), cue(P.end + 121, "coin", 0.45),
];

export function PaperLaunch() {
  const ok = useFonts();
  if (!ok) return null;
  return (
    <Sheet>
      <style>{`*{transition:none!important} [data-material] *{animation-duration:0s!important}`}</style>
      <Sequence from={P.intro} durationInFrames={P.draw - P.intro}><Intro /></Sequence>
      <Sequence from={P.draw} durationInFrames={P.material - P.draw}><ThreeWays /></Sequence>
      <Sequence from={P.material} durationInFrames={P.palettes - P.material}><Materials /></Sequence>
      <Sequence from={P.palettes} durationInFrames={P.press - P.palettes}><Palettes /></Sequence>
      <Sequence from={P.press} durationInFrames={P.end - P.press}><Press /></Sequence>
      <Sequence from={P.end} durationInFrames={PAPER_TOTAL - P.end}><End /></Sequence>
      <Cursor />
      <Audio src={staticFile("paper/music.wav")} volume={(f) => interpolate(f, [0, 20, PAPER_TOTAL - 60, PAPER_TOTAL], [0, 0.85, 0.85, 0], { extrapolateRight: "clamp" })} />
      {CUES.map(({ at, src, vol, len, from, rate }, i) => (
        <Sequence key={i} from={at} durationInFrames={len ?? 75}>
          <Audio src={staticFile(src)} trimBefore={from} playbackRate={rate} volume={(fr) => vol * (len ? interpolate(fr, [0, 3, len - 8, len], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 1)} />
        </Sequence>
      ))}
    </Sheet>
  );
}
export type { CSSProperties };
