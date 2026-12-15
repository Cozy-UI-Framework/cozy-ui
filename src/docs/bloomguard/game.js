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
export const brush = [-1, 1].flatMap((f) =>
  [-1, 1].map((k) => ({ x: 4 * f, z: 6 * k })),
);
const cover = (u) => brush.find((b) => dist(b, u) < 1.85);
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
    assists: 0,
    points: 0,
    ranks: [1, 1, 1, 1],
    buff: 0,
    recall: 0,
    priority: "auto",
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
  for (const team of [0, 1])
    for (const j of [0, 2]) {
      const u = add(
        team,
        "hero",
        team ? 8 : -8,
        laneZ(j, 0) - 1,
        265,
        4,
        16,
        3.65,
        (team ? ["Ivy", "Ash"] : ["Pico", "Nori"])[j / 2],
      );
      u.lane = j;
      u.roamer = true;
    }
  for (const [x, z] of [
    [-10, 7],
    [10, -7],
    [0, -7],
    [0, 7],
  ]) {
    const boss = !x && z > 0;
    const camp = add(
      2,
      "camp",
      x,
      z,
      boss ? 630 : 210,
      4,
      boss ? 26 : 12,
      0.01,
      boss ? "Lotus King" : "Wisp",
    );
    camp.boss = boss;
  }
  const p = g.p;
  g.sees = (team, u) =>
    u.team === team ||
    !u.speed ||
    g.units.some(
      (a) =>
        a.team === team &&
        a.hp &&
        dist(a, u) < (a.type === "creep" ? 7 : 10) &&
        (!cover(u) || cover(u) === cover(a) || dist(a, u) < 2),
    );
  g.visible = (u) => !g.started || g.sees(0, u);
  g.upgrade = (i) => {
    if (g.points && g.ranks[i] < 5) {
      g.ranks[i]++;
      g.points--;
      event("level", p);
    }
  };
  g.home = () => {
    if (p.hp && !g.recall) {
      g.recall = 3;
      g.dest = null;
    }
  };
  g.attack = (priority = "auto") => {
    g.priority = priority;
    const list = targets(p).filter((a) => dist(a, p) < 10);
    g.focus = list.find((a) => a.type === priority) || list[0];
    if (g.focus && dist(g.focus, p) > p.range)
      g.dest = { x: g.focus.x, z: g.focus.z };
  };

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
      .filter(
        (v) =>
          alive(v) && u.team !== v.team && !shielded(v) && g.sees(u.team, v),
      )
      .sort((a, b) => dist(a, u) - dist(b, u));
  function earn(c, x) {
    g.gold += c;
    g.xp += x;
    if (g.xp >= 100) {
      g.level++;
      if (g.ranks.reduce((a, b) => a + b, 0) + g.points < 20) g.points++;
      g.xp -= 100;
      p.max += 24;
      p.hp += 24;
      p.damage += 3;
      event("level", p);
    }
  }
  function hurt(u, a, n) {
    if (g.end || !alive(u) || shielded(u)) return;
    if (u === p) g.recall = 0;
    if (a === p) u.tag = g.time;
    if (u.type === "camp") u.aggro = a;
    u.hp = Math.max(0, u.hp - n);
    u.hit = 0.13;
    if (u.hp) return;
    event("pop", u);
    if (u.type === "hero") {
      u.respawn = 7 + Math.min(7, g.time / 30);
      if (a.team < 2) g.score[a.team]++;
      if (a !== p && u.team === 1 && g.time - u.tag < 7) g.assists++;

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
    if (u.type === "camp") {
      u.respawn = u.boss ? 55 : 30;
      if (u.boss) {
        for (const h of g.units)
          if (h.team === a.team && h.type === "hero") h.bless = 25;
      } else a.bless = 16;
      if (a === p || u.boss) event("buff", a);
    }
    if (u.type === "tower") event("tower", u);
    if (a.type && u.team && alive(p) && (dist(u, p) < 10 || a === p))
      earn(u.type === "creep" ? 15 : 85, u.type === "creep" ? 13 : 55);
  }
  g.cast = (i, aim) => {
    if (g.cd[i] > 0 || !alive(p) || g.end) return;
    g.recall = 0;
    let enemies = targets(p),
      v =
        enemies.find((a) => a.type === "hero" && dist(a, p) < 7.8) ||
        enemies[0];
    if (aim) {
      const d = Math.hypot(aim.x, aim.z) || 1,
        scale = Math.min(1, (i === 3 ? 9 : 8) / d);
      v = { x: p.x + aim.x * scale, z: p.z + aim.z * scale };
    } else if (enemies.includes(g.focus) && dist(g.focus, p) < 8) v = g.focus;
    const power =
      1 + 0.22 * (g.ranks[i] - 1) + 0.09 * (g.level - 1) + 0.15 * g.gear[2];
    if (i === 0 || i === 3) {
      let r = i ? 4.8 : 2.25;
      if (!v || dist(v, p) > (i ? 9.001 : 8.001)) {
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
      let [x, z] = aim ? [aim.x, aim.z] : g.vector;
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
    p.cast = 0.35;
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
    if (g.recall) {
      if (g.vector.some(Boolean) || g.dest) g.recall = 0;
      else if ((g.recall = Math.max(0, g.recall - dt)) === 0) {
        p.x = -23;
        p.z = 0;
        g.focus = null;
        event("back", p);
      }
    }
    p.cast = Math.max(0, (p.cast || 0) - dt);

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
        if (["hero", "camp"].includes(u.type) && (u.respawn -= dt) <= 0) {
          u.hp = u.max;
          if (u.type === "camp") {
            u.aggro = null;
            continue;
          }
          u.x = -22 * f;
          u.z = laneZ(u.lane, u.x);
          event("back", u);
        }
        continue;
      }
      u.bless = Math.max(0, (u.bless || 0) - dt);
      u.hit = Math.max(0, u.hit - dt);
      u.cd -= dt;
      u.attack = Math.max(0, u.attack - dt);
      if (g.wave < 12 && u.type === "hero" && u.x * f < -19)
        u.hp = Math.min(u.max, u.hp + 52 * dt);
      // Lane units follow their own route unless a hostile is close enough to engage.
      const list =
        u.type === "camp"
          ? [u.aggro].filter((a) => a && alive(a) && dist(a, u) <= u.range)
          : u === p
            ? targets(u)
            : g.units
                .filter(
                  (a) =>
                    a.team !== u.team &&
                    a.hp > 0 &&
                    !shielded(a) &&
                    dist(u, a) <= Math.max(u.range, 6.6) &&
                    (a.type !== "camp" || (u.roamer && dist(a, u) < 4)) &&
                    g.sees(u.team, a),
                )
                .sort((a, b) => dist(a, u) - dist(b, u));
      let v = list[0];
      if (u.type === "camp" && !v) continue;
      if (u === p) {
        if (g.recall) continue;
        if (!list.includes(g.focus)) g.focus = null;
        v =
          list.find((a) => a.type === g.priority && dist(a, p) <= p.range) ||
          list.find((a) => a.type !== "camp" || a === g.focus || a.aggro === p);
      }

      if (u !== p && u.speed && !v) {
        if (u.roamer && g.ping && u.team === 0 && g.ping.until > g.time) {
          move(u, g.ping.x - u.x, g.ping.z - u.z, dt);
          continue;
        }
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
      } else if (u.speed && u.type !== "camp") {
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
        hurt(v, u, u.damage * (u.bless ? 1.4 : 1));
      }
    }
    g.units = g.units.filter((u) => alive(u) || u.type !== "creep");
    for (const u of g.units)
      if (u.speed && u.type !== "camp" && alive(u))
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
