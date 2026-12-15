import { software } from "./cpu";
import * as T from "three";
import { clamp, laneZ, roster, brush } from "./game";
const tau = 2 * Math.PI;
export function scene(canvas) {
  const terrain = new T.Group();
  const gl = canvas.getContext("webgl2", {
    antialias: true,
    alpha: false,
    failIfMajorPerformanceCaveat: true,
  });
  const renderer = gl
    ? new T.WebGLRenderer({ canvas, context: gl, antialias: true })
    : software(canvas, terrain);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
  const world = new T.Scene(),
    cam = new T.OrthographicCamera(-16, 16, 9, -9, 0.1, 150);
  world.background = new T.Color(0xaadcd9);
  world.add(new T.HemisphereLight(0xfff9ec, 0xffdeb4, 1.65));
  let sun = new T.DirectionalLight(0xfff1ce, 2.05);
  sun.position.set(-9, 18, 7);
  world.add(sun);
  let seed = 1281;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647,
    pick = (a) => a[Math.floor(rand() * a.length)];
  const geo = {
    box: new T.BoxGeometry(),
    ball: new T.DodecahedronGeometry(0.5),
    soft: new T.IcosahedronGeometry(0.5, 1),
    cone: new T.ConeGeometry(0.5, 1, 8),
    tube: new T.CylinderGeometry(0.5, 0.5, 1, 12),
    gem: new T.OctahedronGeometry(0.5),
    ring: new T.TorusGeometry(0.5, 0.025, 6, 40),
    roof: new T.CylinderGeometry(0.24, 0.5, 1, 8),
  };
  const materials = {},
    base = new T.MeshStandardMaterial({ flatShading: true, roughness: 0.85 });
  const group = (parent, x = 0, y = 0, z = 0) => {
    const o = new T.Group();
    parent.add(o);
    o.position.set(x, y, z);
    return o;
  };
  function shape(par, k, c, x, y, z, w, h = w, d = w, rz = 0) {
    let mat = (materials[c] ??=
      c[0] === "!"
        ? new T.MeshBasicMaterial({ color: c.slice(1) })
        : new T.MeshStandardMaterial({ color: c, flatShading: true }));
    const o = new T.Mesh(geo[k], mat);
    o.position.set(x, y, z);
    o.scale.set(w, h, d);
    o.rotation.z = rz;
    par.add(o);
    return o;
  }
  function batch(parent) {
    parent.updateMatrixWorld(true);
    let sets = {};
    parent.traverse((o) => {
      if (o.isMesh) {
        let key = o.geometry.id + (o.material.isMeshBasicMaterial ? "u" : "s");
        (sets[key] ??= []).push(o);
      }
    });
    const inv = parent.matrixWorld.clone().invert();
    parent.clear();
    for (let list of Object.values(sets)) {
      const m = new T.InstancedMesh(
        list[0].geometry,
        list[0].material.isMeshBasicMaterial ? plain : base,
        list.length,
      );
      list.forEach((o, i) => {
        m.setMatrixAt(i, inv.clone().multiply(o.matrixWorld));
        m.setColorAt(i, o.material.color);
      });
      parent.add(m);
    }
  }
  const plain = new T.MeshBasicMaterial();
  const land = terrain;
  world.add(land);
  const put = (...a) => shape(land, ...a);
  const greens = ["#81bb52", "#95c94d", "#5aa654", "#448f55", "#65b050"],
    rose = ["#f78783", "#fba095", "#ffb6a1", "#ff8076"],
    stone = ["#b7b09b", "#928f85", "#d0c4ab"],
    wood = "#814b37",
    gold = "#ffb53a",
    cream = "#ffebbf",
    dark = "#473447";
  put("box", "#48c8c6", 0, -0.51, 0, 100, 0.45, 70);
  for (let f of [-1, 1]) {
    put("box", "#90c45b", f * 24.5, -0.68, 0, 42, 1.32, 64);
    for (let i = 0; i < 57; i++) {
      let z = i * 0.87 - 24;
      put("ball", pick(stone), f * 3.55, -0.48, z, 1.3, 0.99, 1.6);
      if (Math.abs(z) > 4.5)
        put("ball", pick(greens), f * 3.9, -0.2, z, 1.4, 0.65, 1.6);
    }
  }
  for (const lane of [0, 1, 2]) {
    const put = (k, c, x, y, z, ...rest) =>
      shape(land, k, c, x, y, z + laneZ(lane, x), ...rest);
    for (const f of [-1, 1]) {
      for (let i = 0; i < 32; i++) {
        const x = f * (3.7 + i * 0.7);
        put("box", "#edc083", x, -0.065, 0, 0.72, 0.15, 8.45);
      }
      for (let j = 0; j < 8; j++)
        for (let i = 0; i < 24; i++) {
          let x = f * (4 + i * 1.45 + rand() * 0.3),
            z = j * 1.02 - 3.6 + rand() * 0.2;
          put(
            "tube",
            pick(["#f0ce91", "#eec687", "#f4d799", "#edc585"]),
            x,
            0.015,
            z,
            1.85,
            0.02,
            1.28,
          ).rotation.y = rand();
        }
      for (let k of [-1, 1])
        for (let i = 0; i < 23; i++) {
          let x = f * (3.85 + i * 0.65),
            z = k * (4.36 + rand() * 0.58);
          put(
            "ball",
            pick(["#97c15b", "#a5c75a", "#b6ce66"]),
            x,
            0.015,
            z,
            1.45,
            0.14,
            1.16,
          );
          for (let j = 0; j < 4; j++)
            put(
              "cone",
              pick(greens),
              x + rand() * 0.5,
              0.13,
              z + k * 0.32,
              0.13,
              0.22 + rand() * 0.34,
              0.16,
              rand() - 0.5,
            );
          if (rand() < 0.57)
            for (let j = 0; j < 3; j++)
              put(
                "ball",
                pick(["#fff3c0", "#ffac47", "#fffde6", "#ff8887"]),
                x + rand() * 0.65,
                0.28,
                z + k * (0.45 + rand()),
                0.15 + rand() * 0.13,
              );
        }
    }
    for (let i = 0; i < 18; i++) {
      let x = i * 0.455 - 3.86;
      put(
        "box",
        pick(["#b46a46", "#cc8453", "#d08c55", "#db9860"]),
        x,
        0.025,
        0,
        0.44,
        0.11,
        8.9 + rand() * 0.2,
      );
      for (let f of [-1, 1]) put("tube", wood, x, 0.09, 3.85 * f, 0.09, 0.03);
    }
    for (let f of [-1, 1]) {
      put("box", wood, 0, 0.13, 4.35 * f, 8.6, 0.22, 0.19);
      for (let x of [-4, -2, 0, 2, 4]) {
        let z = 4.4 * f;
        put("tube", wood, x, 0.4, z, 0.36, 1.13);
        put("tube", gold, x, 0.79, z, 0.39, 0.12);
        put("roof", "#593e38", x, 1, z, 0.53, 0.19);
        if (Math.abs(x) === 4) {
          put("tube", "!#fff09b", x, 1.31, z, 0.48, 0.53);
          put("roof", "#82413f", x, 1.72, z, 0.86, 0.34);
          put("ball", gold, x, 1.99, z, 0.21);
        }
      }
    }
  }
  function tree(x, z, h, pink) {
    put("tube", "#588c4a", x + 0.27, 0.011, z - 0.23, h * 0.91, 0.04, h * 0.58);
    put("tube", wood, x, h * 0.26, z, h * 0.18, h * 0.58);
    if (pink) {
      for (let i = -1; i < 2; i++) {
        put(
          "tube",
          wood,
          x + i * 0.15 * h,
          h * 0.47,
          z,
          h * 0.09,
          h * 0.5,
          h * 0.09,
          -i * 0.7,
        );
        put(
          "ball",
          pick(rose),
          x + i * h * 0.27,
          h * (i ? 0.63 : 0.85),
          z + rand() * 0.6,
          h * 0.74,
          h * 0.58,
          h * 0.69,
        );
        put(
          "ball",
          pick(rose),
          x + i * h * 0.29,
          h * (i ? 0.76 : 0.94),
          z + 0.32,
          h * 0.44,
          h * 0.39,
          h * 0.54,
        );
      }
    } else
      for (let i = 0; i < 3; i++)
        put(
          "cone",
          ["#237562", "#339064", "#56ad62"][i],
          x,
          h * (0.46 + i * 0.21),
          z,
          h * (0.8 - i * 0.135),
          h * 0.64,
        );
  }
  for (let f of [-1, 1])
    for (let k of [-1, 1]) {
      for (let i = 0; i < 110; i++) {
        let x = f * (4.6 + rand() * 33),
          z = k * (19 + rand() * 12);
        if (i < 38 && Math.abs(z) > (k > 0 ? 9 : 7))
          tree(x, z, 2.4 + rand() * 3.1, i % 4 === 0);
        else
          put(
            "ball",
            i % 5 ? pick(greens) : pick(stone),
            x,
            0.24,
            z,
            1 + rand() * 2,
            0.6 + rand() * 1.4,
            1 + rand() * 1.3,
          );
      }
      tree(f * 7.6, k * 7, 2.9, true);
      tree(f * 13.3, k * 7, 3.2, true);
      for (let j = 0; j < 25; j++)
        put(
          "ball",
          pick(greens),
          f * (4 + rand() * 12),
          0.2,
          k * (5.6 + rand() * 2.6),
          1.2,
          0.6,
          1.1,
        );
      for (let x of [7.8, 15]) {
        let z = k * 5.6;
        put("tube", wood, x * f, 1.3, z, 0.13, 2.6);
        put("ball", gold, x * f, 2.68, z, 0.26);
        put(
          "box",
          f < 0 ? "#168ed2" : "#db4457",
          x * f + 0.49,
          2.13,
          z,
          1,
          0.86,
          0.08,
        );
        put("gem", cream, x * f + 0.49, 2.15, z + 0.06, 0.39, 0.5, 0.09);
      }
    }
  for (let i = 0; i < 110; i++) {
    let z = (rand() > 0.5 ? 1 : -1) * (5 + rand() * 11);
    put(
      "tube",
      "#66dcd0",
      rand() * 6 - 3,
      -0.278,
      z,
      rand() * 1.5,
      0.025,
      0.19,
    );
    if (i % 5 === 0) {
      let x = rand() * 4 - 2;
      put("tube", "#59ab6e", x, -0.21, z, 0.68, 0.08);
      put("ball", "#ffbdc8", x, -0.08, z, 0.31);
    }
  }
  for (const patch of brush)
    for (let i = 0; i < 34; i++) {
      const a = i * 2.4,
        r = 1.65 * Math.sqrt(i / 34);
      shape(
        land,
        "cone",
        ["#427953", "#8bce60", "#54a25d"][i % 3],
        patch.x + r * Math.cos(a),
        0.55,
        patch.z + r * Math.sin(a),
        0.52,
        1.25 + rand() * 0.65,
        0.52,
        0.25 * Math.cos(a),
      );
    }
  batch(land);
  const team = ["#208bda", "#e94e5f", "#a16de1"],
    light = ["!#75faff", "!#ff9287", "!#fff3a7"],
    shadowMat = new T.MeshBasicMaterial({
      transparent: true,
      opacity: 0.26,
      color: "#45262a",
      depthWrite: false,
    });
  function model(u) {
    let root = group(world),
      body = group(root),
      c = team[u.team],
      l = light[u.team],
      b = (...args) => shape(body, ...args);
    let shadow = new T.Mesh(geo.tube, shadowMat);
    root.add(shadow);
    shadow.position.set(0.1, 0.01, 0);
    let size = u.speed
      ? u.type === "hero"
        ? 1.43
        : 0.95
      : u.type === "core"
        ? 4
        : 3.2;
    shadow.scale.set(size, 0.016, size * 0.76);
    if (!u.speed) {
      let core = u.type === "core";
      for (let i = 0; i < 4; i++)
        b(
          "tube",
          [dark, "#92848b", cream, gold][i],
          0,
          0.14 + i * 0.28,
          0,
          3 - i * 0.23,
          0.3,
        );
      for (let i = 0; i < 8; i++) {
        let a = (i * tau) / 8;
        b(
          "box",
          cream,
          Math.cos(a) * 0.93,
          1.6,
          Math.sin(a) * 0.93,
          0.56,
          1.22,
          0.52,
        ).rotation.y = -a;
      }
      b("tube", c, 0, 1.88, 0, 2.48, 0.41);
      b("tube", gold, 0, 2.19, 0, 2.67, 0.22);
      for (let i = 0; i < 6; i++) {
        let a = (i * tau) / 6;
        b(
          "roof",
          cream,
          Math.cos(a) * 1.11,
          2.48,
          Math.sin(a) * 1.11,
          0.56,
          0.54,
        );
      }
      b("tube", dark, 0, 2.42, 0, 1.89, 0.19);
      b("gem", c, 0, 1.86, 1.29, 0.79, 1.09, 0.23);
      b("gem", l, 0, 1.9, 1.42, 0.41, 0.57, 0.12);
      if (core) body.scale.set(1.24, 1.1, 1.24);
      root.crystal = shape(
        root,
        "gem",
        c,
        0,
        3.5,
        0,
        core ? 2 : 1.35,
        core ? 3.1 : 2.1,
        core ? 2 : 1.35,
      );
      shape(root.crystal, "gem", l, 0, 0.09, 0.22, 0.47, 0.51, 0.53);
      shape(
        root,
        "ring",
        gold,
        0,
        3.43,
        0,
        core ? 2.9 : 1.88,
        core ? 2.9 : 1.88,
        1,
      ).rotation.x = 1.22;
    } else {
      let hero = u.type === "hero",
        fur =
          roster.find((h) => h.name === u.name)?.color ||
          {
            Pip: "#9755bb",
            Ember: "#eb6265",
            Frost: "#539ace",
            Ivy: "#73ae77",
            Ash: "#99657b",
            Pico: "#58c3c5",
            Nori: "#de83a1",
          }[u.name];
      for (let f of [-1, 1])
        b("ball", dark, f * 0.24, 0.19, 0, 0.39, 0.38, 0.54);
      b("roof", c, 0, 0.56, 0, 0.99, 0.83);
      b("tube", gold, 0, 0.74, 0, 1, 0.17);
      if (hero) {
        b("soft", fur, 0, 1.36, 0, 1.49, 1.26, 1.26);
        for (let f of [-1, 1]) {
          b("cone", fur, f * 0.49, 1.95, 0, 0.63, 0.88, 0.5, -f * 0.24);
          b("cone", dark, f * 0.51, 2, 0.12, 0.32, 0.49, 0.35, -f * 0.24);
          b("soft", cream, f * 0.23, 1.21, 0.42, 0.79, 0.63, 0.49);
          b("soft", dark, f * 0.29, 1.43, 0.59, 0.16, 0.23, 0.14);
          b("ball", "!#ffffff", f * 0.29 - 0.02, 1.47, 0.66, 0.052);
          b("ball", fur, f * 0.56, 0.71, 0.12, 0.35, 0.47, 0.37);
        }
        b("gem", dark, 0, 1.25, 0.72, 0.21, 0.15, 0.12);
        b("ball", fur, -0.54, 0.56, -0.5, 0.78, 1.33, 0.69, 0.76);
        b("ball", cream, -0.94, 1, -0.5, 0.55, 0.56, 0.5);
        b("tube", wood, 0.8, 0.99, 0.22, 0.095, 1.9);
        b("gem", gold, 0.8, 2, 0.22, 0.57, 0.81, 0.43);
        b("gem", l, 0.8, 2, 0.39, 0.33, 0.52, 0.34);
        b("gem", gold, 0, 1.86, 0.47, 0.25, 0.33, 0.2);
      } else {
        b("ball", dark, 0, 1, 0, 1, 0.91, 0.9);
        b("roof", c, 0, 1.37, 0, 1.28, 0.6);
        b("tube", gold, 0, 1.13, 0, 1.3, 0.1);
        for (let f of [-1, 1])
          b("ball", l, f * 0.19, 0.99, 0.42, 0.13, 0.19, 0.12);
        b("ball", cream, 0, 1.75, 0, 0.29);
        b("gem", gold, 0.58, 0.85, 0.14, 0.33, 1, 0.2, -0.24);
        body.scale.setScalar(u.boss ? 1.5 : u.type === "camp" ? 1 : 0.69);
        if (u.boss)
          for (const f of [-1, 0, 1])
            b("gem", gold, f * 0.38, 1.89, 0, 0.4, 0.94, 0.36, f * -0.5);
      }
    }
    batch(body);
    root.body = body;
    root.kind = (u.name || u.type) + u.team;
    root.shadow = shadow;
    if (u.player) {
      root.halo = shape(root, "ring", "!#fff38b", 0, 0.04, 0, 2.18, 2.18, 1);
      root.halo.rotation.x = Math.PI / 2;
      shape(root, "cone", "!#ffdb46", 0, 3.25, 0, 0.42, 0.43, 0.42, Math.PI);
    }
    return root;
  }
  const actors = new Map(),
    fx = [],
    cursor = shape(world, "ring", "!#fff497", 0, 0.2, 0, 1, 1, 1);
  cursor.rotation.x = Math.PI / 2;
  function effect(type, u, a, r) {
    const shot = type === "shot",
      color =
        {
          heal: "!#84ff94",
          sun: "!#ffac33",
          star: "!#fff293",
          dash: "!#9fffff",
          pop: "!#fffbd7",
          level: "!#ffff9d",
        }[type] || light[a?.team || 0];
    const n = shot ? 1 : 14;
    if (r) {
      const o = shape(world, "ring", color, u.x, 0.21, u.z, 1, 1, 1);
      o.rotation.x = Math.PI / 2;
      fx.push({ o, r, t: 0, d: 0.5 });
    }
    for (let i = 0; i < n; i++) {
      let o = shape(
        world,
        shot ? "soft" : "gem",
        color,
        u.x,
        1,
        u.z,
        shot ? 0.31 : 0.17,
      );
      let angle = (i * tau) / n;
      fx.push({
        o,
        t: 0,
        d: shot ? 0.14 : 0.55 + rand() * 0.4,
        x: u.x,
        z: u.z,
        dx: Math.sin(angle) * (r || 1.55),
        dz: Math.cos(angle) * (r || 1.55),
        from: shot ? [a.x, a.speed ? 1.25 : 3.4, a.z] : null,
      });
    }
  }
  let v = new T.Vector3(),
    ray = new T.Raycaster(),
    plane = new T.Plane(new T.Vector3(0, 1, 0), -0.15);
  let w = 0,
    h = 0,
    cx = 0,
    cz = 0;
  const petals = Array.from(
    {
      length: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? 0
        : 85,
    },
    () =>
      shape(
        world,
        "ball",
        pick(["!#ffdfbd", "!#ffa0ae", "!#fff8cf"]),
        rand() * 44 - 22,
        rand() * 6,
        rand() * 19 - 9,
        0.14,
        0.065,
        0.1,
      ),
  );
  function draw(g, t, dt, labels) {
    const W = canvas.clientWidth,
      H = canvas.clientHeight;
    if (!W || !H) return;
    if (w !== W || h !== H) {
      w = W;
      h = H;
      renderer.setSize(w, h, false);
    }
    let width = clamp((18 * w) / h, 19, 39),
      height = (width * h) / w;
    cam.left = -width / 2;
    cam.right = width / 2;
    cam.top = height / 2;
    cam.bottom = -height / 2;
    cam.updateProjectionMatrix();
    cx +=
      ((g.started ? clamp(g.p.x + 3, -20, 20) : 0) - cx) *
      (1 - Math.exp(-dt * 5));
    cz +=
      ((g.started ? g.p.z : laneZ(g.p.lane, 0)) - cz) * (1 - Math.exp(-dt * 6));
    cam.position.set(cx, 29, 25 + cz);
    cam.lookAt(cx, 0, cz);
    cam.updateMatrixWorld();
    cursor.visible = !!g.dest;
    if (g.dest) {
      cursor.position.set(g.dest.x, 0.18, g.dest.z);
      cursor.scale.setScalar(1 + 0.12 * Math.sin(t * 8));
    }
    petals.forEach((o, i) => {
      o.position.x += dt * 0.6;
      o.position.y -= dt * 0.46;
      o.rotation.z = t * 2 + i;
      if (o.position.y < 0.2) {
        o.position.y = 6;
        o.position.z = cz + rand() * 19 - 9;
        o.position.x = cx + rand() * width - width / 2;
      }
    });
    for (const [u, o] of actors)
      if (!g.units.includes(u)) {
        world.remove(o);
        o.traverse((m) => {
          if (m.isInstancedMesh) m.dispose();
        });
        actors.delete(u);
      }
    labels.clearRect(0, 0, w, h);
    const scale = w / width;
    function ground(u) {
      v.set(u.x, 0.13, u.z).project(cam);
      return [((v.x + 1) * w) / 2, ((1 - v.y) * h) / 2];
    }
    function marker(u, r, color) {
      const [x, y] = ground(u);
      labels.beginPath();
      labels.ellipse(x, y, r * scale, r * scale * 0.76, 0, 0, Math.PI * 2);
      labels.fillStyle = color + "35";
      labels.fill();
      labels.strokeStyle = color;
      labels.lineWidth = 2;
      labels.stroke();
    }
    if (g.started) {
      labels.save();
      labels.fillStyle = "#1b214666";
      labels.fillRect(0, 0, w, h);
      labels.globalCompositeOperation = "destination-out";
      for (const a of g.units)
        if (!a.team && a.hp) {
          const [x, y] = ground(a),
            r = scale * (a.type === "creep" ? 7 : 10);
          labels.save();
          labels.translate(x, y);
          labels.scale(1, 0.76);
          const fade = labels.createRadialGradient(0, 0, 0.76 * r, 0, 0, r);
          fade.addColorStop(0, "black");
          fade.addColorStop(1, "transparent");
          labels.fillStyle = fade;
          labels.fillRect(-r, -r, 2 * r, 2 * r);
          labels.restore();
        }
      labels.restore();
      if (g.focus && g.focus.hp && g.visible(g.focus))
        marker(g.focus, 1.1, "#ff704e");
      if (g.ping?.until > g.time) marker(g.ping, 1 + (g.time % 1), "#ffdf63");
      if (g.recall || g.p.bless)
        marker(g.p, 1.45, g.recall ? "#83ffff" : "#ffc550");
      if (g.aim) {
        const { x, z, i } = g.aim,
          target = { x: g.p.x + x, z: g.p.z + z };
        marker(g.p, [8, g.hero.dash, 5, 9][i], "#91ddff");
        marker(target, [2.25, 2.7, 5, 4.8][i], "#fff492");
        labels.beginPath();
        labels.moveTo(...ground(g.p));
        labels.lineTo(...ground(target));
        labels.stroke();
      }
    }
    for (let u of g.units) {
      if (!actors.has(u)) actors.set(u, model(u));
      let o = actors.get(u);
      o.visible = u.hp > 0 && g.visible(u);
      if (!o.visible) continue;
      o.position.set(u.x, 0.13, u.z);
      if (o.crystal) {
        o.crystal.rotation.y = t * 1.5;
        o.crystal.position.y = 3.53 + Math.sin(t * 2) * 0.17;
      } else {
        o.body.rotation.y = u.face * (0.42 + u.attack * 2);
        o.body.rotation.z = 0.09 * Math.sin(u.walk) + u.hit * 1.6;
        o.body.position.y =
          0.06 * Math.sin(3 * t + u.id) + 0.14 * Math.abs(Math.sin(u.walk));
        o.body.position.x = u.attack * u.face;
        if (u.cast) o.body.position.y += Math.sin(u.cast * 9) * 0.6;
      }
      v.set(
        u.x,
        u.speed
          ? u.boss
            ? 3.9
            : u.type === "hero"
              ? 2.89
              : 1.72
          : u.type === "core"
            ? 5.65
            : 5.05,
        u.z,
      ).project(cam);
      let x = ((v.x + 1) * w) / 2,
        y = ((1 - v.y) * h) / 2,
        b = u.type === "creep" ? 21 : u.speed ? 51 : 69;
      if (h < 510) b *= 0.75;
      labels.fillStyle = "#352833";
      labels.beginPath();
      labels.roundRect(x - b / 2 - 2, y - 2, b + 4, 8, 4);
      labels.fill();
      labels.fillStyle = u === g.p ? "#acff64" : u.team ? "#ff6464" : "#55dafa";
      labels.fillRect(x - b / 2, y, (b * u.hp) / u.max, 4);
      if (u.name && u !== g.p) {
        labels.textAlign = "center";
        labels.font =
          "bold " + (h < 510 ? 10 : 12) + "px GoozzSansDisplay,sans-serif";
        labels.lineWidth = 3;
        labels.strokeStyle = "#402d35";
        labels.strokeText(u.name, x, y - 5);
        labels.fillStyle = "white";
        labels.fillText(u.name, x, y - 5);
      }
    }
    for (let i = fx.length - 1; i >= 0; i--) {
      const e = fx[i],
        f = (e.t += dt) / e.d;
      if (f >= 1) {
        world.remove(e.o);
        fx.splice(i, 1);
        continue;
      }
      if (e.r) e.o.scale.setScalar(e.r * 2 * Math.sqrt(f));
      else if (e.from)
        e.o.position.set(
          e.x * f + e.from[0] * (1 - f),
          1 + (e.from[1] - 1) * (1 - f) + Math.sin(f * Math.PI) * 0.48,
          e.z * f + e.from[2] * (1 - f),
        );
      else {
        e.o.position.set(
          e.x + e.dx * f,
          0.4 + Math.sin(Math.PI * f) * 2.3,
          e.z + e.dz * f,
        );
        e.o.rotation.y = t * 5;
      }
    }
    renderer.render(world, cam);
  }
  return {
    draw,
    dispose() {
      world.traverse((o) => {
        if (o.isInstancedMesh) o.dispose();
      });
      for (const resource of [
        ...Object.values(geo),
        ...Object.values(materials),
        base,
        plain,
        shadowMat,
      ])
        resource.dispose();
      renderer.dispose?.();
    },
    effect,
    point(x, y) {
      ray.setFromCamera({ x: (x / w) * 2 - 1, y: 1 - (y / h) * 2 }, cam);
      ray.ray.intersectPlane(plane, v);
      return { x: v.x, z: v.z };
    },
  };
}
