import "../../public/r/goozz.css";
import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { AbsoluteFill, Audio, Sequence, continueRender, delayRender, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { cursorAt, fold, sinceClick, type Way } from "./kit";

/* Goozz UI launch video: 1920x1080, 30 fps, ~37 s. Every component is the real kit
   CSS (gz-* classes from public/r/goozz.css); states and motion are driven by the
   frame number so the render is deterministic. */

const S = { intro: 0, buttons: 90, palettes: 270, glass: 450, calendar: 600, menu: 750, end: 930 };
export const TOTAL = 1120;

// ---------- fonts ----------
function useFonts() {
  const [handle] = useState(() => delayRender("fonts"));
  useEffect(() => {
    const faces = [
      new FontFace("Goozz Paper", `url(${staticFile("GoozzPaper-Regular.woff2")})`, { weight: "400" }),
      new FontFace("Goozz Paper", `url(${staticFile("GoozzPaper-ExtraLight.woff2")})`, { weight: "200" }),
      new FontFace("Goozz Paper", `url(${staticFile("GoozzPaper-ExtraBold.woff2")})`, { weight: "800" }),
    ];
    Promise.all(faces.map((f) => f.load())).then((loaded) => { loaded.forEach((f) => document.fonts.add(f)); continueRender(handle); });
  }, [handle]);
}

// ---------- shared pieces ----------
const Zoom = ({ x, y, z, children, style }: { x: number; y: number; z: number; children: ReactNode; style?: CSSProperties }) => (
  // position outside, zoom inside: CSS zoom would also scale left/top
  <div style={{ position: "absolute", left: x, top: y, ...style }}><div style={{ zoom: z }}>{children}</div></div>
);

function Caption({ title, sub, f }: { title: ReactNode; sub: string; f: number }) {
  const { fps } = useVideoConfig();
  const t = spring({ frame: f, fps, config: { damping: 16 } });
  return (
    <div style={{ position: "absolute", left: 120, top: 150, width: 760, opacity: t, translate: `0 ${(1 - t) * 30}px` }}>
      <div style={{ fontSize: 76, fontWeight: 800, lineHeight: 1.04, letterSpacing: "-0.02em", color: "var(--gz-text)" }}>{title}</div>
      <div style={{ marginTop: 22, fontSize: 34, lineHeight: 1.3, color: "var(--gz-text-muted)" }}>{sub}</div>
    </div>
  );
}

const Coin = ({ size = 40 }: { size?: number }) => (
  <svg viewBox="0 0 48 48" width={size} height={size}>
    <ellipse cx="24" cy="29" rx="17" ry="13" fill="#B9832A" stroke="#3B2618" strokeWidth="3" />
    <ellipse cx="24" cy="23" rx="17" ry="13" fill="#E9B44A" stroke="#3B2618" strokeWidth="3" />
    <ellipse cx="24" cy="23" rx="10.5" ry="7.5" fill="none" stroke="#B9832A" strokeWidth="2.4" />
  </svg>
);

/** Fade a scene in and out at its edges. */
function SceneFade({ f, len, children, palette, material }: { f: number; len: number; children: ReactNode; palette?: string; material?: string }) {
  const o = interpolate(f, [0, 10, len - 8, len], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill className="gz-glass-backdrop" data-palette={palette} data-material={material} style={{ opacity: o, fontFamily: "\"Goozz Paper\", sans-serif", color: "var(--gz-text)" }}>
      {children}
    </AbsoluteFill>
  );
}

// ---------- cursor ----------
const WAYS: Way[] = [
  // buttons
  { f: S.buttons, x: 1760, y: 1010 },
  { f: S.buttons + 30, x: 750, y: 616 }, { f: S.buttons + 40, x: 750, y: 616, click: true },
  { f: S.buttons + 75, x: 1150, y: 616 }, { f: S.buttons + 85, x: 1150, y: 616, click: true },
  { f: S.buttons + 115, x: 1490, y: 616 }, { f: S.buttons + 125, x: 1490, y: 616, click: true },
  // palettes: chips at x 267, y 494 + 87i
  { f: S.palettes + 20, x: 267, y: 581 }, { f: S.palettes + 28, x: 267, y: 581, click: true },
  { f: S.palettes + 55, x: 267, y: 668 }, { f: S.palettes + 63, x: 267, y: 668, click: true },
  { f: S.palettes + 90, x: 267, y: 755 }, { f: S.palettes + 98, x: 267, y: 755, click: true },
  { f: S.palettes + 125, x: 267, y: 842 }, { f: S.palettes + 133, x: 267, y: 842, click: true },
  // glass
  { f: S.glass + 32, x: 445, y: 512 }, { f: S.glass + 40, x: 445, y: 512, click: true },
  { f: S.glass + 85, x: 1168, y: 766 }, { f: S.glass + 95, x: 1168, y: 766, click: true },
  // calendar
  { f: S.calendar + 32, x: 1406, y: 462 }, { f: S.calendar + 40, x: 1406, y: 462, click: true },
  { f: S.calendar + 78, x: 1202, y: 544 }, { f: S.calendar + 86, x: 1202, y: 544, click: true },
  // menu
  { f: S.menu + 18, x: 1300, y: 298 }, { f: S.menu + 24, x: 1300, y: 298, click: true },
  { f: S.menu + 40, x: 1430, y: 420 }, { f: S.menu + 88, x: 1430, y: 420 },
  { f: S.menu + 100, x: 1260, y: 544 }, { f: S.menu + 108, x: 1260, y: 544, click: true },
  { f: S.menu + 150, x: 1500, y: 900 },
  { f: S.end + 60, x: 1100, y: 800 }, { f: S.end + 70, x: 1100, y: 800, click: true },
  { f: S.end + 85, x: 1100, y: 800 }, { f: S.end + 115, x: 1330, y: 930 },
];
const pressed = (f: number, at: number) => f >= at && f < at + 7;

function Cursor() {
  const f = useCurrentFrame();
  if (f < S.buttons) return null;
  const p = cursorAt(WAYS, f);
  const since = sinceClick(WAYS, f);
  const press = since < 8 ? interpolate(since, [0, 3, 8], [1, 0.82, 1]) : 1;
  const ripple = since < 16 ? since / 16 : 1;
  return (
    <div style={{ position: "absolute", left: p.x, top: p.y, pointerEvents: "none", zIndex: 100 }}>
      {ripple < 1 && <div style={{ position: "absolute", left: -40 * ripple - 6, top: -40 * ripple - 6, width: 80 * ripple + 12, height: 80 * ripple + 12, borderRadius: "50%", border: "4px solid rgb(255 255 255 / 0.9)", boxShadow: "0 0 0 2px rgb(59 38 24 / 0.35)", opacity: 1 - ripple }} />}
      <svg width="46" height="54" viewBox="0 0 23 27" style={{ scale: press, transformOrigin: "0 0", filter: "drop-shadow(0 4px 6px rgb(0 0 0 / 0.35))" }}>
        <path d="M2 1.5 2 21.5 7.3 16.6 10.6 24.6 14.4 23 11.1 15.2 18.2 15.2Z" fill="#fff" stroke="#3B2618" strokeWidth="1.8" strokeLinejoin="round" />
      </svg>
    </div>
  );
}

// ---------- scenes ----------
function Intro() {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const logo = spring({ frame: f - 4, fps, config: { damping: 9, mass: 0.8 } });
  const words = ["Goozz", "components", "you", "can", "press."];
  return (
    <SceneFade f={f} len={90}>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", gap: 36 }}>
        <img src={staticFile("logo.svg")} width={170} height={170} style={{ scale: logo, rotate: `${(1 - logo) * -20}deg` }} />
        <div style={{ display: "flex", gap: 26, fontSize: 104, fontWeight: 200, letterSpacing: "-0.02em" }}>
          {words.map((w, i) => {
            const t = spring({ frame: f - 14 - i * 5, fps, config: { damping: 14 } });
            return <span key={w} style={{ opacity: t, translate: `0 ${(1 - t) * 40}px`, fontWeight: i === 4 ? 800 : 200 }}>{w}</span>;
          })}
        </div>
        <div style={{ fontSize: 34, color: "var(--gz-text-muted)", opacity: interpolate(f, [40, 55], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }}>Chunky 3D React components for shadcn/ui</div>
      </AbsoluteFill>
    </SceneFade>
  );
}

function hoverState(f: number, cx: number, cy: number, w: number, h: number, clickAt: number[]) {
  const p = cursorAt(WAYS, f);
  if (clickAt.some((c) => pressed(f, c))) return "active";
  return Math.abs(p.x - cx) < w / 2 && Math.abs(p.y - cy) < h / 2 ? "hover" : undefined;
}

function Buttons() {
  const local = useCurrentFrame();
  const f = local + S.buttons;
  const { fps } = useVideoConfig();
  const toasts = [
    { at: 40, title: "Harvested!", desc: "+14 coins" },
    { at: 85, title: "Rice planted", desc: "Ready in 2 minutes" },
    { at: 125, title: "Sold at the market", desc: "+120 coins" },
  ];
  const cur = [...toasts].reverse().find((t) => local >= t.at + 3);
  const tIn = cur ? spring({ frame: local - cur.at - 3, fps, config: { damping: 11 } }) : 0;
  const btn = (cls: string, label: string, left: number, width: number, cx: number, clickAt: number) => (
    <button className={`gz-button gz-button--lg ${cls}`} data-force={hoverState(f, cx, 616, width * 2, 112, [S.buttons + clickAt])} style={{ position: "absolute", left, top: 0, width, fontFamily: "inherit" }}>{label}</button>
  );
  return (
    <SceneFade f={local} len={180}>
      <Caption f={local} title="Buttons you can press." sub="Hover lifts. A press squashes the block into its own wall." />
      <Zoom x={560} y={560} z={2}>
        <div style={{ position: "relative", width: 540, height: 70 }}>
          {btn("gz-button--reward", "Harvest", 0, 190, 750, 40)}
          {btn("gz-button--primary", "Plant", 220, 150, 1150, 85)}
          {btn("gz-button--outline", "Sell", 400, 130, 1490, 125)}
        </div>
      </Zoom>
      {cur && (
        <Zoom x={1180} y={140} z={1.8} style={{ opacity: tIn, translate: `0 ${(1 - tIn) * -30}px` }}>
          <div key={cur.at} className="gz-toast gz-toast--success" style={{ position: "relative", width: 300, display: "flex", gap: 12, alignItems: "center", padding: "12px 16px", animation: "none" }}>
            <Coin size={34} />
            <div><div style={{ fontSize: 17 }}>{cur.title}</div><div style={{ fontSize: 14, color: "var(--gz-text-muted)" }}>{cur.desc}</div></div>
          </div>
        </Zoom>
      )}
    </SceneFade>
  );
}

function RiceCard({ f, pressAt }: { f: number; pressAt?: number }) {
  const harvest = pressAt !== undefined ? hoverState(f, 1168, 766, 280, 104, [pressAt]) : undefined;
  return (
    <Zoom x={980} y={250} z={2}>
      <div className="gz-card" style={{ position: "relative", width: 340, height: 300, padding: 0, animation: "none" }}>
        <div style={{ position: "absolute", left: 24, top: 20, display: "flex", alignItems: "center", gap: 10, fontSize: 22 }}><Coin size={30} />Rice field</div>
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
        <button className="gz-button gz-button--reward" data-force={harvest} style={{ position: "absolute", left: 24, top: 232, width: 140, fontFamily: "inherit" }}>Harvest</button>
        <button className="gz-button gz-button--primary" style={{ position: "absolute", left: 180, top: 232, width: 110, fontFamily: "inherit" }}>Sell</button>
      </div>
    </Zoom>
  );
}

const PALETTES = [["village", "Village", "#C65A3A"], ["meadow", "Meadow", "#3F6E2A"], ["lotus", "Lotus", "#B8487A"], ["river", "River", "#2D6A92"], ["lantern", "Lantern", "#1B1828"]];
function Palettes() {
  const local = useCurrentFrame();
  const clicks = [28, 63, 98, 133];
  const idx = clicks.filter((c) => local >= c + 2).length;
  return (
    <SceneFade f={local} len={180} palette={PALETTES[idx][0]}>
      <Caption f={local} title="Five palettes." sub="One attribute recolours the page or any section. Every pair passes WCAG AA." />
      <Zoom x={120} y={460} z={1.4}>
        <div style={{ position: "relative", width: 230, height: 320 }}>
          {PALETTES.map(([id, label, sw], i) => (
            <button key={id} className="gz-button gz-button--outline" data-force={pressed(local, clicks[i - 1] ?? -99) ? "active" : undefined}
              style={{ position: "absolute", left: 0, top: i * 62, width: 210, justifyContent: "flex-start", fontFamily: "inherit", outline: i === idx ? "3px solid var(--gz-ring)" : undefined, outlineOffset: 3 }}>
              <span style={{ width: 22, height: 22, borderRadius: 99, background: sw, border: "2px solid var(--gz-outline)" }} />{label}
            </button>
          ))}
        </div>
      </Zoom>
      <RiceCard f={local + S.palettes} />
    </SceneFade>
  );
}

function Glass() {
  const local = useCurrentFrame();
  const on = local >= 42;
  return (
    <SceneFade f={local} len={150} palette="village" material={on ? "glass" : undefined}>
      <Caption f={local} title={<>New: Liquid&nbsp;Glass.</>} sub="One attribute turns every component into clear, floating glass." />
      <Zoom x={120} y={470} z={1.6}>
        <div className="gz-toggle-group" style={{ display: "inline-flex" }}>
          <span className="gz-toggle" data-state={on ? "off" : "on"} style={{ width: 130, justifyContent: "center" }}>Plastic</span>
          <span className="gz-toggle" data-state={on ? "on" : "off"} style={{ width: 130, justifyContent: "center" }}>Glass</span>
        </div>
      </Zoom>
      <RiceCard f={local + S.glass} pressAt={S.glass + 95} />
    </SceneFade>
  );
}

function CalendarScene() {
  const local = useCurrentFrame();
  const from = local >= 42 ? 12 : undefined;
  const to = local >= 88 ? 16 : local >= 70 && from ? 16 : undefined; // hover preview then click
  const days = Array.from({ length: 42 }, (_, i) => new Date(2026, 10, 30 + i));
  const wd = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
  const inRange = (d: Date) => d.getMonth() === 11 && from && to && d.getDate() > from && d.getDate() < to;
  return (
    <SceneFade f={local} len={150}>
      <Caption f={local} title="Calendar." sub="One day or a range, marked days, full keyboard support. No date library." />
      <Zoom x={1000} y={170} z={1.7}>
        <div className="gz-calendar">
          <div className="gz-calendar__head">
            <span className="gz-calendar__nav" style={{ rotate: "180deg" }}>›</span>
            <div className="gz-calendar__title">December 2026</div>
            <span className="gz-calendar__nav">›</span>
          </div>
          <div className="gz-calendar__grid">
            <div className="gz-calendar__row">{wd.map((w) => <div key={w} className="gz-calendar__weekday">{w}</div>)}</div>
            {Array.from({ length: 6 }, (_, r) => (
              <div key={r} className="gz-calendar__row">
                {days.slice(r * 7, r * 7 + 7).map((d) => {
                  const dec = d.getMonth() === 11, n = d.getDate();
                  const isFrom = dec && n === from, isTo = dec && n === to;
                  return (
                    <div key={+d} className="gz-calendar__cell" data-in-range={inRange(d) || undefined} data-range-start={(isFrom && !!to) || undefined} data-range-end={isTo || undefined}>
                      <span className="gz-calendar__day" data-outside={!dec || undefined} data-today={dec && n === 6 || undefined} data-marked={dec && n % 5 === 0 || undefined}
                        data-selected={((isFrom) || (isTo && local >= 88)) || undefined} style={{ animation: "none" }}>{n}</span>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </Zoom>
    </SceneFade>
  );
}

const TOWNS = ["Hà Nội", "Hạ Long", "Huế", "Đà Nẵng", "Hội An", "Đà Lạt", "Cần Thơ", "Phú Quốc"];
function MenuScene() {
  const local = useCurrentFrame();
  const { fps } = useVideoConfig();
  const typed = "da lat".slice(0, Math.max(0, Math.min(6, Math.floor((local - 48) / 5) + 1)));
  const open = local >= 26 && local < 110;
  const chosen = local >= 110 ? "Đà Lạt" : "Hội An";
  const list = TOWNS.filter((t) => fold(typed).split(/\s+/).filter(Boolean).every((w) => fold(t).includes(w)));
  const m = spring({ frame: local - 26, fps, config: { damping: 13 } });
  const caret = Math.floor(local / 8) % 2 === 0;
  return (
    <SceneFade f={local} len={180}>
      <Caption f={local} title="Menus that search." sub="Type “da lat”, get Đà Lạt. Case and accents don't matter." />
      <Zoom x={1000} y={250} z={2}>
        <div style={{ position: "relative", width: 300 }}>
          <button className="gz-button gz-button--outline" data-force={pressed(local, 24) ? "active" : undefined} style={{ width: 300, fontFamily: "inherit" }}>Market town: {chosen}</button>
          {open && (
            <div className="gz-menu" style={{ position: "absolute", left: 0, top: 62, width: 300, scale: 0.9 + 0.1 * m, opacity: m, transformOrigin: "top center", animation: "none" }}>
              <div className="gz-menu__search-wrap">
                <div className="gz-menu__search" style={{ borderColor: "var(--gz-primary)", color: "var(--gz-text)" }}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round"><circle cx="10.5" cy="10.5" r="5.5" /><path d="m15 15 4.5 4.5" /></svg>
                  <span style={{ flex: 1, fontSize: 14 }}>{typed || <span style={{ color: "var(--gz-text-muted)" }}>Search towns…</span>}<span style={{ opacity: caret ? 1 : 0 }}>|</span></span>
                </div>
              </div>
              {list.map((t, i) => (
                <div key={t} className="gz-menu__item" data-highlighted={(i === 0 && local >= 98) || undefined} style={{ animation: "none" }}>{t}</div>
              ))}
            </div>
          )}
        </div>
      </Zoom>
    </SceneFade>
  );
}

function End() {
  const local = useCurrentFrame();
  const { fps } = useVideoConfig();
  const a = spring({ frame: local - 2, fps, config: { damping: 10 } });
  const b = spring({ frame: local - 14, fps, config: { damping: 14 } });
  const c = spring({ frame: local - 26, fps, config: { damping: 14 } });
  return (
    <SceneFade f={local} len={192}>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", gap: 34 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 28, scale: a }}>
          <img src={staticFile("logo.svg")} width={150} height={150} />
          <div style={{ fontSize: 120, fontWeight: 800, letterSpacing: "-0.02em" }}>goozz <span style={{ color: "var(--gz-primary)", fontWeight: 400 }}>ui</span></div>
        </div>
        <div style={{ opacity: b, translate: `0 ${(1 - b) * 24}px`, padding: "20px 34px", borderRadius: 22, background: "#2A2238", color: "#F3E7C9", fontFamily: "ui-monospace, Menlo, monospace", fontSize: 44, border: "4px solid var(--gz-outline)", boxShadow: "0 8px 0 var(--gz-outline)" }}>
          <span style={{ color: "#E2A93A" }}>npm</span> i @0xtrou/goozz-ui
        </div>
        <div style={{ opacity: c, fontSize: 40, color: "var(--gz-text)" }}>framework.solo.engineer/goozz-ui</div>
        <div style={{ opacity: c, fontSize: 30, color: "var(--gz-text-muted)" }}>MIT · 30 components · shadcn/ui · Liquid Glass</div>
        <div className="gz-button gz-button--reward gz-button--lg" data-force={local >= 70 && local < 77 ? "active" : undefined} style={{ opacity: spring({ frame: local - 44, fps, config: { damping: 12 } }), scale: 0.8 + 0.2 * spring({ frame: local - 44, fps, config: { damping: 10 } }), zoom: 1.5, marginTop: 6, fontFamily: "inherit" }}>
          Customize it for your brand · DM @_solo_engineer on X
        </div>
      </AbsoluteFill>
    </SceneFade>
  );
}

// ---------- sound ----------
const CUES: [number, string, number][] = [
  [S.intro + 4, "pop.wav", 0.8], [S.intro + 12, "whoosh.wav", 0.6],
  ...[40, 85, 125].map((c) => [S.buttons + c, "click.wav", 0.9] as [number, string, number]),
  [S.buttons + 43, "coin.wav", 0.7], [S.buttons + 88, "pop.wav", 0.6], [S.buttons + 128, "coin.wav", 0.7],
  ...[28, 63, 98, 133].flatMap((c) => [[S.palettes + c, "click.wav", 0.8], [S.palettes + c + 2, "whoosh.wav", 0.35]] as [number, string, number][]),
  [S.glass + 40, "click.wav", 0.8], [S.glass + 42, "whoosh.wav", 0.7], [S.glass + 95, "click.wav", 0.9], [S.glass + 98, "coin.wav", 0.6],
  [S.calendar + 40, "click.wav", 0.8], [S.calendar + 42, "pop.wav", 0.5], [S.calendar + 86, "click.wav", 0.8], [S.calendar + 88, "pop.wav", 0.6],
  [S.menu + 24, "click.wav", 0.8], [S.menu + 26, "pop.wav", 0.5],
  ...[0, 1, 2, 3, 4, 5].map((i) => [S.menu + 48 + i * 5, "key.wav", 0.9] as [number, string, number]),
  [S.menu + 108, "click.wav", 0.8], [S.menu + 111, "coin.wav", 0.6],
  [S.end + 2, "chime.wav", 0.8], [S.end + 70, "click.wav", 0.9], [S.end + 72, "coin.wav", 0.6],
];

export function GoozzLaunch() {
  useFonts();
  return (
    <AbsoluteFill style={{ background: "#F3E7C9" }}>
      <style>{`*{animation-duration:0s!important;transition:none!important}`}</style>
      <Sequence from={S.intro} durationInFrames={S.buttons - S.intro}><Intro /></Sequence>
      <Sequence from={S.buttons} durationInFrames={S.palettes - S.buttons}><Buttons /></Sequence>
      <Sequence from={S.palettes} durationInFrames={S.glass - S.palettes}><Palettes /></Sequence>
      <Sequence from={S.glass} durationInFrames={S.calendar - S.glass}><Glass /></Sequence>
      <Sequence from={S.calendar} durationInFrames={S.menu - S.calendar}><CalendarScene /></Sequence>
      <Sequence from={S.menu} durationInFrames={S.end - S.menu}><MenuScene /></Sequence>
      <Sequence from={S.end} durationInFrames={TOTAL - S.end}><End /></Sequence>
      <Cursor />
      <Audio src={staticFile("music.wav")} volume={(f) => interpolate(f, [0, 20, TOTAL - 50, TOTAL], [0, 0.55, 0.55, 0], { extrapolateRight: "clamp" })} />
      {CUES.map(([at, src, vol], i) => (
        <Sequence key={i} from={at} durationInFrames={60}><Audio src={staticFile(src)} volume={vol} /></Sequence>
      ))}
    </AbsoluteFill>
  );
}
