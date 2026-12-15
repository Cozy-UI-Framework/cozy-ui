# Goozz Grand Prix

Race through Honeyhill Village in a toy kart. Chain drifts, jump ramps and collect power-ups against seven rivals or chase your best solo time.

Open Code to copy the example or Inspect to adjust the stage and appearance.

## Source

```tsx
import { useState, useRef, useEffect, useReducer, lazy, Suspense } from "react";
import {
  GameShell,
  GameShellStage,
  Button,
  Progress,
  useGameShell,
} from "@/index";
import { useOptionalGoozzSound } from "@/components/ui/sound";
import {
  race,
  drivers,
  standings,
  paints,
  modes,
  course,
  length,
  type Race,
  type Mode,
} from "../honeyhill/race";
import { motor } from "../honeyhill/sound";
import "../honeyhill/style.css";
const World = lazy(() => import("../honeyhill/World"));
const route = Array.from({ length: 180 }, (_, i) => {
  const p = course((i * length) / 180);
  return p.x + "," + p.z;
}).join(" ");
function MapView({ game, large = false }: { game: Race; large?: boolean }) {
  return (
    <svg
      className={large ? "hh-overhead" : "hh-map"}
      viewBox="-125 -122 295 244"
      aria-label="Circuit position"
    >
      <polygon
        points={route}
        fill="none"
        stroke="#241d41"
        strokeWidth="22"
        strokeLinejoin="round"
      />
      <polygon points={route} fill="none" stroke="#fff8d6" strokeWidth="10" />
      {game.cars
        .slice()
        .reverse()
        .map((c) => {
          const { x, z } = course(c.s);
          return (
            <circle
              key={c.id}
              cx={x}
              cy={z}
              fill={c === game.me ? "#ffdf32" : paints[c.color]}
              stroke="#292341"
              strokeWidth="4"
              r={c === game.me ? 16 : 10}
            />
          );
        })}
    </svg>
  );
}
function Drive() {
  const [phase, set] = useState<"garage" | "race" | "pause" | "result">(
    "garage",
  );
  const [mode, choose] = useState<Mode>(0),
    [id, pick] = useState(0),
    [color, paint] = useState(0);
  const audio = useRef<ReturnType<typeof motor> | null>(null),
    sound = useOptionalGoozzSound(),
    parent = useGameShell().parent;
  const [silent, mute] = useState(false),
    muted = sound?.muted ?? silent;
  const [game, load] = useState(() => race()),
    [, draw] = useReducer((n) => n + 1, 0);
  const [webgl, ready] = useState<boolean | null>(null),
    [reduced, reduce] = useState(false),
    [records, save] = useState<number[]>([]);
  const active = phase === "race",
    me = game.me;
  useEffect(() => {
    const mq = matchMedia("(prefers-reduced-motion: reduce)"),
      sync = () => reduce(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    const gl = document.createElement("canvas").getContext("webgl2");
    ready(!!gl);
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    try {
      const v = JSON.parse(localStorage.getItem("hh.times") || "[]");
      if (Array.isArray(v)) save(v.map((n) => (Number.isFinite(n) ? n : 0)));
    } catch {
      /* optional */
    }
    return () => {
      mq.removeEventListener("change", sync);
      audio.current?.close();
      audio.current = null;
    };
  }, []);
  useEffect(() => {
    if (parent?.topLayerId && active) set("pause");
  }, [parent?.topLayerId, active]);
  useEffect(() => {
    audio.current?.run(!muted && (active || phase === "result"));
  }, [active, muted, phase]);
  function start() {
    if (window.AudioContext) {
      audio.current?.close();
      audio.current = motor();
      audio.current.run(!muted);
    }
    load(race(id, color, mode, (s) => audio.current?.cue(s)));
    set("race");
  }
  useEffect(() => {
    if (!active) return;
    let last = performance.now(),
      pending = 0,
      frame = 0;
    const down = (e: KeyboardEvent) => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      const k = e.key.toLowerCase();
      if (k === "p") {
        set("pause");
        return;
      }
      if (["a", "d", "shift", "s", "e"].includes(k)) {
        e.preventDefault();
        if (k === "e") game.use();
        else game.keys.add(k);
      }
    };
    const up = (e: KeyboardEvent) => game.keys.delete(e.key.toLowerCase());
    const pause = () => set("pause");
    function tick(now: number) {
      pending += Math.min(0.25, (now - last) / 1000);
      last = now;
      while (pending >= 1 / 90) {
        game.step(1 / 90);
        pending -= 1 / 90;
      }
      draw();
      if (game.done) {
        audio.current?.update(0, false, -1);
        const next = [...records];
        next[mode] = Math.min(records[mode] || Infinity, me.finish);
        save(next);
        try {
          localStorage.setItem("hh.times", JSON.stringify(next));
        } catch {
          /* session only */
        }
        set("result");
        return;
      }
      if (!muted) audio.current?.update(me.v, game.drift, game.time);
      frame = requestAnimationFrame(tick);
    }
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", pause);
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      game.keys.clear();
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", pause);
    };
  }, [active, game, muted]);
  function key(k: string, label: string) {
    return (
      <Button
        className={"hh-key hh-" + k}
        aria-label={label}
        key={k}
        aria-pressed={game.keys.has(k)}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          game.keys.add(k);
        }}
        onLostPointerCapture={() => game.keys.delete(k)}
      >
        {label}
      </Button>
    );
  }
  return (
    <GameShellStage label="Honeyhill Village" className="hh-stage">
      {webgl ? (
        <Suspense fallback={<b>Building Honeyhill…</b>}>
          <World game={game} reduced={reduced} garage={phase === "garage"} />
        </Suspense>
      ) : webgl === false ? (
        <MapView game={game} large />
      ) : null}
      {active ? (
        <>
          <div className="hh-score">
            <b>
              {mode === 2
                ? game.time > 0
                  ? game.time.toFixed(1) + " s"
                  : "Trial"
                : game.place + " / 8"}
            </b>
            Lap {game.lap} / {game.laps}
          </div>
          <div className="hh-speed">
            <b>{Math.round(me.v * 3.6)} km/h</b>
            <Progress aria-label="Drift power" max={2} value={game.charge} />
          </div>
          <MapView game={game} />
          <Button
            className="hh-pause"
            aria-label="Pause race"
            onClick={() => set("pause")}
          >
            Ⅱ
          </Button>
          {me.boost > 0 && !reduced && <div className="hh-rush" />}
          <div className="hh-call">
            {game.time < 0
              ? Math.ceil(-game.time)
              : game.time < 0.7
                ? "GO!"
                : game.ttl
                  ? game.message
                  : game.drift
                    ? "Drift " + game.tier
                    : ""}
          </div>
          <div className="hh-controls">
            <div>
              {key("a", "◀︎")}
              {key("d", "▶︎")}
            </div>
            <div>
              {key("s", "Brake")}
              {key("shift", "Drift")}
              <Button
                className="hh-item"
                disabled={!game.item}
                onClick={() => game.use()}
              >
                {game.item || "Item"}
              </Button>
            </div>
          </div>
        </>
      ) : (
        <div
          className={
            "hh-pane " +
            (phase === "garage"
              ? "hh-start"
              : phase === "result"
                ? "hh-result"
                : "")
          }
        >
          <small>HONEYHILL VILLAGE</small>
          <h2>
            {phase === "garage"
              ? "Goozz Grand Prix"
              : phase === "pause"
                ? "Pit stop"
                : mode === 2
                  ? "Time trial complete"
                  : game.place === 1
                    ? "Champion!"
                    : "Place " + game.place + " / 8"}
          </h2>
          {phase === "garage" ? (
            <>
              <div className="hh-row">
                {modes.map((m, i) => (
                  <Button
                    key={m}
                    aria-pressed={mode === i}
                    onClick={() => choose(i as Mode)}
                  >
                    {m}
                  </Button>
                ))}
              </div>
              <div className="hh-row">
                <Button
                  aria-label="Previous driver"
                  onClick={() => {
                    pick((id + 7) % 8);
                    load(race((id + 7) % 8, color));
                  }}
                >
                  ‹
                </Button>
                <strong>{drivers[id]}</strong>
                <Button
                  aria-label="Next driver"
                  onClick={() => {
                    pick((id + 1) % 8);
                    load(race((id + 1) % 8, color));
                  }}
                >
                  ›
                </Button>
                <Button
                  onClick={() => {
                    paint((color + 1) % 8);
                    load(race(id, (color + 1) % 8));
                  }}
                >
                  <i style={{ background: paints[color] }} /> Paint
                </Button>
              </div>
              <p>
                {mode === 0 ? "3 laps" : "1 lap"} ·{" "}
                {mode === 2 ? "Solo" : "8 racers"} ·{" "}
                {records[mode]
                  ? "Best " + records[mode].toFixed(2) + " s"
                  : "Set a record"}
              </p>
            </>
          ) : phase === "result" ? (
            <>
              <p>
                Time {me.finish.toFixed(2)} s · Best lap{" "}
                {game.bestLap.toFixed(2)} s
              </p>
              <p>
                {standings(game)
                  .slice(0, 3)
                  .map((c, i) => i + 1 + ". " + drivers[c.id])
                  .join(" · ")}
              </p>
            </>
          ) : null}
          {phase !== "result" && (
            <p>
              Auto drive · A/D steer · S brake · E item · P pause
              <br />
              Hold Shift while turning, then release for turbo.
            </p>
          )}
          {webgl === false && <p>Map mode · WebGL 2 unavailable</p>}
          <div className="hh-row">
            {phase !== "garage" && (
              <Button
                onClick={() => {
                  load(race(id, color));
                  set("garage");
                }}
              >
                Garage
              </Button>
            )}
            <Button
              variant="reward"
              onClick={() => (phase === "pause" ? set("race") : start())}
            >
              {phase === "pause"
                ? "Resume"
                : phase === "result"
                  ? "Race again"
                  : "Start race"}
            </Button>
            <Button
              onClick={() => (sound ? sound.setMuted(!muted) : mute(!muted))}
            >
              {muted ? "Sound off" : "Sound on"}
            </Button>
          </div>
        </div>
      )}
    </GameShellStage>
  );
}
export default function Honeyhill() {
  return (
    <GameShell
      className="honeyhill"
      layout="fill"
      data-material="plastic"
      data-palette="village"
    >
      <Drive />
    </GameShell>
  );
}
```

Docs: https://www.goozz.io/demos/honeyhill/
