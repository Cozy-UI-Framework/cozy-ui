var e=`// What a pose does to everything under a group, the way the CSS of the kit does it to what a 2D element shows:
// opacity fades it whole, and a filter's brightness scales the colour of every material in it. Each material
// keeps its own opacity and colour: one that React sets again while a pose carries the group is read as that new
// own value, and a pose at rest gives every material what was its own.
import * as THREE from "three";
import { brightnessInLinearLight } from "./material";

type Carried = THREE.Material & { userData: { spatialFade?: Fade; spatialBright?: Lit } };

/** What a material had before a fade touched it, and what the fade last wrote, so nothing is multiplied twice. */
type Fade = { opacity: number; transparent: boolean; written: number };

/**
 * Fades everything under a group to \`share\` of its strength, on the frame loop, the way opacity on a 2D element
 * fades what it holds. A share of 1 gives every material back what was its own.
 */
export function fadeGroup(root: THREE.Object3D, share: number) {
  root.traverse((node) => {
    const material = (node as THREE.Mesh).material as Carried | undefined;
    if (!material) return;
    const faded = material.userData.spatialFade;
    if (share >= 1) {
      if (faded) {
        material.opacity = faded.opacity;
        material.transparent = faded.transparent;
        delete material.userData.spatialFade;
      }
      return;
    }
    const own = faded && material.opacity === faded.written ? faded : { opacity: material.opacity, transparent: material.transparent };
    material.opacity = own.opacity * share;
    material.transparent = true;
    material.userData.spatialFade = { ...own, written: material.opacity };
  });
}

/** What a material's colour was before a brightness touched it, and what the touch last wrote, so nothing is multiplied twice. */
type Lit = { color: THREE.Color; written: THREE.Color };

/**
 * Scales the colour of every coloured material under a group to \`brightness\` of its own, on the frame loop, as
 * filter: brightness(b) brightens a 2D element (gz-glint). The colour is scaled where the material multiplies
 * it, in linear light, so what lands on the screen scales as the CSS filter scales it. A brightness of 1 gives
 * every material back what was its own.
 */
export function brightenGroup(root: THREE.Object3D, brightness: number) {
  root.traverse((node) => {
    const material = (node as THREE.Mesh).material as (Carried & { color?: THREE.Color }) | undefined;
    const color = material?.color;
    if (!material || !color) return;
    const lit = material.userData.spatialBright;
    if (brightness === 1) {
      if (lit) {
        color.copy(lit.color);
        delete material.userData.spatialBright;
      }
      return;
    }
    const own = lit && color.equals(lit.written) ? lit.color : color.clone();
    color.copy(own).multiplyScalar(brightnessInLinearLight(brightness));
    material.userData.spatialBright = { color: own, written: color.clone() };
  });
}
`;export{e as default};