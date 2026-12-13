var e=`// Shapes for Goozz Spatial faces, in metres: everything a surface extrudes starts here. These need three, so
// they live apart from the canvas paths of the same outlines (geometry.ts), which the tests load without
// node_modules.
import * as THREE from "three";

/**
 * Rounded rectangle THREE.Shape centred on (0, 0); the radius is clamped to a capsule. Its corners are circular
 * arcs, as a CSS border-radius draws them: concentric when a border is taken off the outline, the way a padding
 * edge is under a border edge.
 */
export function createRoundedRectShape(width: number, height: number, radius: number): THREE.Shape {
  const r = Math.max(0, Math.min(radius, width / 2, height / 2));
  const hw = width / 2;
  const hh = height / 2;
  const shape = new THREE.Shape();
  shape.moveTo(-hw + r, -hh);
  shape.lineTo(hw - r, -hh);
  if (r > 0) shape.absarc(hw - r, -hh + r, r, -Math.PI / 2, 0, false);
  shape.lineTo(hw, hh - r);
  if (r > 0) shape.absarc(hw - r, hh - r, r, 0, Math.PI / 2, false);
  shape.lineTo(-hw + r, hh);
  if (r > 0) shape.absarc(-hw + r, hh - r, r, Math.PI / 2, Math.PI, false);
  shape.lineTo(-hw, -hh + r);
  if (r > 0) shape.absarc(-hw + r, -hh + r, r, Math.PI, Math.PI * 1.5, false);
  return shape;
}

/** Circle THREE.Shape centred on (0, 0). */
export function createCircleShape(radius: number): THREE.Shape {
  const shape = new THREE.Shape();
  shape.absarc(0, 0, Math.max(0, radius), 0, Math.PI * 2, false);
  return shape;
}

/** Outline shape for a face: its rounded rectangle, or its circle. */
export function createFaceShape(shape: "rect" | "circle", width: number, height: number, radius: number): THREE.Shape {
  return shape === "circle" ? createCircleShape(width / 2) : createRoundedRectShape(width, height, radius);
}

/**
 * A band around a face outline, running from \`from\` to \`to\` metres out from where the outline is: what a
 * 2D outline and a selection ring are made of. \`from\` 0 makes a band flush with the face.
 */
export function createRingShape(shape: "rect" | "circle", width: number, height: number, radius: number, from: number, to: number): THREE.Shape {
  const outer = createFaceShape(shape, width + 2 * to, height + 2 * to, radius + to);
  outer.holes.push(new THREE.Path(createFaceShape(shape, width + 2 * from, height + 2 * from, radius + from).getPoints(72)));
  return outer;
}

/**
 * A flat face to lay a texture on: the outline createFaceShape gives, with UVs that run 0..1 across its width and
 * height (v up), so an image lies on it the way a CSS background lies on a box, and a texture's offset and repeat
 * move and tile it as background-position and background-size do. Its outline is geometry, not painted alpha: a
 * piece whose edge is in view covers it with a border or lays it over a face that paints its own edge.
 */
export function createFaceGeometry(shape: "rect" | "circle", width: number, height: number, radius: number): THREE.ShapeGeometry {
  const geometry = new THREE.ShapeGeometry(createFaceShape(shape, width, height, radius), FACE_CURVE_SEGMENTS[shape]);
  const uv = geometry.getAttribute("uv") as THREE.BufferAttribute;
  const position = geometry.getAttribute("position") as THREE.BufferAttribute;
  // A ShapeGeometry gives each vertex its own position as its UV: brought to 0..1 over the face, the mapping is
  // still exact on every triangle, as it is linear in the position.
  for (let i = 0; i < uv.count; i++) uv.setXY(i, position.getX(i) / width + 0.5, position.getY(i) / height + 0.5);
  uv.needsUpdate = true;
  return geometry;
}

/** A flat shape given thickness along +Z, from z = 0 to z = depth. */
export function extrudeShape(shape: THREE.Shape, depth: number, bevel = 0): THREE.ExtrudeGeometry {
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0, depth - 2 * bevel),
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 3,
  });
  geometry.translate(0, 0, bevel);
  return geometry;
}

/** Segments per curve when a face shape is extruded: a circle needs many, a rounded corner few. */
export const FACE_CURVE_SEGMENTS = { rect: 16, circle: 72 } as const;

/**
 * A pointer: a blade that runs from its base (a segment \`halfWidth * 2\` wide, \`base\` below the pivot, -y)
 * to its tip (\`length\` above the pivot, +y). At rotation 0 it points up, so a needle on a dial that reads
 * clockwise from the top turns by -(angle) about the pivot at the origin.
 */
export function createPointerShape(halfWidth: number, base: number, length: number): THREE.Shape {
  const shape = new THREE.Shape();
  shape.moveTo(-halfWidth, -base);
  shape.lineTo(halfWidth, -base);
  shape.lineTo(0, length);
  shape.closePath();
  return shape;
 }
`;export{e as default};