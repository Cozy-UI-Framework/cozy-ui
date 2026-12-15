---
name: kart-racing
description: Extend Goozz Grand Prix, including its 3D circuit, racer physics, pickups, camera, audio and Play integration.
---

# Build a kart circuit

Read the sibling game-skill and CONTRIBUTING.md. Use src/docs/examples/demo-honeyhill.tsx as the shared Docs and Play entry. Keep all game-specific art and rules under src/docs/honeyhill.

## Simulation

Run race.ts at 90 Hz. Store unwrapped distance for laps and finish order. Wrap only when sampling the circuit. Keep the distance table continuous at the seam and sample height and heading from the same curve. Use the same pad, ramp and item positions in simulation and scenery. Test missed pickups, simultaneous crossings, collision cooldown and finishing fractions. Verify steering and item timing can beat idle driving.

## Stage

Use the public Goozz Spatial entry inside a lazy-loaded world. Put SpatialProvider outside Canvas. Batch scenery by geometry and retain individual transforms for spinning wheels, sails and moving pickups. Place the chase camera behind the track tangent, damp its position and keep the HUD outside WebGL. Inspect the arch from both sides. Test the garage, countdown, boost, final podium and map fallback. Respect reduced motion and the parent sound switch. Dispose GPU resources and audio on exit.

## Release

Run the circuit tests and the repository checks in game-skill. Verify the portrait rotation prompt, simultaneous touch steering and drift, keyboard pause, best times after reload and three store capsule sizes. Run the launch-shots script with --store --only honeyhill and inspect the result before staging the manifest.
