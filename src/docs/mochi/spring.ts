// Integrate small substeps so a slow frame cannot launch the dough off the tray.
export class Spring {
  value = 0;
  speed = 0;
  step(goal: number, elapsed: number, reduced: boolean, stiffness = 320, drag = 21) {
    const dt = Math.min(0.064, elapsed);
    const steps = Math.max(1, Math.ceil(dt * 120));
    for (let i = 0; i < steps; i++) {
      this.speed += (stiffness * (goal - this.value) - drag * this.speed) * dt / steps;
      this.value += this.speed * dt / steps;
    }
    if (reduced || (Math.abs(goal - this.value) < 0.0005 && Math.abs(this.speed) < 0.008)) {
      this.value = goal;
      this.speed = 0;
    }
    return this.value;
  }
}

// Unit sphere facing +Z. Keep the back intact and roll the front through a raised lip.
export function dimple(z: number, amount: number) {
  return z - 1.56 * amount * Math.max(z, 0) ** 3;
}

// The fingertip pulls nearby dough most strongly. The plate anchors the bottom.
export function stretchWeight(x: number, y: number, gripX: number, gripY: number) {
  const d2 = (x - gripX) ** 2 + (y - gripY) ** 2;
  return Math.min(1, Math.max(0, (y + 33) / 24)) * (0.16 + 0.84 * Math.exp(-d2 / 980));
}
