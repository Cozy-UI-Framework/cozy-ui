# Mochi Moon

Pop a constellation of chewy sweets around a sleepy moon rabbit. Sweep, stretch and follow musical patterns to unlock six flavours.

Open Code to copy the example or Inspect to adjust the stage and appearance.

## Source

```tsx
import * as React from "react";
import { Moon, Sun, Scan, Eye, Plus, Minus, Volume2, VolumeX, RotateCcw, Lock, CircleQuestionMark, ChevronUp } from "@goozz-ui/icons";
import { Card } from "@/components/ui/card";
import { GoozzSoundProvider } from "@/components/ui/sound";
import { Button } from "@/components/ui/button";
import { flavours, nextSweet, popSweet } from "../mochi/rules";
import { fresh, toys, trigger, zones } from "../mochi/collection";
import type { ToyState } from "../mochi/stage";
import "../mochi/toy.css";

const art = (part: string, id: number) => new URL(`../mochi/art/${part}${id}.webp`, import.meta.url).href;
const save = "goozz.mochi.v1";
const notes = [261.63, 293.66, 329.63, 392, 440, 523.25, 587.33, 659.26];
export default function MochiMoon() {
  const [model, setModel] = React.useState(0);
  const [flavourMenu, setFlavourMenu] = React.useState(false);
  const [hits, setHits] = React.useState<number[]>([]);
  const visited = React.useRef(new Set<number>());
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
    game: fresh(0), level, pops, night, x: 0, y: 0, held: false, hover: -1, gazeX: 0, gazeY: 0,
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
    const pitch = notes[i % 8] * [1, 0.68, 1.4, 1, 0.5, 1.8][model];
    o.type = model === 3 || model === 4 ? "triangle" : "sine";
    o.frequency.setValueAtTime(pitch * (model === 3 ? 1 : 0.63), start);
    o.frequency.exponentialRampToValueAtTime(pitch, start + 0.035);
    g.gain.setValueAtTime(0.0001, start);
    g.gain.exponentialRampToValueAtTime(0.13, start + 0.009);
    g.gain.exponentialRampToValueAtTime(0.0001, start + 0.37);
    o.connect(g).connect(ctx.destination);
    o.start(start);
    o.stop(start + 0.4);
    if (!delay && model !== 3 && model !== 5) {
      const bubble = ctx.createOscillator(), envelope = ctx.createGain();
      bubble.frequency.setValueAtTime([460, 320, 580, 0, 1050, 0][model] + 18 * i, start);
      bubble.frequency.exponentialRampToValueAtTime(95, start + (model === 4 ? 0.018 : 0.068));
      envelope.gain.setValueAtTime(0, start);
      envelope.gain.linearRampToValueAtTime(0.14, start + 0.003);
      envelope.gain.exponentialRampToValueAtTime(0.0001, start + 0.084);
      bubble.connect(envelope).connect(ctx.destination);
      bubble.start(start);
      bubble.stop(start + 0.09);
    }
  }
  function choose(id: number) {
    drop();
    setHelp(false);
    setFlavourMenu(false);
    setModel(id);
    if (id || toy.current.game.id) {
      toy.current.game = fresh(id);
      setHits([]);
    }
    stage.current?.wake();
  }
  function activate(i: number) {
    const s = toy.current.game;
    s.active = i;
    trigger(s, i);
    setHits([...s.hits]);
    play(i);
    stage.current?.wake();
  }
  function reset(n = level) {
    if (model) return choose(model);
    setFlavourMenu(false);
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
    visited.current.clear();
    canvas.current?.parentElement?.style.removeProperty("--jelly");
    Object.assign(toy.current.game, { active: -1, dx: 0, dy: 0 });
    Object.assign(toy.current, { x: 0, y: 0, held: false });
    stage.current?.wake();
    if (bun.current) bun.current.style.transform = "";
  }
  function sweep(x: number, y: number) {
    const el = document
      .elementFromPoint(x, y)
      ?.closest<HTMLElement>("[data-sweet]");
    if (!el || !root.current?.contains(el)) return;
    const i = Number(el.dataset.sweet);
    if (!model) return pop(i);
    if (model === 3 ? toy.current.game.active === i : visited.current.has(i)) return;
    visited.current.add(i);
    activate(i);
  }
  function advance() {
    reset((level + 1) % 6);
  }
  return (
    <GoozzSoundProvider muted={mute} defaultVolume={0.45}>
    <div
      data-palette={night ? "lantern" : "village"}
      data-material="plastic"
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
          drop();
          setFlavourMenu(false);
          setHelp(false);
          setFocus(false);
          setZoom(false);
          return;
        }
        if (e.altKey || e.ctrlKey || e.metaKey || help) return;
        if (/^[1-6]$/.test(e.key)) return choose(Number(e.key) - 1);
        if (model && (e.key === " " || e.key === "Enter" || e.key.startsWith("Arrow")) && e.target === e.currentTarget) {
          e.preventDefault();
          const s = toy.current.game;
          if (model === 1) {
            s.dx = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
            s.dy = e.key === "ArrowUp" ? 1 : e.key === "ArrowDown" ? -1 : 0;
          }
          if (!e.repeat) activate(hits.reduce((sum, v) => sum + v, 0) % s.hits.length);
          return;
        }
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
        if (!model && e.key.startsWith("Arrow")) {
          e.preventDefault();
          pull(
            e.key === "ArrowLeft" ? -60 : e.key === "ArrowRight" ? 60 : 0,
            e.key === "ArrowUp" ? -60 : e.key === "ArrowDown" ? 60 : 0,
          );
        }
      }}
      onBlur={drop}
      onKeyUp={(e) => {
        if (e.key.startsWith("Arrow") || e.key === "Enter" || e.key === " ") drop();
      }}
    >
      <header>
        <strong>{model ? toys[model][0] : "Mochi Moon"}</strong>
        <div>
          <Button variant="ghost" size="icon-sm"
            aria-label="Night mode"
            aria-pressed={night}
            onClick={() => setNight(!night)}
          >
            {night ? <Sun /> : <Moon />}
          </Button>
          <Button variant="ghost" size="icon-sm"
            aria-label="Mute"
            aria-pressed={mute}
            onClick={() => setMute(!mute)}
          >
            {mute ? <VolumeX /> : <Volume2 />}
          </Button>
          <Button variant="ghost" size="icon-sm"
            aria-label="Zoom"
            aria-pressed={zoom}
            onClick={() => setZoom(!zoom)}
          >
            {zoom ? <Minus /> : <Plus />}
          </Button>
          <Button variant="ghost" size="icon-sm"
            aria-label="Focus mode"
            aria-pressed={focus}
            onClick={() => setFocus(!focus)}
          >
            {focus ? <Eye /> : <Scan />}
          </Button>
          <Button variant="ghost" size="icon-sm" aria-label="How to play" onClick={() => setHelp(!help)}>
            <CircleQuestionMark />
          </Button>
        </div>
      </header>
      <div className="mm-field">
        <div
          className="mm-ring" data-toy={model}
          onPointerDown={(e) => {
            if (pointer.current || e.button !== 0) return;
            root.current?.focus({ preventScroll: true });
            e.preventDefault();
            if (model === 1) {
              const r = e.currentTarget.getBoundingClientRect();
              toy.current.game.grabX = (e.clientX - r.left) / r.width * 100 - 50;
              toy.current.game.grabY = 50 - (e.clientY - r.top) / r.height * 100;
            }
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
            if (model === 2 && toy.current.game.active >= 0) {
              toy.current.game.dy = limit((p.y - e.clientY) * 4 / r.height);
              stage.current?.wake();
            } else if (model === 1 && toy.current.game.active === 0) {
              toy.current.game.dx = limit((e.clientX - p.x) * 3 / r.width);
              toy.current.game.dy = limit((p.y - e.clientY) * 3 / r.height);
              const { dx, dy } = toy.current.game;
              e.currentTarget.style.setProperty("--jelly", `translate(${dx * 7}%, ${-dy * 6}%) rotate(${dx * 15}deg) scale(${1 - dy * 0.14}, ${1 + dy * 0.22})`);
              stage.current?.wake();
            } else if (p.pull) pull(e.clientX - p.x, e.clientY - p.y);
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
          {!!model && <div className="mm-base" style={{backgroundImage: "url(" + art("base",model) + ")"}} />}
          {model ? zones(model).map(([x,y,w,h], i) => (
            <button key={model + "-" + i} className="mm-zone" data-sweet={i}
              aria-label={toys[model][0] + " " + (i + 1)}
              aria-pressed={model === 1 || model === 3 ? undefined : !!(hits[i] % 2)}
              data-hit={hits[i] ?? 0}
              style={{ left: 50 + x + "%", top: 50 - y + "%", width: w + "%", height: h + "%" }}
              onClick={e => { if (!e.detail) { activate(i); drop(); } }}
            >
              {model === 5 && !!hits[i] && <i className="mm-wave" aria-hidden="true" key={"wave" + hits[i]} />}
              {model === 4 && !!(hits[i] % 2) && <i className="mm-crumbs" aria-hidden="true" key={"snap" + hits[i]} />}
              <span aria-hidden="true" key={hits[i] ?? 0} style={{
                width: 100 * [0,90,29,56,28,29][model] / w + "%",
                height: 100 * [0,90,29,56,28,29][model] / h + "%",
                backgroundImage: "url(" + art("pieces",model) + ")",
                backgroundSize: model === 1 ? "100% 100%" : "300% 300%",
                backgroundPosition: (i % 3) * 50 + "% " + Math.floor(i / 3) * 50 + "%",
              }}/>
            </button>
          )) : <>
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
          </>}
        </div>
        {!model && complete && (
          <div className="mm-win">
            <Button onClick={advance}>
              {level === 5 ? "Play again" : "Try " + flavours[level + 1][0]} →
            </Button>
          </div>
        )}
      </div>
      <footer>
        <div aria-live="polite">
          {model ? <><strong>{hits.reduce((a,b) => a+b, 0)} {hits.reduce((a,b) => a+b, 0) === 1 ? "play" : "plays"}</strong><small>{toys[model][2]}</small></> :
          <Button variant="ghost" className="mm-flavour" aria-expanded={flavourMenu} onClick={() => setFlavourMenu(!flavourMenu)}>
          <strong>
            {name} · {pops.length}/8 <ChevronUp size={15} />
          </strong>
          <small>{complete ? "Sweet melody!" : hint}</small>
          </Button>}
        </div>
        <Card className="mm-tray" role="group" aria-label="Choose a toy">
          {toys.map(([title], id) => (
            <Button variant="ghost" size="icon-sm" key={title} aria-label={title} title={title} aria-pressed={model === id} onClick={() => choose(id)}>
              {id ? <img src={art("icon",id)} alt="" draggable={false} /> : <span aria-hidden="true" className="mm-rabbit-icon"><i/><i/><b>ω</b></span>}
            </Button>
          ))}
        </Card>
        <nav aria-label="Flavours" hidden={!flavourMenu}>
          {flavours.map(([label, , c], i) => (
            <Button variant="ghost" size="icon-sm"
              key={label}
              title={label}
              aria-label={label}
              disabled={i > open}
              aria-pressed={level === i}
              style={{ "--fruit": c } as React.CSSProperties}
              onClick={() => reset(i)}
            >
              {i > open ? <Lock size={15} /> : null}
            </Button>
          ))}
        </nav>
        <Button size="icon-sm" variant="secondary" aria-label="Refill" onClick={() => reset()}>
          <RotateCcw />
        </Button>
      </footer>
      {help && (
        <aside>
          <strong>How to play</strong>
          <p>Choose a toy below or press 1–6. {model ? toys[model][2] + "." : ""}</p>
          {!model && <p>
            Tap or sweep the sweets. Follow the spark when it appears. Finish
            all eight to unlock a flavour. Pull the rabbit and let go.
          </p>}
          <p>
            Focus the toy and press Space to play. Use arrow keys to stretch Rabbit or Jelly Cat. R refills and M toggles sound.
          </p>
          <Button onClick={() => setHelp(false)}>Got it</Button>
        </aside>
      )}
    </div>
    </GoozzSoundProvider>
  );
}
```

Docs: https://www.goozz.io/demos/mochi-moon/
