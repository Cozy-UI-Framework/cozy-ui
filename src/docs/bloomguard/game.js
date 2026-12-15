export const clamp = (v, a, b) => Math.max(a, Math.min(b, v)),
  dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
export const abilities = [
  ["Q", "Starfall", 4],
  ["F", "Leaf rush", 6],
  ["E", "Bloom", 10],
  ["R", "Sunburst", 22],
];
export const roster = [
  {
    name: "Kiko",
    role: "Fox mage",
    color: "#f48632",
    hp: 340,
    range: 5,
    damage: 26,
    speed: 5.6,
    power: 1.3,
    heal: 105,
    dash: 4,
    perk: "30% stronger spells",
  },
  {
    name: "Moss",
    role: "Guardian",
    color: "#59ad81",
    hp: 490,
    range: 3.6,
    damage: 31,
    speed: 5,
    power: 0.95,
    heal: 175,
    dash: 4,
    perk: "490 HP · empowered healing",
  },
  {
    name: "Luma",
    role: "Ranger",
    color: "#bd89ff",
    hp: 290,
    range: 6.2,
    damage: 36,
    speed: 6.3,
    power: 0.9,
    heal: 85,
    dash: 6,
    perk: "Long shots · extended dash",
  },
];
export const lanes = ["Top", "Mid", "Bot"];
export const laneZ = (lane, x) =>
  14 * (lane - 1) * clamp((24 - Math.abs(x)) / 9, 0, 1);
