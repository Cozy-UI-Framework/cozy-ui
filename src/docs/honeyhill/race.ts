export const drivers = [
  "Pip",
  "Mochi",
  "Clover",
  "Blue",
  "Coco",
  "Peach",
  "Nori",
  "Plum",
];
export const paints = [
  "#ff4740",
  "#ffad12",
  "#27bc81",
  "#2189ed",
  "#b56835",
  "#ff73af",
  "#1aadae",
  "#9956d9",
];
export const modes = ["Grand Prix", "Quick Race", "Time Trial"];
export const length = 780,
  wrap = (s: number) => ((s % length) + length) % length;
export const clamp = (v: number, n: number) => Math.max(-n, Math.min(v, n));
export const boxes = [88, 318, 595],
  pads = [159, 390, 688],
  ramps = [229, 507];
export const items = ["Rocket honey", "Bubble", "Pollen"];
function spline(s: number) {
  const a = (wrap(s) * Math.PI * 2) / length;
  return {
    x: 118 * Math.cos(a) + 17 * Math.cos(2 * a),
    z: 111 * Math.sin(a) + 14 * Math.sin(3 * a),
    y: 4 * Math.sin(2 * a) + 2 * Math.sin(3 * a),
  };
}
// Reparameterize the loop by distance so a constant speed stays constant in bends.
const path = Array.from({ length: length + 1 }, (_, i) => spline(i));
const distances = [0];
for (let i = 1; i <= length; i++) {
  const a = path[i - 1],
    b = path[i];
  distances.push(distances[i - 1] + Math.hypot(a.x - b.x, a.z - b.z));
}
const samples = Array.from({ length }, (_, i) => {
  const d = (i * distances[length]) / length,
    j = distances.findIndex((n) => n > d);
  return spline(
    j - 1 + (d - distances[j - 1]) / (distances[j] - distances[j - 1]),
  );
});
export function course(s: number) {
  const t = wrap(s),
    i = Math.floor(t),
    a = samples[i],
    b = samples[(i + 1) % length],
    f = t - i;
  return {
    x: a.x + (b.x - a.x) * f,
    y: a.y + (b.y - a.y) * f,
    z: a.z + (b.z - a.z) * f,
  };
}
export function heading(s: number) {
  const p = course(s - 0.5),
    q = course(s + 0.5);
  return Math.atan2(q.x - p.x, q.z - p.z);
}
export function bend(s: number) {
  return Math.sin(heading(s + 10) - heading(s - 10));
}
export type Mode = 0 | 1 | 2;
export function race(
  driver = 0,
  paint = 0,
  mode: Mode = 0,
  signal: (name: string) => void = () => {},
) {
  const cars = Array.from({ length: mode === 2 ? 1 : 8 }, (_, i) => ({
    id: (i + driver) % 8,
    color: i ? (driver + i) % 8 : paint,
    s: i ? -3 * Math.ceil(i / 2) : mode === 2 ? 0 : -14,
    x: i ? (i % 2 ? -2.5 : 2.5) : 0,
    v: 0,
    dx: 0,
    boost: 0,
    shield: 0,
    stun: 0,
    air: 0,
    vy: 0,
    finish: 0,
  }));
  const me = cars[0],
    keys = new Set<string>(),
    laps = mode === 0 ? 3 : 1;
  const g = {
    cars,
    me,
    keys,
    laps,
    mode,
    time: -3,
    charge: 0,
    tier: 0,
    item: "",
    message: "",
    ttl: 0,
    shake: 0,
    lap: 1,
    split: 0,
    last: 0,
    bestLap: Infinity,
    place: cars.length,
    done: false,
    drift: false,
  };
  function flash(msg: string) {
    g.message = msg;
    g.ttl = 0.88;
    signal(msg);
  }
  function turbo(duration: number, msg: string) {
    me.boost = Math.max(me.boost, duration);
    flash(msg);
  }
  function use() {
    if (!g.item || g.time < 0 || g.done) return;
    if (g.item === items[0]) turbo(2, "Honey rush!");
    else if (g.item === items[1]) {
      me.shield = 4;
      flash("Bubble up!");
    } else {
      const next = cars
        .filter((c) => c.s > me.s && !c.finish)
        .sort((a, b) => a.s - b.s)[0];
      if (next) {
        next.stun = 1.7;
        flash("Pollen puff!");
      } else turbo(1, "Tailwind!");
    }
    g.item = "";
  }
  function step(dt: number) {
    if (g.done) return;
    const prev = g.time;
    g.time += dt;
    if (Math.floor(prev) !== Math.floor(g.time) && g.time < 1)
      signal(g.time < 0 ? "count" : "Go!");
    if (g.time < 0) return;
    g.ttl = Math.max(0, g.ttl - dt);
    g.shake = Math.max(0, g.shake - dt);
    for (const [i, c] of cars.entries()) {
      if (c.finish) continue;
      const s = wrap(c.s),
        turn = bend(s + 6);
      const steer = Number(keys.has("d")) - Number(keys.has("a"));
      const drift = !i && keys.has("shift") && !!steer && c.v > 12;
      if (!i) {
        g.drift = drift;
        if (drift) {
          g.charge = Math.min(2, g.charge + dt);
          const tier =
            g.charge >= 1.55
              ? 3
              : g.charge >= 0.94
                ? 2
                : g.charge >= 0.42
                  ? 1
                  : 0;
          if (tier !== g.tier) signal("charge");
          g.tier = tier;
        } else if (g.charge) {
          if (g.tier)
            turbo(
              0.42 + g.tier * 0.46,
              ["", "Mini turbo", "Super turbo", "Ultra turbo"][g.tier],
            );
          g.charge = g.tier = 0;
        }
      }
      const target = i
        ? clamp((Math.sin(g.time * 0.71 + i * 3) * 3.8 - c.x) * 2, 6)
        : steer * (drift ? 8.5 : 8) -
          (steer ? 0 : c.x * 0.63) -
          clamp(turn * 13, 5) * Math.min(1, c.v / 26);
      c.dx += (target - c.dx) * (1 - Math.exp(-dt * (drift ? 4 : 9)));
      c.x += c.dx * dt;
      if (Math.abs(c.x) > 7.1) {
        c.x = clamp(c.x, 6.8);
        c.dx = -Math.sign(c.x) * 8;
        if (!c.shield && !c.air && !c.stun) {
          c.v *= 0.65;
          c.stun = 0.28;
          if (!i) {
            g.shake = 0.28;
            flash("Bump!");
          }
        }
      }
      const top = c.stun
        ? 12
        : c.boost
          ? 49
          : i
            ? 31 + i * 0.78 + 2 * Math.sin(i + g.time)
            : keys.has("s")
              ? 8
              : drift
                ? 31
                : 36;
      c.v += clamp(top - c.v, dt * (top < c.v ? 22 : 16));
      c.s += dt * c.v;
      for (const k of ["boost", "stun", "shield"] as const)
        c[k] = Math.max(0, c[k] - dt);
      const crosses = (mark: number) => s < mark && s + c.v * dt >= mark;
      for (const r of ramps)
        if (crosses(r) && Math.abs(c.x) < 3.8) {
          c.air = 0.9;
          c.vy = 8;
          if (!i) flash("Air time!");
        }
      c.vy -= 19 * dt;
      c.air = Math.max(0, c.air + c.vy * dt);
      if (!c.air) c.vy = 0;
      for (const p of pads)
        if (crosses(p) && Math.abs(c.x) < 2.8) {
          if (!i) turbo(1.05, "Boost!");
          else c.boost = 0.8;
        }
      if (!i) {
        for (const b of boxes)
          if (
            crosses(b) &&
            !g.item &&
            Math.abs(c.x - Math.round(c.x / 4) * 4) < 1.8 &&
            Math.abs(c.x) < 5.8
          ) {
            g.item =
              items[
                (boxes.indexOf(b) + g.lap - 1 + Math.round(c.x / 4) + 3) % 3
              ];
            if (mode === 2 && g.item === items[2]) g.item = items[0];
            flash(g.item);
          }
        if (c.s >= length * g.lap) {
          g.last = g.time - g.split;
          g.bestLap = Math.min(g.bestLap, g.last);
          g.split = g.time;
          if (g.lap < laps) {
            g.lap++;
            flash("Lap " + g.lap);
          }
        }
      }
      if (c.s >= laps * length) c.finish = g.time - (c.s - laps * length) / c.v;
    }
    for (let i = 1; i < cars.length; i++) {
      const c = cars[i];
      if (
        !c.finish &&
        !c.stun &&
        !me.stun &&
        Math.abs(c.s - me.s) < 2.3 &&
        Math.abs(c.x - me.x) < 1.8 &&
        Math.abs(c.air - me.air) < 0.9
      ) {
        const sign = c.x >= me.x ? 1 : -1;
        c.dx = sign * 9;
        c.stun = 0.35;
        if (!me.shield && !me.boost) {
          me.dx = -sign * 7;
          me.v *= 0.87;
          me.stun = 0.18;
        }
        g.shake = 0.19;
        flash("Bonk!");
      }
    }
    g.place =
      1 +
      cars
        .slice(1)
        .filter((c) =>
          c.finish
            ? !me.finish || c.finish < me.finish
            : !me.finish && c.s > me.s,
        ).length;
    if (me.finish) {
      g.done = true;
      flash("Finish!");
    }
  }
  return Object.assign(g, { step, use });
}
export function standings(g: Race) {
  return [...g.cars].sort((a, b) =>
    a.finish && b.finish ? a.finish - b.finish : b.s - a.s,
  );
}
export type Race = ReturnType<typeof race>;
