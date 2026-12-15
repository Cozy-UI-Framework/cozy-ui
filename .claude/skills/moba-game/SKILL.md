---
name: moba-game
description: Build or extend a three-lane 3D MOBA in Goozz Play. Use for Bloomguard hero drafts, enemy AI, wave balance, camera, touch controls and landscape QA.
---

# Build a Goozz lane battle

Read CONTRIBUTING.md and the sibling game-skill first. Use src/docs/bloomguard as the working example. Keep balance and targeting in game.js, WebGL rendering in scene.js, fallback rendering in cpu.js and shell integration in main.jsx.

## Design a match

1. Define each hero in roster. Give it a measurable advantage and a trade-off. Reflect its actual stats in the draft perk, attack distance, ability effects and shop. Use the selected lane for spawning and respawn. Fill remaining lanes without duplicating the player.
2. Derive paths from laneZ. Assign two extra roamers on each side. Check that three distinct approaches at the river converge at both cores. Apply the same positions to units, art and minimap. Keep manual movement able to interrupt lane travel.
3. Advance simulation in bounded steps. Spawn both waves together and let towers prefer nearby creeps. Let injured opponents retreat. Apply the core shield to manual focus, splash damage, automatic attacks and overtime. End once, freeze rewards and rebuild the entire match on replay.
4. Run node --test tests/bloomguard.test.mjs after balance edits. Check a push in each lane and an idle defeat. Investigate changes in wave count, gold and time to the first tower before changing assertions.

## Render and control

- Use the host Play player for fullscreen and rotation. Put the stage and modal panels inside GameShell. Keep the shell menu accessible on short screens. Stop simulation during menus, draft, shop, pause and results.
- Match screen picking to camera projection. Check edge lanes, offscreen targets, device pixel ratio and resize in WebGL and the CPU fallback. Dispose render resources, audio contexts and event handlers on unmount.
- Use GoozzSoundProvider and createLotusDrops. Unlock on a gesture, honor host mute and fire the end cue once. Respect reduced motion for decorative effects.
- Try WASD, Q/F/E/R and 1/2/3. Check team vision in brush, boss rewards, recall interruption, directional casting and rank spending. Check joystick capture, releasing outside the pad, tapping targets and using a spell while moving. Inspect portrait rotation guidance, then 568 × 320 and 844 × 390 landscape. Verify Enter battle stays visible with the player header.

## Publish through Play

Register the docs example, Play inventory, store art and shot scene together. Point the source link at the implementation using the listed parts. Keep README, catalogue and inventory tests consistent. Capture shelf comparisons at 390 and 1280 px in Village and Lantern. Run pnpm build, pnpm contrast and pnpm test. Include controls and whether opponents are local bots in the PR.
