import { at, end, distance, pads, radius, type Point } from "./path";
export const machines = [
  ["Acorn", "Hits one target", 40, 24, 1],
  ["Spinner", "Sweeps nearby enemies", 60, 21, 0.72],
  ["Frost", "Slows nearby foes", 55, 8, 1.5],
  ["Thunder", "Chains to 3 foes", 95, 29, 1.7],
  ["Honey", "Roots one target", 35, 6, 2.8],
  ["Mill", "Earns 8 coins every 6s", 70, 0, 6],
  ["Shrine", "Heals nearby machines", 65, 15, 2],
] as const;
export type Tower = {
  aim: number;
  i: number;
  k: number;
  hp: number;
  level: number;
  cd: number;
  hit: number;
};
export type Mob = {
  id: number;
  s: number;
  y: number;
  k: number;
  x: number;
  hp: number;
  max: number;
  cd: number;
  slow: number;
  stop: number;
  boss: number;
  hit: number;
};
export type Run = {
  wave: number;
  score: number;
  kills: number;
  time: number;
  date: number;
  stats: number[];
};
export function tower(i: number, k: number): Tower {
  return { aim: 0, i, k, hp: 120, level: 1, cd: 0, hit: 0 };
}
export function fresh() {
  return {
    wave: 1,
    bossKilled: false,
    gold: 115,
    hp: 100,
    time: 0,
    score: 0,
    kills: 0,
    phase: "build",
    left: 0,
    total: 0,
    spawn: 0,
    serial: 0,
    shake: 0,
    towers: [tower(1, 0), tower(7, 0)],
    mobs: [] as Mob[],
    stats: machines.map(() => 0),
    bag: [1, 1, 0, 0],
    equipped: false,
    boost: 0,
    perks: [0, 0, 0, 0, 0],
    loot: 0,
    streak: 0,
    last: 0,
    shots: [] as {
      from: Point;
      to: Point;
      id: number;
      k: number;
      power: number;
      age: number;
      duration: number;
    }[],
    effects: [] as {
      from: Point;
      to: Point;
      k: number;
      t: number;
      amount?: number;
    }[],
  };
}
export type Game = ReturnType<typeof fresh>;
export function start(g: Game) {
  g.phase = "fight";
  g.bossKilled = false;
  g.total = g.left = 6 + g.wave * 2;
  g.spawn = 0;
}
export function tick(g: Game, d: number, sound: (n: number) => void) {
  if (g.phase !== "fight") return;
  g.time += d;
  g.spawn -= d;
  g.shake -= d;
  g.boost -= d;
  g.effects = g.effects.filter((a) => (a.t -= d) > 0);
  if (g.left && g.spawn <= 0) {
    const wave = g.wave,
      boss = g.left === 1 && wave % 5 === 0 ? (wave % 10 === 0 ? 2 : 1) : 0;
    const k = boss ? 2 : (g.serial + wave) % 3 === 0 ? 1 : 0;
    const hp = Math.ceil(
      (k === 1 ? 38 : 54) * 1.14 ** (wave - 1) * (boss ? boss * 4 : 1),
    );
    g.mobs.push({
      id: g.serial++,
      s: 0,
      y: at(0).y,
      x: at(0).x,
      k,
      hp,
      max: hp,
      boss,
      cd: 0,
      stop: 0,
      slow: 0,
      hit: 0,
    });
    g.left--;
    g.spawn = Math.max(0.24, 1.23 - wave * 0.064);
    if (boss) sound(3);
  }
  for (const m of g.mobs) {
    m.hit -= d;
    m.stop -= d;
    m.slow -= d;
    m.cd -= d;
    if (m.stop > 0) continue;
    m.s += d * speed(m, g.wave);
    Object.assign(m, at(m.s));
    if (m.cd <= 0 && (m.boss || m.k === 0)) {
      const target = g.towers
        .filter((a) => a.hp > 0 && distance(m, pads[a.i]) < 98)
        .sort((a, b) => distance(m, pads[a.i]) - distance(m, pads[b.i]))[0];
      if (target) {
        target.hp -= m.boss ? 26 : 3 + g.wave;
        target.hit = 0.18;
        m.cd = 1.55;
        g.effects.push({
          from: { x: m.x, y: m.y },
          to: pads[target.i],
          k: 5,
          t: 0.48,
        });
      }
    }
    if (m.s >= end) {
      g.hp = Math.max(0, g.hp - (m.boss ? 50 : 16));
      m.hp = -Infinity;
      g.shake = 0.32;
      sound(3);
    }
  }
  g.towers = g.towers.filter((a) => a.hp > 0);
  for (const a of g.towers) {
    const { k, i, level } = a;
    a.hit -= d;
    a.cd -= d * (1 + g.perks[1] * 0.12 + (g.boost > 0 ? 0.75 : 0));
    if (a.cd > 0) continue;
    const origin = pads[i];
    const targets = g.mobs
      .filter((m) => m.hp > 0 && m.x <= 982 && distance(origin, m) <= radius[k])
      .sort(
        (u, v) =>
          [
            v.s - u.s,
            u.s - v.s,
            v.hp - u.hp,
            distance(u, origin) - distance(v, origin),
          ][a.aim],
      );
    if (k === 5) {
      g.gold += 8 * level;
      sound(4);
      g.effects.push({
        from: origin,
        to: origin,
        k: 7,
        t: 0.48,
        amount: 8 * level,
      });
    } else if (k === 6) {
      for (const b of g.towers)
        if (distance(origin, pads[b.i]) <= radius[k] && b.hp < 120 * b.level) {
          const amount = Math.min(15 * level, 120 * b.level - b.hp);
          b.hp += amount;
          g.effects.push({ from: origin, to: pads[b.i], k, t: 0.48, amount });
        }
    } else {
      if (!targets.length) continue;
      const power =
        machines[k][3] *
        level *
        (1 + 0.18 * g.perks[0] + (g.equipped ? 0.2 : 0));
      if (k === 1 || k === 2)
        g.effects.push({ from: origin, to: origin, k, t: 0.48 });
      let from = origin;
      for (const m of targets.slice(0, [1, 99, 99, 3, 1][k])) {
        let duration = k === 0 || k === 4 ? distance(from, m) / 470 : 0.01;
        let to = at(m.s + speed(m, g.wave) * duration);
        if (duration > 0.01) {
          duration = distance(from, to) / 470;
          to = at(m.s + speed(m, g.wave) * duration);
        }
        g.shots.push({ from, to, id: m.id, k, power, age: 0, duration });
        if (k === 3) from = to;
      }
      sound(k === 3 ? 3 : 1);
    }
    a.cd = machines[k][4];
  }
  g.shots = g.shots.filter((shot) => {
    shot.age += d;
    if (shot.age < shot.duration) return true;
    const { from, to, id, k, power } = shot;
    const hits = g.mobs.filter(
      (m) => m.hp > 0 && distance(m, to) < (m.boss ? 39 : 23),
    );
    const m =
      hits.find((m) => m.id === id) ??
      (k === 0 || k === 4 ? hits[0] : undefined);
    if (!m) return false;
    if (k !== 1 && k !== 2)
      g.effects.push({
        from: k === 0 || k === 4 ? to : from,
        to: { x: m.x, y: m.y },
        k,
        t: 0.48,
      });
    m.hit = 0.14;
    m.hp -= power;
    if (k === 2) m.slow = 2;
    if (k === 4) m.stop = m.boss ? 0.48 : 1.65;
    if (m.hp <= 0) {
      g.kills++;
      g.stats[k]++;
      g.gold += 5 + g.perks[2] + m.boss * 25;
      g.streak = g.time - g.last < 2 ? g.streak + 1 : 1;
      g.last = g.time;
      if (m.boss) g.bossKilled = true;
      sound(10 + g.streak);
      g.score += 10 * g.wave + Math.min(10, g.streak) * 2 + m.boss * 500;
    }

    return false;
  });
  g.mobs = g.mobs.filter((m) => m.hp > 0);
  if (g.hp <= 0) g.phase = "lost";
  else if (!g.left && !g.mobs.length) {
    g.gold += 36;
    g.score += g.wave * 100;
    g.phase = "reward";
    g.effects = [];
    g.shots = [];
    g.shake = 0;
    g.loot = g.wave % 5 === 0 ? 3 : Math.floor(Math.random() * 3);
    g.bag[g.loot]++;
  }
}

function speed(m: Mob, wave: number) {
  return m.stop > 0
    ? 0
    : (m.k === 1 ? 111 : 81) * (1 + wave * 0.042) * (m.slow > 0 ? 0.42 : 1);
}
