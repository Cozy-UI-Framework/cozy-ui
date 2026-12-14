---
name: game-skill
description: Build, tune and ship playable React games with Goozz Game Kit and Lotus Drops, including the game loop, controls, sprite preparation, camera, effects, audio, local progress and Goozz Play listing. Use for a playable game or a new /play game entry. For screenshots alone use launch-shots.
---

# Build a Goozz game

Start with the player's first decision and how they see its consequences. Use Duck Siege as the worked example. Its entry is `src/docs/examples/demo-duck-siege.tsx`, with simulation, rendering, dashboard and audio in `src/docs/duck-siege/`. Reuse the boundaries below across genres. Choose rules, art and names for the requested game.

## Make a playable round

1. Write down the goal, primary input, scarce resource, loss condition, reward and replay action. Implement one complete round before adding progression. Make the first choice affordable and possible with a single pointer. Show what an action costs before committing it.
2. Outside this repo install `@goozz-ui/ui` and `@goozz-ui/icons` from npm and check the installed types. In this repo use the local exports and the existing docs styles. Use GameShell, GameShellStage and GameShellHud for the play surface. Keep game rules out of framework components. Choose panels, Inventory, Shop, PerkPicker, RewardReveal, GameMenu and dashboard components where they serve real actions.
3. Keep the simulation independent of React. Pass time in seconds and inject event callbacks. Limit the step size, cancel animation frames on unmount, and suspend simulation during settings, rewards, shopping and hidden tabs. Award each outcome once. Save versioned or validated records locally and handle unavailable storage. A retry starts a clean round without clearing records.
4. For a path game, sample the curve by distance and reuse that table for drawing, movement and prediction. Test the clearance of every pad and the number of passes in range. Telegraph range and target priority. Test fast enemies, slow effects, misses, simultaneous hits, breaches and a boss. Balance at least an empty defense, a starter build and an upgraded build.

## Art and feedback

- Use original or licensed artwork. Plan frame dimensions, origin, orientation, padding and transparency before creating sheets. Inspect actual alpha bounds before splitting. Keep a consistent foot anchor across frames. Check for seams, clipped extremities and visible jitter at game scale.
- Put scenery, world, ground effects, actors and airborne effects on separate planes. Keep hit targets with the moving world, HUD outside the camera and overlays clear of pointer input. Use ParallaxScene and ParallaxLayer. Clamp pan and zoom, include a reset, and keep the field playable with camera movement off.
- Match the duration and shape of an effect to the mechanic. A root stays at the feet, a slow follows the actor, and a chain traces the actual order of hits. Avoid rapid full-screen flashes. Preserve legibility in both Village and Lantern.
- Use the default GoozzSoundProvider for ordinary controls. If you own a separate mixer, prevent duplicate button sounds, honour the parent mute, and stop music and close owned contexts on unmount. Unlock audio on a user gesture. Keep the music independent from UI, combat and rewards. For original music use a loop with a clean boundary and a lower level during celebrations.
- For the Duck Siege mix, use createLotusDrops with a resumed AudioContext. Set channel percentages via configure. Pass LOTUS_REWARD_STAGGER to RewardReveal and call finish once on entry with the actual rarity and boss outcome. On early claim call claimSound to fade the outstanding phrase. Check the reward with combat muted and again with all sound off.

## Publish in this repository

1. Read CONTRIBUTING.md and src/play/README.md. Give the playable a stable slug. Register one example in src/docs/content.ts and add DEMO_META and STORE_DEMOS in src/play/data/inventory.ts. Point the listing to the same example, name only parts it uses, scope CSS, and lazy-load game assets. Keep artwork and music out of the UI package.
2. Register a real scene in src/shots/scenes.tsx and a scripted play sequence in scripts/launch-shots.mjs. Follow the sibling launch-shots instructions. Run `node scripts/launch-shots.mjs --store --only <slug>` and inspect all three capsule sizes. Use live gameplay for store and README art.
3. Update README, inventory and route expectations. Regenerate the stats catalogue with `WRITE_STATS_CATALOGUE=1 pnpm build` when routes change. Run a normal build, contrast, tests, typecheck and package build. Check /play/, /play/<slug>/, /play/<slug>/play/ and /demos/<slug>/ on a direct load and after navigation.
4. Exercise start, pause, purchase, early claim, defeat, retry and persistence. Check keyboard, touch, reduced motion, browser audio unlock, muted playback and leaving fullscreen. Capture the relevant before and after views at 390 and 1280 pixels in Village and Lantern. Follow the PR template and run check-pr.
