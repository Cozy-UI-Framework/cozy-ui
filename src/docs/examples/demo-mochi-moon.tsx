import * as React from "react";
import { Button } from "@/components/ui/button";
import { flavours, nextSweet, popSweet } from "../mochi/rules";
import type { ToyState } from "../mochi/stage";
import "../mochi/toy.css";

const save = "goozz.mochi.v1";
const notes = [261.63, 293.66, 329.63, 392, 440, 523.25, 587.33, 659.26];
export default function MochiMoon() {
  const [level, setLevel] = React.useState(0),
    [open, setOpen] = React.useState(0),
    [pops, setPops] = React.useState<number[]>([]);
  const [night, setNight] = React.useState(false),
    [mute, setMute] = React.useState(false),
    [zoom, setZoom] = React.useState(false),
    [focus, setFocus] = React.useState(false),
    [help, setHelp] = React.useState(false);
  const root = React.useRef<HTMLDivElement>(null),
    bun = React.useRef<HTMLButtonElement>(null);
  const canvas = React.useRef<HTMLCanvasElement>(null);
  const toy = React.useRef<ToyState>({
    level, pops, night, x: 0, y: 0, held: false, hover: -1, gazeX: 0, gazeY: 0,
  });
  const stage = React.useRef<ReturnType<typeof import("../mochi/stage").mountToy>>(undefined);
  React.useEffect(() => {
    const el = canvas.current!;
    let active = true;
    function fallback() { delete el.dataset.ready; }
    el.addEventListener("webglcontextlost", fallback);
    void import("../mochi/stage").then(({ mountToy }) => {
      if (active) stage.current = mountToy(el, toy.current);
    }).catch(fallback);
    return () => {
      active = false;
      el.removeEventListener("webglcontextlost", fallback);
      stage.current?.dispose();
      stage.current = undefined;
    };
  }, []);
  React.useEffect(() => {
    Object.assign(toy.current, { level, pops, night });
    stage.current?.wake();
  }, [level, pops, night]);
  const audio = React.useRef<AudioContext | null>(null);
  const pointer = React.useRef<{
    id: number;
    x: number;
    y: number;
    pull: boolean;
  } | null>(null);
  const live = React.useRef<number[]>([]);
  const [name, hint, color] = flavours[level],
    complete = pops.length === 8;
  const target = nextSweet(level, pops);
  React.useEffect(() => {
    try {
      const n = Number(localStorage.getItem(save));
      if (Number.isInteger(n) && n >= 0 && n < 6) setOpen(n);
    } catch {}
    return () => {
      void audio.current?.close();
      audio.current = null;
    };
  }, []);
  function play(i: number, delay = 0) {
    if (mute || typeof AudioContext === "undefined") return;
    const ctx = (audio.current ??= new AudioContext());
    if (ctx.state === "suspended") void ctx.resume();
    const start = ctx.currentTime + delay,
      o = ctx.createOscillator(),
      g = ctx.createGain();
    o.frequency.setValueAtTime(notes[i] * 0.63, start);
    o.frequency.exponentialRampToValueAtTime(notes[i], start + 0.035);
    g.gain.setValueAtTime(0.0001, start);
    g.gain.exponentialRampToValueAtTime(0.13, start + 0.009);
    g.gain.exponentialRampToValueAtTime(0.0001, start + 0.37);
    o.connect(g).connect(ctx.destination);
    o.start(start);
    o.stop(start + 0.4);
    if (!delay) {
      const bubble = ctx.createOscillator(), envelope = ctx.createGain();
      bubble.frequency.setValueAtTime(460 + 18 * i, start);
      bubble.frequency.exponentialRampToValueAtTime(95, start + 0.068);
      envelope.gain.setValueAtTime(0, start);
      envelope.gain.linearRampToValueAtTime(0.14, start + 0.003);
      envelope.gain.exponentialRampToValueAtTime(0.0001, start + 0.084);
      bubble.connect(envelope).connect(ctx.destination);
      bubble.start(start);
      bubble.stop(start + 0.09);
    }
  }
  function reset(n = level) {
    drop();
    setLevel(n);
    live.current = [];
    setPops([]);
    setHelp(false);
  }
  function pop(i: number) {
    const result = popSweet(level, live.current, i);
    if (result === live.current) return;
    live.current = result;
    setPops(result);
    play(i);
    if (result.length === 8) {
      const unlock = Math.min(5, Math.max(open, level + 1));
      setOpen(unlock);
      try {
        localStorage.setItem(save, String(unlock));
      } catch {}
      [3, 5, 7].forEach((n, j) => play(n, 0.12 * (j + 1)));
    }
  }
  function pull(x: number, y: number) {
    const el = bun.current;
    if (!el) return;
    const d = Math.hypot(x, y),
      k = Math.min(1, (el.offsetWidth * 0.45) / Math.max(1, d));
    const unit = 112 / (canvas.current?.getBoundingClientRect().width || 1);
    const gain = 13 * Math.tanh(d * unit / 13) / Math.max(d, 1);
    Object.assign(toy.current, { x: x * gain, y: -y * gain, held: true });
    stage.current?.wake();
    if (canvas.current?.dataset.ready) return;
    el.style.transform =
      "translate(" +
      x * k +
      "px," +
      y * k +
      "px) rotate(" +
      x * k * 0.12 +
      "deg) scale(1.1,.93)";
  }
  function drop() {
    pointer.current = null;
    Object.assign(toy.current, { x: 0, y: 0, held: false });
    stage.current?.wake();
    if (bun.current) bun.current.style.transform = "";
  }
  function sweep(x: number, y: number) {
    const el = document
      .elementFromPoint(x, y)
      ?.closest<HTMLElement>("[data-sweet]");
    if (el && root.current?.contains(el)) pop(Number(el.dataset.sweet));
  }
  function advance() {
    reset((level + 1) % 6);
  }
  return (
    <div
      className="mm"
      ref={root}
      tabIndex={0}
      data-night={night}
      data-focus={focus}
      data-zoom={zoom}
      style={{ "--jam": color } as React.CSSProperties}
      aria-label="Mochi Moon musical toy"
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          setHelp(false);
          setFocus(false);
          setZoom(false);
          return;
        }
        if (e.altKey || e.ctrlKey || e.metaKey || help) return;
        if (e.key === " " && e.target === e.currentTarget) {
          e.preventDefault();
          if (complete) advance();
          else pop(target ?? notes.findIndex((_, i) => !pops.includes(i)));
        }
        if (e.key === "Enter" && e.target === e.currentTarget) {
          e.preventDefault();
          if (!e.repeat) play(2);
          pull(0, 0);
        }
        if (e.key.toLowerCase() === "r") reset();
        if (e.key.toLowerCase() === "m") setMute(!mute);
        if (e.key.startsWith("Arrow")) {
          e.preventDefault();
          pull(
            e.key === "ArrowLeft" ? -60 : e.key === "ArrowRight" ? 60 : 0,
            e.key === "ArrowUp" ? -60 : e.key === "ArrowDown" ? 60 : 0,
          );
        }
      }}
      onBlur={drop}
      onKeyUp={(e) => {
        if (e.key.startsWith("Arrow") || e.key === "Enter") drop();
      }}
    >
      <header>
        <strong>Mochi Moon</strong>
        <div>
          <button
            aria-label="Night mode"
            aria-pressed={night}
            onClick={() => setNight(!night)}
          >
            {night ? "☀" : "☾"}
          </button>
          <button
            aria-label="Mute"
            aria-pressed={mute}
            onClick={() => setMute(!mute)}
          >
            {mute ? "♩̸" : "♫"}
          </button>
          <button
            aria-label="Zoom"
            aria-pressed={zoom}
            onClick={() => setZoom(!zoom)}
          >
            {zoom ? "−" : "+"}
          </button>
          <button
            aria-label="Focus mode"
            aria-pressed={focus}
            onClick={() => setFocus(!focus)}
          >
            {focus ? "↙" : "⛶"}
          </button>
          <button aria-label="How to play" onClick={() => setHelp(!help)}>
            ?
          </button>
        </div>
      </header>
      <div className="mm-field">
        <div
          className="mm-ring"
          onPointerDown={(e) => {
            if (pointer.current || e.button !== 0) return;
            root.current?.focus({ preventScroll: true });
            e.preventDefault();
            const drag = !!(e.target as Element).closest(".mm-bun");
            pointer.current = {
              id: e.pointerId,
              x: e.clientX,
              y: e.clientY,
              pull: drag,
            };
            e.currentTarget.setPointerCapture(e.pointerId);
            if (drag) {
              play(0);
              pull(0, 0);
            } else sweep(e.clientX, e.clientY);
          }}
          onPointerMove={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            const hit = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>("[data-sweet]");
            const limit = (v: number) => Math.max(-1, Math.min(1, v));
            Object.assign(toy.current, {
              hover: hit ? Number(hit.dataset.sweet) : -1,
              gazeX: limit(2 * (e.clientX - r.left) / r.width - 1),
              gazeY: limit(1 - 2 * (e.clientY - r.top) / r.height),
            });
            stage.current?.wake();
            const p = pointer.current;
            if (p?.id !== e.pointerId) return;
            if (p.pull) pull(e.clientX - p.x, e.clientY - p.y);
            else {
              const steps = Math.min(
                40,
                1 +
                  Math.floor(Math.hypot(e.clientX - p.x, e.clientY - p.y) / 10),
              );
              for (let i = 1; i <= steps; i++)
                sweep(
                  p.x + ((e.clientX - p.x) * i) / steps,
                  p.y + ((e.clientY - p.y) * i) / steps,
                );
              p.x = e.clientX;
              p.y = e.clientY;
            }
          }}
          onPointerLeave={() => {
            Object.assign(toy.current, { hover: -1, gazeX: 0, gazeY: 0 });
            stage.current?.wake();
          }}
          onPointerUp={e => {
            if (e.pointerType === "touch") toy.current.hover = -1;
            if (pointer.current?.id === e.pointerId) drop();
          }}
          onLostPointerCapture={e => { if (pointer.current?.id === e.pointerId) drop(); }}
          onPointerCancel={e => { if (pointer.current?.id === e.pointerId) drop(); }}
        >
          <canvas ref={canvas} aria-hidden="true" />
          {notes.map((_, i) => {
            const a = (i * Math.PI) / 4;
            return (
              <button
                key={i}
                className="mm-sweet"
                aria-label={"Sweet " + (i + 1)}
                aria-pressed={pops.includes(i)}
                data-sweet={i}
                data-next={target === i}
                style={
                  {
                    left: 50 + 35 * Math.sin(a) + "%",
                    top: 50 - 35 * Math.cos(a) + "%",
                    "--fruit": level === 5 ? flavours[i % 6][2] : color,
                  } as React.CSSProperties
                }
                onClick={(e) => {
                  if (e.detail === 0) pop(i);
                }}
              >
                {target === i && "✦"}
              </button>
            );
          })}
          <button
            className="mm-bun"
            ref={bun}
            aria-label="Stretch the rabbit"
            onClick={(e) => {
              if (!e.detail) play(2);
            }}
          >
            <i />
            <i />
            <b />
            <b />
            <span>{complete ? "ᴗ" : "ω"}</span>
          </button>
        </div>
        {complete && (
          <div className="mm-win">
            <Button onClick={advance}>
              {level === 5 ? "Play again" : "Try " + flavours[level + 1][0]} →
            </Button>
          </div>
        )}
      </div>
      <footer>
        <div aria-live="polite">
          <strong>
            {name} · {pops.length}/8
          </strong>
          <small>{complete ? "Sweet melody!" : hint}</small>
        </div>
        <nav aria-label="Flavours">
          {flavours.map(([label, , c], i) => (
            <button
              key={label}
              title={label}
              aria-label={label}
              disabled={i > open}
              aria-pressed={level === i}
              style={{ "--fruit": c } as React.CSSProperties}
              onClick={() => reset(i)}
            >
              {i > open ? "◆" : ""}
            </button>
          ))}
        </nav>
        <button aria-label="Refill" onClick={() => reset()}>
          ↻
        </button>
      </footer>
      {help && (
        <aside>
          <strong>How to play</strong>
          <p>
            Tap or sweep the sweets. Follow the spark when it appears. Finish
            all eight to unlock a flavour. Pull the rabbit and let go.
          </p>
          <p>
            Focus the toy and press Space to play. Arrow keys stretch the
            rabbit. R refills and M toggles sound.
          </p>
          <Button onClick={() => setHelp(false)}>Got it</Button>
        </aside>
      )}
    </div>
  );
}
