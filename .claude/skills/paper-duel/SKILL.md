---
name: paper-duel
description: Build or extend a side-view Paper fighting game in Goozz. Use for The Last Vesper, frame timing, rival behavior, sprite atlases, narrative progression and stage QA.
---

# Build a paper duel

Read CONTRIBUTING.md and the sibling game-skill. Use src/docs/examples/demo-last-vesper.tsx as the host. Keep dialogue and UI in English. Scope the paper material to the game so switching scenes never rewrites the site theme.

## Define the duel

- Start with the fighter's memory, how they lost it and the new meaning of the last scene. Give each witness a distinct silhouette, combat range, spell effect and ending. List rivals once each, excluding the selected fighter.
- Keep movement, wind-up, impact, recovery, guard, parry and meter spending in a renderer-independent simulation like src/docs/vesper/duel.ts. Store seconds and arena units, never screen pixels. Advance in bounded time steps. Separate impact freezes from the round timer and signal the result once.
- Keep an attack readable before impact. Test both edges of reach, a whiff, a guard held past the parry window, a successful counter, a dash during contact and a depleted meter. Verify that every pairing can finish and an inactive clock cannot score twice.

## Assemble the theatre

1. Prepare a consistent sprite atlas with one row per fighter, columns for stance, strike and guard. Trim by silhouette, preserve transparent gaps and align feet. The Last Vesper uses 420 × 280 cells in public/play/vesper/cast.webp. Align the row order with souls.
2. In src/docs/vesper/XScenes.tsx place the printed sky, torn ridge, birds, archways, stage and loose scraps in six separate Goozz ParallaxLayer planes. Focus ParallaxScene between both actors. Keep the HUD outside the moving planes. Disable shakes and decorative motion for reduced motion.
3. Match impact cues to resolved contacts. Start Web Audio on a gesture, follow shell mute, suspend on pause or hidden tabs, and close timers and audio nodes on unmount.
4. Use pointer capture for movement and held guard. Clear keys on pause, blur and unmount. Keep the player menu clear of portraits and fighting controls. Test phone rotation and mouse, touch and keyboard input.

## Check the release

Run node --import ./tests/resolve-ts.mjs --test tests/last-vesper.test.mjs. Verify /demos/last-vesper/ and /play/last-vesper/play/ on desktop, 844 × 390 and 568 × 320. Complete a campaign, retry a loss and reopen the cast to verify ending seals. Refresh store art using scripts/launch-shots.mjs --store --only last-vesper. Update the inventory, route tests, README and generated catalogues. Run pnpm build, pnpm contrast and pnpm test in order.

## Camera and material checks

Pin the floor and cutouts to depth 1. At zoom z, look at y = 500 + 260 × (1 − 1/z) so the baseline stays at 76%. Test both corners, sudden changes of range and a full rite. Keep the HUD outside the camera. Check the Paper shell with another material selected on the host, then repeat with reduced motion. Keep page turns decorative and transparent to input.
