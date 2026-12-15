import * as T from "three";
// Orthographic software rasterizer. Cache the terrain in world space and pan the crop.
export function software(canvas, land) {
  const ctx = canvas.getContext("2d"),
    cache = document.createElement("canvas");
  const v = new T.Vector3(),
    a = new T.Vector3(),
    b = new T.Vector3(),
    c = new T.Vector3(),
    sun = new T.Vector3(-9, 18, 7).normalize();
  const sprites = new Map();
  let unit = 0,
    sy = 0,
    sz = 0;
  function collect(node, faces, ground = false) {
    node.traverseVisible((o) => {
      if (!o.isMesh) return;
      const g = o.geometry,
        pos = g.attributes.position,
        idx = g.index,
        mat = new T.Matrix4(),
        color = new T.Color();
      for (let j = 0; j < (o.count ?? 1); j++) {
        if (o.isInstancedMesh) {
          o.getMatrixAt(j, mat);
          mat.premultiply(o.matrixWorld);
          o.getColorAt(j, color);
        } else {
          mat.copy(o.matrixWorld);
          color.copy(o.material.color);
        }
        let x = mat.elements[12],
          y = mat.elements[13],
          z = mat.elements[14];
        if (ground && (Math.abs(x) > 36 || Math.abs(z) > 32) && y > -0.2)
          continue;
        let size = new T.Vector3().setFromMatrixScale(mat);
        const flat = ground && size.y < 0.2;
        let depth = ground
          ? size.x > 80
            ? -500
            : y < -0.3
              ? -300 + y
              : flat && (size.x > 20 || y < 0)
                ? -200
                : flat && y < 0.06
                  ? -100 + y
                  : z * sz + y * sy
          : 0;
        const pts = [];
        for (let i = 0; i < pos.count; i++) {
          v.fromBufferAttribute(pos, i).applyMatrix4(mat);
          pts.push([v.x, v.z * sy - v.y * sz, v.z * sz + v.y * sy]);
        }
        let n = idx?.count ?? pos.count;
        const col = color.clone().convertLinearToSRGB();
        for (let i = 0; i < n; i += 3) {
          const ia = idx ? idx.getX(i) : i,
            ib = idx ? idx.getX(i + 1) : i + 1,
            ic = idx ? idx.getX(i + 2) : i + 2;
          const A = pts[ia],
            B = pts[ib],
            C = pts[ic];
          if (
            (B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0]) >=
            0
          )
            continue;
          a.fromBufferAttribute(pos, ia).applyMatrix4(mat);
          b.fromBufferAttribute(pos, ib).applyMatrix4(mat);
          c.fromBufferAttribute(pos, ic).applyMatrix4(mat);
          const normal = b.sub(a).cross(c.sub(a)).normalize();
          const l = o.material.isMeshBasicMaterial
            ? 1
            : 0.68 + 0.39 * Math.max(0, normal.dot(sun)) + 0.085 * normal.y;
          const style =
            "rgb(" +
            Math.round(255 * col.r * l) +
            "," +
            Math.round(255 * col.g * l) +
            "," +
            Math.round(255 * col.b * l) +
            ")";
          faces.push([
            ground
              ? depth + (A[2] + B[2] + C[2]) * 0.006
              : (A[2] + B[2] + C[2]) / 3,
            A,
            B,
            C,
            style,
            o.material.opacity,
          ]);
        }
      }
    });
  }
  function paint(context, faces, s, x, y) {
    faces.sort((a, b) => a[0] - b[0]);
    context.lineWidth = 0.65;
    context.lineJoin = "round";
    for (const [, a, b, c, color, alpha] of faces) {
      context.globalAlpha = alpha;
      context.fillStyle = context.strokeStyle = color;
      context.beginPath();
      context.moveTo(x + a[0] * s, y + a[1] * s);
      context.lineTo(x + b[0] * s, y + b[1] * s);
      context.lineTo(x + c[0] * s, y + c[1] * s);
      context.closePath();
      context.fill();
      if (alpha === 1) context.stroke();
    }
    context.globalAlpha = 1;
  }
  return {
    setPixelRatio() {},
    setSize(w, h) {
      canvas.width = w;
      canvas.height = h;
    },
    render(world, cam) {
      world.updateMatrixWorld();
      const w = canvas.width,
        h = canvas.height,
        s = w / (2 * cam.right),
        cx = cam.position.x,
        cz = cam.position.z - 25;
      if (unit !== s) {
        sprites.clear();
        unit = s;
        sy = 29 / Math.hypot(29, 25);
        sz = 25 / Math.hypot(29, 25);
        const scale = Math.min(s, 39);
        cache.width = Math.round(82 * scale);
        cache.height = Math.round(60 * scale);
        const layer = cache.getContext("2d");
        layer.fillStyle = "#61cfc9";
        layer.fillRect(0, 0, cache.width, cache.height);
        const faces = [];
        collect(land, faces, true);
        paint(layer, faces, scale, cache.width / 2, cache.height / 2);
      }
      ctx.fillStyle = "#80b85a";
      ctx.fillRect(0, 0, w, h);
      ctx.drawImage(
        cache,
        w / 2 - (41 + cx) * s,
        h / 2 - (30 + cz * sy) * s,
        82 * s,
        60 * s,
      );
      const faces = [];
      // Bake reusable views of articulated units from the same Three.js meshes.
      const visible = world.children.filter(
        (o) =>
          o !== land &&
          o.visible &&
          Math.abs(o.position.x - cx) < cam.right + 3 &&
          Math.abs(o.position.z - cz) * sy < cam.top + 5,
      );
      for (const o of visible
        .filter((o) => o.body)
        .sort((a, b) => a.position.z - b.position.z)) {
        const key = o.kind + Math.sign(o.body.rotation.y);
        const x = w / 2 + (o.position.x - cx) * s,
          y = h / 2 + ((o.position.z - cz) * sy - o.position.y * sz) * s;
        if (!sprites.has(key)) {
          const sprite = document.createElement("canvas");
          const extent = (o.crystal ? 6 : 3.3) * s;
          sprite.width = sprite.height = Math.ceil(2 * extent);
          const mesh = [];
          collect(o.body, mesh);
          paint(
            sprite.getContext("2d"),
            mesh,
            s,
            sprite.width / 2 - o.position.x * s,
            sprite.height / 2 -
              (o.position.z * sy - (o.position.y + o.body.position.y) * sz) * s,
          );
          sprites.set(key, sprite);
        }
        const img = sprites.get(key);
        ctx.fillStyle = "#4f352646";
        ctx.beginPath();
        ctx.ellipse(
          x,
          y,
          o.shadow.scale.x * s * 0.5,
          o.shadow.scale.z * s * 0.38,
          0,
          0,
          Math.PI * 2,
        );
        ctx.fill();
        if (o.halo) {
          ctx.strokeStyle = "#fff284";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.ellipse(x, y, s, s * 0.75, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.save();
        ctx.translate(
          x + o.body.position.x * s,
          y - o.body.position.y * s * sz,
        );
        ctx.rotate(-o.body.rotation.z * 0.75);
        ctx.drawImage(img, -img.width / 2, -img.height / 2);
        ctx.restore();
        for (const part of o.children)
          if (part !== o.body && part !== o.shadow && part !== o.halo)
            collect(part, faces);
      }
      for (const o of visible)
        if (!o.body) {
          if (o.isMesh && o.scale.x <= 0.32) {
            const x = w / 2 + (o.position.x - cx) * s,
              y = h / 2 + ((o.position.z - cz) * sy - o.position.y * sz) * s;
            ctx.fillStyle = "#" + o.material.color.getHexString();
            ctx.beginPath();
            ctx.ellipse(
              x,
              y,
              o.scale.x * s * 0.5,
              o.scale.y * s * 0.5,
              o.rotation.z,
              0,
              Math.PI * 2,
            );
            ctx.fill();
          } else collect(o, faces);
        }
      paint(ctx, faces, s, w / 2 - cx * s, h / 2 - cz * sy * s);
    },
  };
}
