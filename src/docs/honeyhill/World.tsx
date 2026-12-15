import { Canvas, useFrame } from "@react-three/fiber";
import { SpatialProvider, SpatialBadge } from "@/spatial";
import { useEffect, useMemo } from "react";
import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { kart, village, point, pi, gates, mills } from "./scenery";
import { heading, ramps, wrap, standings, type Race } from "./race";

function build(g: Race) {
  const root = village(),
    cars = g.cars.map((c) => kart(c.id, c.color));
  for (const c of cars) root.add(c.group);
  const blades = mills.map((s) => {
    const hub = new T.Group();
    hub.position.copy(point(s, 19, 12));
    hub.rotation.order = "YXZ";
    hub.rotation.y = heading(s) + pi / 2;
    for (let i = 0; i < 4; i++) {
      const arm = new T.Group();
      arm.rotation.z = (i * pi) / 2;
      const sail = new T.Mesh(
        new T.BoxGeometry(1.35, 5.9, 0.25),
        new T.MeshLambertMaterial({ color: i % 2 ? "#ffe04d" : "#fff4d3" }),
      );
      sail.position.y = 3.2;
      arm.add(sail);
      hub.add(arm);
    }
    root.add(hub);
    return hub;
  });
  const podium = [1.3, 0.85, 0.45].map((height, i) => {
    const block = new T.Mesh(
      new T.BoxGeometry(3.2, height, 3.7),
      new T.MeshLambertMaterial({
        color: ["#ffb916", "#bbc8e8", "#d4845d"][i],
      }),
    );
    block.position.copy(point(4, [0, -3.4, 3.4][i], height / 2));
    root.add(block);
    return block;
  });
  const crates = gates.map((p) => {
    const m = new T.Mesh(
      new RoundedBoxGeometry(1.72, 1.72, 1.72, 2, 0.31),
      new T.MeshStandardMaterial({ color: "#14d5da", emissive: "#026576" }),
    );
    m.position.copy(p);
    root.add(m);
    for (let i = 0; i < 4; i++) {
      const dot = new T.Mesh(
        new T.OctahedronGeometry(0.48),
        new T.MeshBasicMaterial({ color: "#fff68c" }),
      );
      dot.position.set(
        Math.sin((i * pi) / 2) * 0.87,
        0,
        Math.cos((i * pi) / 2) * 0.87,
      );
      m.add(dot);
    }
    return m;
  });
  const shield = new T.Mesh(
    new T.SphereGeometry(2, 18, 12),
    new T.MeshBasicMaterial({
      color: "#63eeff",
      transparent: true,
      opacity: 0.32,
      wireframe: true,
    }),
  );
  root.add(shield);
  const sparks = new T.InstancedMesh(
    new T.OctahedronGeometry(1),
    new T.MeshBasicMaterial(),
    72,
  );
  sparks.frustumCulled = false;
  root.add(sparks);
  const dummy = new T.Object3D(),
    color = new T.Color();
  let start = true,
    celebration = 0;
  function update(
    camera: T.PerspectiveCamera,
    dt: number,
    reduced: boolean,
    garage: boolean,
  ) {
    if (g.done && !reduced) celebration += dt;
    const winners = g.done ? standings(g).slice(0, 3) : [];
    podium.forEach((p, i) => (p.visible = i < winners.length));
    const { me } = g,
      s = me.s,
      now = g.time + celebration;
    blades.forEach((m) => (m.rotation.z = reduced ? 0 : now * 0.85));
    cars.forEach(({ group, body, wheels, shadow }, i) => {
      const c = g.cars[i],
        a = heading(c.s),
        ramp = ramps.find((r) => r > wrap(c.s) && r - wrap(c.s) < 6);
      const height =
        c.air +
        (ramp && Math.abs(c.x) < 3.8 ? (6 - ramp + wrap(c.s)) * 0.15 : 0);
      const rank = winners.indexOf(c);
      group.visible = g.done ? rank >= 0 : garage ? i === 0 : !c.finish;
      group.position.copy(point(c.s, c.x, height + 0.1));
      group.rotation.set(
        -Math.atan2(point(c.s + 1).y - point(c.s - 1).y, 2),
        a - c.dx * 0.026,
        0,
        "YXZ",
      );
      if (g.done && rank >= 0) {
        const block = podium[rank];
        group.position.copy(block.position);
        group.position.y += block.geometry.parameters.height / 2;
        group.rotation.set(0, pi, 0);
      }
      shadow.position.y = 0.05 - height;
      shadow.visible = height < 0.2;
      body.rotation.z = c.dx * 0.012;
      body.position.y = Math.sin(c.s * 2) * 0.024;
      wheels.children.forEach((w) => (w.rotation.x = c.s * 2));
    });
    crates.forEach((m, i) => {
      m.rotation.set(0.32, now * 1.8 + i, 0.25);
      m.position.y = 1.53 + 0.24 * Math.sin(now * 4 + i);
    });
    shield.visible = me.shield > 0;
    shield.position.copy(cars[0].group.position);
    shield.position.y += 1;
    const turbo = me.boost > 0,
      burst = g.shake > 0 || (g.ttl > 0.5 && g.item !== ""),
      finish = g.done;
    sparks.count = reduced
      ? 0
      : finish
        ? 72
        : turbo || burst || g.drift
          ? 36
          : 0;
    for (let i = 0; i < sparks.count; i++) {
      const f = (i * 0.618 + now * (turbo ? 2.8 : 1.8) + 60) % 1,
        side = i % 2 ? 1 : -1;
      const v = finish
        ? point(s + 3, Math.sin(i * 23) * 8, 1 + (1 - f) * 7)
        : point(
            s - 1.25 - f * (burst ? 2 : 5),
            me.x + side * (0.96 + f * (burst ? 3 : 1.45)),
            me.air + 0.48 + Math.sin(f * pi) * (burst ? 3 : 0.64),
          );
      dummy.position.copy(v);
      dummy.rotation.set(f * 4, heading(s), i);
      dummy.scale
        .set(0.19, 0.155, turbo ? 1.22 : 0.42)
        .multiplyScalar(finish ? 1.7 : 1 - f * 0.72);
      dummy.updateMatrix();
      sparks.setMatrixAt(i, dummy.matrix);
      sparks.setColorAt(
        i,
        color.set(
          finish || burst
            ? ["#ff3862", "#16fafa", "#ffe638"][i % 3]
            : turbo
              ? i % 3
                ? "#ffb300"
                : "#fff9aa"
              : ["#ffeec2", "#00eaff", "#ffb400", "#df43ff"][g.tier],
        ),
      );
    }
    sparks.instanceMatrix.needsUpdate = true;
    if (sparks.instanceColor) sparks.instanceColor.needsUpdate = true;
    if (g.done) {
      camera.position.copy(point(-7, 0, 5.2));
      camera.lookAt(point(4, 0, -0.95));
      camera.fov = 56;
      camera.updateProjectionMatrix();
      return;
    }
    const a = heading(s),
      target = point(s, me.x, 5.35 + me.air * 0.47);
    target.x -= Math.sin(a) * 10.9;
    target.z -= Math.cos(a) * 10.9;
    if (!reduced) target.x += g.shake * Math.sin(now * 87);
    const smooth = start || reduced ? 1 : 1 - Math.exp(-12 * dt);
    camera.position.lerp(target, smooth);
    camera.lookAt(point(s + 6, me.x * 0.77, 1.4 + me.air * 0.35));
    if (!reduced) camera.rotateZ(me.dx * 0.006);
    camera.fov += ((turbo && !reduced ? 71 : 59) - camera.fov) * smooth;
    camera.updateProjectionMatrix();
    start = false;
  }
  function dispose() {
    root.traverse((o) => {
      if (o instanceof T.Mesh) {
        o.geometry.dispose();
        o.material.dispose();
        if (o instanceof T.InstancedMesh) o.dispose();
      }
    });
  }
  return { root, update, dispose };
}
function Track({
  game,
  reduced,
  garage,
}: {
  game: Race;
  reduced: boolean;
  garage: boolean;
}) {
  const model = useMemo(() => build(game), [game]);
  useEffect(() => () => model.dispose(), [model]);
  useFrame(({ camera }, dt) => {
    model.update(camera as T.PerspectiveCamera, dt, reduced, garage);
    if (garage) {
      const p = point(game.me.s, 0, 1.5);
      camera.position.copy(p).add(new T.Vector3(-4, 1.95, 4));
      camera.lookAt(p.add(new T.Vector3(1.7, 0, 1.7)));
    }
  });
  return (
    <>
      <color attach="background" args={["#80dfff"]} />
      <fog attach="fog" args={["#d6f5ff", 46, 175]} />
      <hemisphereLight intensity={1.95} groundColor="#ffd9b0" />
      <directionalLight position={[35, 56, -25]} intensity={1.86} />
      <primitive object={model.root} />
      <group position={point(0, 0, 7)} rotation={[0, pi, 0]} scale={15}>
        <SpatialBadge
          label="HONEYHILL"
          variant="reward"
          position={[0, 0, 0.045]}
        />
      </group>
    </>
  );
}
export default function World(props: {
  game: Race;
  reduced: boolean;
  garage: boolean;
}) {
  return (
    <SpatialProvider material="plastic">
      <Canvas
        dpr={[1, 1.45]}
        gl={{ antialias: true }}
        camera={{ near: 0.25, far: 350, fov: 59 }}
      >
        <Track {...props} />
      </Canvas>
    </SpatialProvider>
  );
}
