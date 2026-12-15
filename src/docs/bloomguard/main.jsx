import { useGameShell } from "@/components/ui/game-shell";
function ShellGuard({ blocked }) {
  const outer = useGameShell().parent;
  useEffect(() => {
    blocked.current = !!outer?.topLayerId;
  }, [outer?.topLayerId]);
  return null;
}
import React, { useEffect, useState, useRef } from "react";
import { useOptionalGoozzSound } from "@/components/ui/sound";
import {
  GameShell,
  GameShellStage,
  GameShellOverlay,
  GoozzSoundProvider,
  Button,
  createLotusDrops,
} from "@/index";
import {
  Pause,
  Play,
  CircleHelp,
  Volume2,
  VolumeX,
  Coin,
  ShoppingBasket,
  Leaf,
  Heart,
  Sun,
  Star,
  RotateCcw,
  ShieldCheck,
  Sword,
  Sparkles,
} from "@goozz-ui/icons";

import "./style.css";
import { scene } from "./scene";
import { match, clamp, abilities, dist, roster, lanes } from "./game";
const items = [
  ["Amber fang", "+9 attack damage", Sword],
  ["Oak charm", "+85 max health", ShieldCheck],
  ["Glow seed", "+15% spell power", Sparkles],
];
const icons = [Star, Leaf, Heart, Sun];
const info = [
  "A falling star hits a cluster of enemies.",
  "Dash in your direction of travel and strike on arrival.",
  "Restore health to nearby allies and yourself.",
  "A wide solar burst hits the enemy team.",
];
const clock = (n) =>
  String(Math.floor(n / 60)).padStart(2, "0") +
  ":" +
  String(Math.floor(n % 60)).padStart(2, "0");