export function match(event = () => {}, choice = 0, lane = 1) {
  const hero = roster[choice];
  const g = {
    units: [],
    time: 0,
    score: [0, 0],
    gold: 90,
    level: 1,
    xp: 0,
    kills: 0,
    deaths: 0,
    gear: [0, 0, 0],
    cd: [0, 0, 0, 0],
    vector: [0, 0],
    wave: 0,
  };
  let id = 0;
  const add = (team, type, x, z, hp, range, damage, speed, name) => {
    const u = {
      id: id++,
      team,
      type,
      x,
      z,
      hp,
      max: hp,
      damage,
      range,
      speed,
      name,
      cd: 0,
      face: team ? -1 : 1,
      walk: 0,
      hit: 0,
      attack: 0,
    };
    g.units.push(u);
    return u;
  };
  for (const team of [0, 1]) {
    const f = team ? -1 : 1;
    add(team, "core", -24 * f, 0, 1180, 5, 32, 0);
    const allies = roster.filter((h) => h !== hero);
    for (const j of [0, 1, 2]) {
      const z = laneZ(j, 0);
      add(team, "tower", -10 * f, z - 1.8, 760, 6.4, 36, 0).lane = j;
      const player = !team && j === lane;
      const name = team
        ? ["Pip", "Ember", "Frost"][j]
        : player
          ? hero.name
          : allies.shift().name;
      const unit = add(
        team,
        "hero",
        -6 * f,
        z + 1,
        player ? hero.hp : 310,
        player ? hero.range : 4.7,
        player ? hero.damage : 23,
        player ? hero.speed : 3.4,
        name,
      );
      unit.lane = j;
      if (player) {
        g.p = unit;
        unit.player = true;
      }
    }
  }
  const p = g.p;
  g.hero = hero;
  g.towers = (team) =>
    g.units.filter((u) => u.team === team && u.type === "tower" && u.hp > 0)
      .length;
  g.travel = (j) => {
    if (p.hp && g.started) g.dest = { x: clamp(p.x, -15, 15), z: laneZ(j, 0) };
  };
  function wave(initial = false) {
    g.wave++;
    if (g.wave === 12) event("overtime", p);
    for (const u of g.units)
      if (u.type === "hero" && u !== p) {
        u.damage += 1.4;
        u.max += 12;
        if (u.hp > 0) u.hp += 12;
      }
    for (let t of [0, 1])
      for (const j of [0, 1, 2])
        for (let i = 0; i < 3; i++)
          add(
            t,
            "creep",
            (t ? 1 : -1) * ((initial ? 2.3 : 21) + i * 0.72),
            laneZ(j, initial ? 0 : 21) + [-0.9, 0.9, 0][i],
            76 + g.wave * 5 + (i === 0 && g.wave % 3 === 0 ? 140 : 0),
            1.65,
            10 + g.wave * 1.35,
            2.35,
          ).lane = j;
  }
  wave(true);
  const alive = (u) => u.hp > 0;
  const shielded = (u) => u.type === "core" && g.towers(u.team) === 3;
  const targets = (u) =>
    g.units
      .filter((v) => alive(v) && u.team !== v.team && !shielded(v))
      .sort((a, b) => dist(a, u) - dist(b, u));
  function earn(c, x) {
    g.gold += c;
    g.xp += x;
    if (g.xp >= 100) {
      g.level++;
      g.xp -= 100;
      p.max += 24;
      p.hp += 24;
      p.damage += 3;
      event("level", p);
    }
  }
  function hurt(u, a, n) {
    if (!alive(u) || shielded(u)) return;
    u.hp = Math.max(0, u.hp - n);
    u.hit = 0.13;
    if (u.hp) return;
    event("pop", u);
    if (u.type === "hero") {
      u.respawn = 7 + Math.min(7, g.time / 30);
      g.score[a.team]++;
      if (a === p) g.kills++;
      if (u === p) {
        g.deaths++;
        g.dest = null;
      }
    }
    if (u.type === "core") {
      g.end = a.team === 0 ? "Victory" : "Defeat";
      event(g.end, u);
      return;
    }
    if (u.type === "tower") event("tower", u);
    if (a.type && u.team && alive(p) && (dist(u, p) < 10 || a === p))
      earn(u.type === "creep" ? 15 : 85, u.type === "creep" ? 13 : 55);
  }
  g.cast = (i) => {
    if (g.cd[i] > 0 || !alive(p) || g.end) return;
    let enemies = targets(p),
      v =
        enemies.find((a) => a.type === "hero" && dist(a, p) < 7.8) ||
        enemies[0];
    const power = 1 + 0.09 * (g.level - 1) + 0.15 * g.gear[2];
    if (i === 0 || i === 3) {
      let r = i ? 4.8 : 2.25;
      if (!v || dist(v, p) > (i ? 9 : 8)) {
        event("range", p);
        return;
      }
      event(i ? "sun" : "star", v, p, r);
      for (let a of enemies)
        if (dist(a, v) <= r)
          hurt(
            a,
            p,
            (i ? 138 : 65) * hero.power * power * (a.speed ? 1 : 0.62),
          );
    } else if (i === 1) {
      let [x, z] = g.vector;
      if (!x && !z) {
        x = g.dest ? g.dest.x - p.x : p.face;
        z = g.dest ? g.dest.z - p.z : 0;
      }
      let d = Math.hypot(x, z) || 1;
      const before = { ...p };
      p.x = clamp(p.x + (hero.dash * x) / d, -25, 25);
      p.z = clamp(p.z + (hero.dash * z) / d, -17, 17);
      g.dest = null;
      event("dash", p, before, 2);
      for (let a of enemies) if (dist(a, p) < 2.7) hurt(a, p, 55 * power);
    } else {
      for (let a of g.units)
        if (!a.team && alive(a) && a.speed && dist(a, p) < 5)
          a.hp = Math.min(a.max, a.hp + hero.heal * power);
      event("heal", p, p, 5);
    }
    g.cd[i] = abilities[i][2];
  };
  g.buy = (i) => {
    let cost = 100 + g.gear[i] * 60;
    if (g.gold < cost || g.gear[i] >= 4) return;
    g.gold -= cost;
    g.gear[i]++;
    if (!i) p.damage += 9;
    if (i === 1) {
      p.max += 85;
      if (alive(p)) p.hp += 85;
    }
    event("buy", p);
  };
  function move(u, x, z, dt) {
    const d = Math.hypot(x, z);
    if (!d) return;
    let step = Math.min(d, dt * u.speed);
    u.x = clamp(u.x + (x / d) * step, -25, 25);
    u.z = clamp(u.z + (z / d) * step, -17, 17);
    u.walk += step * 2;
    if (Math.abs(x) > 0.1) u.face = Math.sign(x);
  }
  g.step = (dt) => {
    if (g.end) return;
    g.time += dt;
    if (g.time >= g.wave * 11) wave();
    g.cd = g.cd.map((t) => Math.max(0, t - dt));
    for (let u of g.units) {
      if (g.end) break;
      const f = u.team ? -1 : 1;
      if (g.wave >= 12 && !u.speed && alive(u) && !shielded(u)) {
        hurt(u, { team: 1 - u.team }, (g.wave - 11) * dt * 4);
        if (g.end) break;
      }
      if (!alive(u)) {
        if (u.type === "hero" && (u.respawn -= dt) <= 0) {
          u.hp = u.max;
          u.x = -22 * f;
          u.z = laneZ(u.lane, u.x);
          event("back", u);
        }
        continue;
      }
      u.hit = Math.max(0, u.hit - dt);
      u.cd -= dt;
      u.attack = Math.max(0, u.attack - dt);
      if (g.wave < 12 && u.type === "hero" && u.x * f < -19)
        u.hp = Math.min(u.max, u.hp + 52 * dt);
      // Lane units follow their own route unless a hostile is close enough to engage.
      const list =
        u === p
          ? targets(u)
          : g.units
              .filter(
                (a) =>
                  a.team !== u.team &&
                  a.hp > 0 &&
                  !shielded(a) &&
                  dist(u, a) <= Math.max(u.range, 6.6),
              )
              .sort((a, b) => dist(a, u) - dist(b, u));
      let v = list[0];
      if (u !== p && u.speed && !v) {
        const next = clamp(u.x + f * 2, -24, 24);
        move(u, next - u.x, laneZ(u.lane, next) - u.z, dt);
        continue;
      }
      if (!v && u !== p) continue;
      if (!u.speed)
        v = list.find((a) => a.type === "creep" && dist(a, u) <= u.range) || v;
      if (u === p) {
        let [x, z] = g.vector;
        if (x || z) {
          move(p, x, z, dt);
          g.dest = null;
        } else if (g.dest) {
          move(p, g.dest.x - p.x, g.dest.z - p.z, dt);
          if (dist(p, g.dest) < 0.1) g.dest = null;
        }
        if (
          g.focus &&
          alive(g.focus) &&
          !shielded(g.focus) &&
          dist(g.focus, p) <= p.range
        )
          v = g.focus;
      } else if (u.speed) {
        if (
          g.wave < 12 &&
          u.type === "hero" &&
          u.hp < u.max * 0.22 &&
          u.x * f > -21
        )
          move(u, -f * 4, laneZ(u.lane, u.x - 4 * f) - u.z, dt);
        else if (dist(u, v) > u.range * 0.95) move(u, v.x - u.x, v.z - u.z, dt);
      }
      if (v && dist(u, v) <= u.range && u.cd <= 0) {
        u.face = Math.sign(v.x - u.x) || f;
        u.cd = u === p ? 0.65 : u.speed ? 0.95 : 0.85;
        u.attack = 0.22;
        event("shot", v, u);
        hurt(v, u, u.damage);
      }
    }
    g.units = g.units.filter((u) => alive(u) || u.type !== "creep");
    for (const u of g.units)
      if (u.speed && alive(u))
        for (const v of g.units) {
          if (v === u || !alive(v)) continue;
          const d = dist(u, v),
            r = !v.speed ? 1.55 : v.type === "hero" ? 0.98 : 0.76;
          if (d < r) {
            const a = (r - d) * Math.min(1, dt * 7);
            u.x = clamp(u.x + (a * (u.x - v.x)) / (d || 1), -25, 25);
            u.z = clamp(u.z + (a * (d ? u.z - v.z : 1)) / (d || 1), -17, 17);
          }
        }
  };
  return g;
}