function Fox({ color }) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <g stroke="#512e25" strokeWidth="4" strokeLinejoin="round">
        <path
          fill={color}
          d="M15 46Q7 24 13 10L37 25Q50 20 63 25L87 10Q93 24 85 46L95 64Q85 86 50 91Q15 86 5 64Z"
        />
        <path
          fill="#823d34"
          stroke="none"
          d="M18 21L31 32 20 40ZM82 21L69 32 80 40Z"
        />
        <path
          fill="#fff3c8"
          stroke="none"
          d="M10 61Q31 48 50 65Q69 48 90 61Q81 81 50 88Q19 81 10 61"
        />
        <path fill="#ffda57" strokeWidth="2" d="M50 23L57 35 50 44 43 35Z" />
        <path fill="#462128" d="M46 66H54L50 70Z" />
        <path
          fill="none"
          strokeWidth="3"
          strokeLinecap="round"
          d="M41 73Q45 77 50 71Q55 77 59 73"
        />
      </g>
      {[31, 69].map((x) => (
        <g key={x}>
          <ellipse cx={x} cy="55" rx="4.8" ry="7.3" fill="#39222a" />
          <circle cx={x - 1} cy="52" r="1.8" fill="white" />
        </g>
      ))}
    </svg>
  );
}
function Map({ g }) {
  return (
    <button
      className="map frame"
      aria-label="Ping map to rally allies"
      onClick={(e) => {
        const b = e.currentTarget.getBoundingClientRect();
        g.ping = {
          x: e.detail
            ? clamp(((e.clientX - b.left) / b.width - 0.5) * 55, -25, 25)
            : g.p.x,
          z: e.detail
            ? clamp(((e.clientY - b.top) / b.height - 0.5) * 41, -17, 17)
            : g.p.z,
          until: g.time + 6,
        };
      }}
    >
      <svg viewBox="0 0 180 76" preserveAspectRatio="none">
        <rect width="180" height="76" fill="#65995a" />
        <path
          d="M12 38H168 M12 38L42 12H138L168 38 138 64H42L12 38"
          fill="none"
          stroke="#ecca86"
          strokeWidth="10"
        />
        <path d="M90 0V76" stroke="#63d4cd" strokeWidth="18" />
        <path
          d="M78 12H102 M78 38H102 M78 64H102"
          stroke="#a17146"
          strokeWidth="9"
        />
        {g.units
          .filter((u) => u.hp > 0 && g.visible(u))
          .map((u) => (
            <circle
              key={u.id}
              cx={90 + u.x * 3.25}
              cy={38 + u.z * 1.86}
              r={u.speed ? (u.name ? 4 : 1.5) : 5}
              fill={
                u === g.p
                  ? "#ffec71"
                  : u.team === 2
                    ? "#e8b0ff"
                    : u.team
                      ? "#ff6060"
                      : "#4ecaff"
              }
              stroke={u === g.p ? "white" : "#49372d"}
              strokeWidth={u === g.p ? 2 : 1}
            />
          ))}
        {g.ping?.until > g.time && (
          <circle
            cx={90 + g.ping.x * 3.25}
            cy={38 + g.ping.z * 1.86}
            r={6 + (g.time % 1) * 7}
            stroke="yellow"
            strokeWidth="3"
            fill="none"
          />
        )}
      </svg>
    </button>
  );
}
export default function Bloomguard() {
  const blocked = useRef(false);
  const sound = useOptionalGoozzSound();
  const audio = useRef({});
  function unlock() {
    const a = audio.current;
    if (!window.AudioContext || a.muted) return;
    if (!a.ctx) {
      a.ctx = new AudioContext();
      a.sfx = createLotusDrops(a.ctx);
    }
    if (a.ctx.state === "suspended") a.ctx.resume().catch(() => {});
  }
  const [choice, choose] = useState(0),
    [lane, setLane] = useState(1);
  function pick(h, j) {
    choose(h);
    setLane(j);
    game.current = match(event, h, j);
    banner.current = {};
  }
  const [view, setView] = useState("ready"),
    [, paint] = useState(0),
    [localMute, setQuiet] = useState(false);
  const quiet = sound?.muted ?? localMute;
  useEffect(() => {
    const a = audio.current;
    a.muted = quiet;
    if (quiet) a.ctx?.suspend();
    else a.ctx?.resume().catch(() => {});
  }, [quiet]);
  const engine = useRef(),
    field = useRef(),
    labels = useRef(),
    stick = useRef(),
    keys = useRef(new Set()),
    mode = useRef("ready"),
    banner = useRef({}),
    game = useRef();
  function change(m) {
    game.current.aim = null;
    mode.current = m;
    setView(m);
    keys.current.clear();
    game.current.vector = [0, 0];
    if (stick.current) stick.current.style.transform = "";
  }
  function note(msg) {
    banner.current = { msg, until: performance.now() + 1600 };
  }
  function event(k, u, a, r) {
    const g = game.current;
    if (u?.team && u.type !== "core" && !g.visible(u)) return;
    if (a?.type && a.team && !g.visible(a)) return;
    if (k === "buff")
      note(u.team ? "Enemy secured the boss" : "Lotus blessing · +40% attack");
    if (k === "shot" && a === g.p && !audio.current.muted)
      audio.current.sfx?.play("tick");
    if (k === "overtime")
      note("Overtime · Structures decay and bases stop healing");
    if (k === "tower")
      note(
        u.team
          ? "Enemy tower down · Break the core!"
          : "Our tower fell · Protect the core!",
      );
    if (k === "level") note("Level " + g.level + " · Power increased");
    if (k === "range") note("Move closer to an enemy");
    if (k === "pop" && u.name && u !== g.p) note(u.name + " fell in battle");
    if (
      ["sun", "star", "heal", "dash", "buy", "level"].includes(k) &&
      !audio.current.muted
    )
      audio.current.sfx?.ui(
        k === "sun" ? "perk" : k === "star" ? "build" : "upgrade",
      );
    if (["Victory", "Defeat"].includes(k)) {
      change("result");
      if (!audio.current.muted)
        audio.current.sfx?.finish(k === "Victory", "rare", true);
    }
    if (!["range", "buy", "tower"].includes(k))
      engine.current?.effect(k, u, a, r);
  }
  if (!game.current) game.current = match(event, choice, lane);
  const g = game.current,
    p = g.p;
  function start(reset = false) {
    unlock();
    if (reset) {
      game.current = match(event, choice, lane);
      banner.current = {};
    }
    game.current.started = true;
    change("play");
    if (!audio.current.muted) audio.current.sfx?.play("success");
  }
  useEffect(() => {
    const e = (engine.current = scene(field.current));
    const c = labels.current.getContext("2d");
    let raf,
      prev = performance.now(),
      last = 0,
      frames = 0,
      sample = performance.now(),
      elapsed = 0;
    function loop(now) {
      const dt = Math.min(0.22, (now - prev) / 1000);
      prev = now;
      const game = gameRef(),
        m = mode.current;
      if (m === "play" && !blocked.current) {
        const held = keys.current,
          x = +held.has("d") - held.has("a"),
          z = +held.has("s") - held.has("w");
        if (!held.has("touch")) game.vector = [x, z];
        for (let left = dt; left > 0; left -= 1 / 60)
          game.step(Math.min(left, 1 / 60));
      }
      if (["play", "ready"].includes(m)) elapsed += dt;
      if (
        c.canvas.width !== field.current.clientWidth ||
        c.canvas.height !== field.current.clientHeight
      ) {
        c.canvas.width = field.current.clientWidth;
        c.canvas.height = field.current.clientHeight;
      }
      frames++;
      if (now - sample >= 500) {
        game.fps = Math.round((frames * 1000) / (now - sample));
        sample = now;
        frames = 0;
      }
      e.draw(game, elapsed, dt, c);
      if (now - last > 90 && m === "play") {
        last = now;
        paint((i) => i + 1);
      }
      raf = requestAnimationFrame(loop);
    }
    function gameRef() {
      return game.current;
    }
    function down(e) {
      if (blocked.current) return;
      const k = e.key.toLowerCase(),
        m = mode.current;
      if (
        e.repeat ||
        e.target.closest?.(
          '[data-slot="game-shell-menu"],input,textarea,select',
        )
      )
        return;
      if (k === "enter" && e.target.closest?.("button")) return;
      if (m === "play" && ["1", "2", "3"].includes(k))
        game.current.travel(Number(k) - 1);
      if (k === "escape" || k === "p") {
        if (m === "play") change("pause");
        else if (m !== "ready" && m !== "result")
          change(game.current.started ? "play" : "ready");
        return;
      }
      if (
        m === "ready" &&
        (k === "enter" || ["w", "a", "s", "d"].includes(k))
      ) {
        e.preventDefault();
        start();
      }
      if (mode.current !== "play") return;
      if (k === "b") {
        change("shop");
        return;
      }
      keys.current.add(k);
      const i = "qfer".indexOf(k);
      if (i >= 0) game.current.cast(i);
    }
    const up = (e) => keys.current.delete(e.key.toLowerCase());
    const blur = () => {
      if (mode.current === "play") change("pause");
    };
    const visibility = () => {
      if (document.hidden) blur();
    };
    document.addEventListener("visibilitychange", visibility);
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", blur);
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      e.dispose();
      audio.current.ctx?.close();
      audio.current = { muted: audio.current.muted };
      document.removeEventListener("visibilitychange", visibility);
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", blur);
    };
  }, []);
  function aim(e, i) {
    if (!e.currentTarget.hasPointerCapture(e.pointerId) || view !== "play")
      return;
    const b = e.currentTarget.getBoundingClientRect(),
      x = e.clientX - b.left - b.width / 2,
      z = (e.clientY - b.top - b.height / 2) / 0.76,
      d = Math.hypot(x, z);
    const r = [8, g.hero.dash, 0, 9][i],
      s = r / Math.max(d, i === 1 ? 1 : 65);
    g.aim = d > 9 ? { x: x * s, z: z * s, i, cancel: d > 165 } : null;
  }
  function move(e) {
    if (view !== "play" || !p.hp) return;
    let b = e.currentTarget.getBoundingClientRect(),
      v = engine.current.point(e.clientX - b.left, e.clientY - b.top);
    let enemy = g.units.find(
      (u) => u.team && u.hp && g.visible(u) && dist(u, v) < 1.55,
    );
    g.focus = enemy;
    if (enemy) {
      let d = dist(enemy, p);
      if (d <= p.range) {
        g.dest = null;
        return;
      }
      v = {
        x: enemy.x + ((p.x - enemy.x) * p.range * 0.9) / d,
        z: enemy.z + ((p.z - enemy.z) * p.range * 0.9) / d,
      };
    }
    g.dest = { x: clamp(v.x, -25, 25), z: clamp(v.z, -17, 17) };
  }
  function drag(e) {
    if (!keys.current.has("touch")) return;
    let b = e.currentTarget.getBoundingClientRect(),
      x = e.clientX - b.left - b.width / 2,
      z = e.clientY - b.top - b.height / 2,
      m = Math.max(1, Math.hypot(x, z) / (b.width * 0.33));
    g.vector = [x / m / 10, z / m / 10];
    stick.current.style.transform =
      "translate(" + x / m + "px," + z / m + "px)";
  }
  const stop = () => {
    keys.current.delete("touch");
    g.vector = [0, 0];
    stick.current.style.transform = "";
  };
  const panel = !["play", "ready"].includes(view);
  const back = () => change(g.started ? "play" : "ready");
  return (
    <GoozzSoundProvider muted={quiet}>
      <GameShell
        layout="fill"
        className="bloomguard vale"
        onPointerDownCapture={unlock}
      >
        <ShellGuard blocked={blocked} />
        <GameShellStage label="Lantern Vale">
          <canvas
            className="land"
            ref={field}
            onPointerDown={move}
            onContextMenu={(e) => e.preventDefault()}
          />
          <canvas ref={labels} className="labels" />
          <div className="shade" />
          <div className={"hud " + (view === "play" ? "battle" : "")}>
            <section className="profile frame">
              <div className="portrait">
                <Fox color={g.hero.color} />
                <b>{g.level}</b>
              </div>
              <div className="name">
                {p.name} <small>{g.hero.role.toUpperCase()}</small>
              </div>
              <div className="hp">
                <i style={{ width: (p.hp / p.max) * 100 + "%" }} />
                <span>
                  {Math.ceil(p.hp)} / {p.max}
                </span>
              </div>
              <div className="xp">
                <i style={{ width: g.xp + "%" }} />
              </div>
            </section>
            <div className="score frame">
              <b>{g.score[0]}</b>
              <span>{clock(g.time)}</span>
              <b>{g.score[1]}</b>
            </div>
            {view === "play" && (
              <>
                <div className="stats">
                  {g.kills} / {g.deaths} / {g.assists} · {g.fps ?? "–"} FPS
                </div>
                <div className="utilities">
                  <button onClick={() => g.home()}>
                    <RotateCcw />
                    {g.recall ? Math.ceil(g.recall) : "Recall"}
                  </button>
                  {[2, 1].map((i) => {
                    const Icon = icons[i];
                    return (
                      <button
                        key={i}
                        aria-label={abilities[i][1]}
                        onPointerDown={(e) =>
                          e.currentTarget.setPointerCapture(e.pointerId)
                        }
                        onPointerMove={(e) => aim(e, i)}
                        onPointerCancel={() => (g.aim = null)}
                        onPointerUp={() => {
                          if (!g.aim?.cancel) g.cast(i, g.aim);
                          g.aim = null;
                        }}
                        onClick={(e) => {
                          if (!e.detail) g.cast(i);
                        }}
                      >
                        <Icon />
                        {g.cd[i]
                          ? Math.ceil(g.cd[i])
                          : i === 2
                            ? "Heal"
                            : "Dash"}
                      </button>
                    );
                  })}
                </div>
                <div className="orders">
                  <button
                    className="strike"
                    aria-label="Attack nearest"
                    onClick={() => g.attack()}
                  >
                    <Sword />
                  </button>
                  {["hero", "creep"].map((type) => (
                    <button
                      key={type}
                      aria-pressed={g.priority === type}
                      onClick={() => g.attack(type)}
                    >
                      {type === "hero" ? "Hero" : "Minion"}
                    </button>
                  ))}
                </div>
                {g.aim && (
                  <div className="notice">
                    {g.aim.cancel ? "Release to cancel" : "Drag out to cancel"}
                  </div>
                )}
                {g.points > 0 && (
                  <div className="ranks">
                    {abilities.map(([key, name], i) => (
                      <button
                        disabled={g.ranks[i] >= 5}
                        key={i}
                        aria-label={"Upgrade " + name}
                        onClick={() => g.upgrade(i)}
                      >
                        +{key}
                      </button>
                    ))}
                  </div>
                )}
              </>
            )}
            {view === "play" && (
              <Button
                className="wallet"
                aria-label="Open shop"
                onClick={() => change("shop")}
              >
                <Coin tint={false} />
                {g.gold}
              </Button>
            )}
            <div className="tools">
              {view !== "play" && (
                <Button
                  className="money"
                  aria-label="Open shop"
                  onClick={() => change("shop")}
                >
                  <Coin tint={false} />
                  {g.gold}
                  <ShoppingBasket tint={false} />
                </Button>
              )}
              <Button
                aria-label={quiet ? "Enable sound" : "Mute sound"}
                onClick={() => {
                  if (sound) sound.setMuted(!quiet);
                  else setQuiet(!quiet);
                }}
              >
                {quiet ? <VolumeX /> : <Volume2 />}
              </Button>
              <Button
                aria-label={view === "ready" ? "How to play" : "Pause"}
                onClick={() => change(view === "ready" ? "help" : "pause")}
              >
                {view === "ready" ? <CircleHelp /> : <Pause />}
              </Button>
            </div>
            {view === "ready" && (
              <div className="logo">
                <h2>Bloomguard</h2>
                <div>✦　 LANTERN VALE　 ✦</div>
              </div>
            )}
            {view === "play" && (
              <div className="mission">
                {g.wave >= 12 ? "Overtime · " : ""}
                {g.towers(1) === 3
                  ? "Break any red tower"
                  : "Break the red core"}
              </div>
            )}
            {view === "play" && !p.hp ? (
              <div className="notice">Returning in {Math.ceil(p.respawn)}s</div>
            ) : (
              view === "play" &&
              banner.current.until > performance.now() && (
                <div className="notice">{banner.current.msg}</div>
              )
            )}
            <div className="corner">
              <Map g={g} />
              <div className="legend">
                {g.started
                  ? "Wave " +
                    g.wave +
                    "  ·  " +
                    g.kills +
                    " K / " +
                    g.deaths +
                    " D"
                  : "5v5  ·  Three lanes"}
              </div>
            </div>
            {view === "play" && (
              <div
                className="stick"
                onPointerDown={(e) => {
                  e.currentTarget.setPointerCapture(e.pointerId);
                  keys.current.add("touch");
                  drag(e);
                }}
                onPointerMove={drag}
                onLostPointerCapture={stop}
              >
                <div ref={stick} />
              </div>
            )}
            {view === "ready" && (
              <div className="start">
                <Button className="pick" onClick={() => change("pick")}>
                  Choose hero · {lanes[lane]}
                </Button>
                <Button variant="reward" size="lg" onClick={() => start()}>
                  <Play tint={false} />
                  Enter battle
                </Button>
                <button onClick={() => change("help")}>How to play</button>
              </div>
            )}
            {view === "play" && (
              <div className="routes">
                {lanes.map((name, i) => (
                  <button
                    key={name}
                    disabled={!p.hp}
                    aria-pressed={Math.round(p.z / 14) + 1 === i}
                    onClick={() => g.travel(i)}
                  >
                    {name}
                  </button>
                ))}
              </div>
            )}
            <div className="skills">
              {abilities.map(([key, name], i) => {
                if (view === "play" && (i === 1 || i === 2)) return null;
                let Icon = icons[i],
                  cd = g.cd[i];
                return (
                  <button
                    key={name}
                    title={name + " · " + info[i]}
                    aria-label={name}
                    className={"orb orb" + i}
                    onPointerDown={(e) =>
                      e.currentTarget.setPointerCapture(e.pointerId)
                    }
                    onPointerMove={(e) => aim(e, i)}
                    onPointerCancel={() => (g.aim = null)}
                    onPointerUp={() => {
                      if (view === "play" && !g.aim?.cancel) g.cast(i, g.aim);
                      g.aim = null;
                    }}
                    onClick={(e) => {
                      if (view === "ready") change("help");
                      else if (!e.detail) g.cast(i);
                    }}
                  >
                    <Icon size={34} tint={false} />
                    {cd > 0 && <em>{Math.ceil(cd)}</em>}
                    <b>{key}</b>
                    <small>{name}</small>
                  </button>
                );
              })}
            </div>
          </div>
        </GameShellStage>
        <GameShellOverlay
          open={panel}
          onOpenChange={(v) => {
            if (!v && view !== "result") back();
          }}
          closeOnBackdrop={view !== "result"}
          closeOnEscape={false}
          title={
            {
              pick: "Choose your hero",
              help: "How to play",
              pause: "Battle paused",
              shop: "Lantern shop",
              result: g.end,
            }[view] || "Bloomguard"
          }
          size="md"
        >
          <div className="panel">
            {view === "pick" && (
              <>
                <div className="draft">
                  {roster.map((h, i) => (
                    <button
                      type="button"
                      key={h.name}
                      aria-pressed={choice === i}
                      onClick={() => pick(i, lane)}
                    >
                      <Fox color={h.color} />
                      {h.name}
                      <small>{h.role}</small>
                    </button>
                  ))}
                </div>
                <p className="trait">{g.hero.perk}</p>
                <div className="draft">
                  {lanes.map((name, i) => (
                    <button
                      type="button"
                      key={name}
                      aria-pressed={lane === i}
                      onClick={() => pick(choice, i)}
                    >
                      {name}
                    </button>
                  ))}
                </div>
              </>
            )}
            {view === "shop" && (
              <>
                <strong>
                  {g.gold} gold · Try {items[[2, 1, 0][choice]][0]} first
                </strong>
                {items.map(([name, effect, Icon], i) => {
                  let lv = g.gear[i],
                    cost = 100 + 60 * lv;
                  return (
                    <div className="row" key={i}>
                      <Icon size={30} />
                      <span>
                        {name} · {lv}/4<small>{effect}</small>
                      </span>
                      <Button
                        variant="reward"
                        disabled={lv >= 4 || g.gold < cost}
                        onClick={() => {
                          g.buy(i);
                          paint((n) => n + 1);
                        }}
                      >
                        {lv === 4 ? "Max" : cost}
                      </Button>
                    </div>
                  );
                })}
              </>
            )}
            {view === "help" && (
              <>
                <p>
                  Follow your minions. Break one red tower to expose the enemy
                  core, then destroy it. Change lanes with 1, 2, 3 or the lane
                  buttons. Ping the map to rally nearby allies. Hide in tall
                  grass. Defeat Wisps for an attack boost or the Lotus King to
                  empower your team.
                </p>
                <p>
                  Drag spells to aim or tap for quick cast. Tap Hero or Minion
                  to prioritize targets. Recall takes three seconds and stops on
                  damage or movement. Spend each level point with a + button.
                </p>
                <p>
                  Move with WASD, tap the lane or drag the left stick. Your hero
                  attacks automatically. Tap a foe to focus it. Return to the
                  blue core to heal.
                </p>
                {abilities.map(([k, n, s], i) => (
                  <div className="row" key={k}>
                    <b>{k}</b>
                    <span>
                      {n} · {s}s<small>{info[i]}</small>
                    </span>
                  </div>
                ))}
                <p>Spend gold at the basket (B). Press P to pause.</p>
              </>
            )}
            {view === "pause" && (
              <>
                <p>
                  Wave {g.wave} · {clock(g.time)} · Level {g.level}
                </p>
                <Button onClick={() => change("help")}>How to play</Button>
                <Button
                  onClick={() => {
                    pick(choice, lane);
                    change("pick");
                  }}
                >
                  Change hero and reset
                </Button>
                <Button onClick={() => start(true)}>
                  <RotateCcw />
                  Restart match
                </Button>
              </>
            )}
            {view === "result" && (
              <Button
                onClick={() => {
                  pick(choice, lane);
                  change("pick");
                }}
              >
                Choose another hero
              </Button>
            )}
            {view === "result" && (
              <>
                <p>
                  {g.end === "Victory"
                    ? "The red core has fallen!"
                    : "The blue core has fallen."}
                </p>
                <p>
                  {clock(g.time)} · {g.kills} kills · {g.deaths} deaths · Level{" "}
                  {g.level}
                </p>
              </>
            )}
            <Button
              variant="reward"
              onClick={() =>
                view === "pick"
                  ? start()
                  : view === "result"
                    ? start(true)
                    : back()
              }
            >
              {view === "pick"
                ? "Enter battle"
                : view === "result"
                  ? "Play again"
                  : g.started
                    ? "Resume battle"
                    : "Back"}
            </Button>
          </div>
        </GameShellOverlay>
      </GameShell>
    </GoozzSoundProvider>
  );
}
