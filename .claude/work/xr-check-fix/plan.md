# xr-check fix

## Root cause
Test drift, not a product bug. d626c46 (2025-12-13, "fix(spatial): ... in-place XR controllers") made `choose()` in
`src/docs/spatial/demo-stage.tsx` enter the WebXR session at once when the Emulated Quest 3 is on (default with
`?xr=emulate`, and in part 2). So after clicking the VR/AR radio the stage's button already reads "Exit VR", and
`scripts/xr-check.mjs` waited to click "Enter WebXR VR", which no longer exists -> `locator.click` timeout on every page.
Evidence: a Playwright probe on /docs/components/spatial-button/?xr=emulate: 100 ms after clicking the VR radio the buttons
are `['Exit VR', 'Exit VR session']`, and stay so. Page is fine for users (session starts, no page errors).
Second problem found: the script's own 900 s watchdog is below the real run time (66 pages, ~1140 s here) and killed the run.

## Fix
- `scripts/xr-check.mjs`: part 1 and part 2 no longer press "Enter WebXR" on component stages (the mode click starts the
  session); the Pump Station (separate component, no auto-start) still gets the press. Assertions unchanged.
- Watchdog 900 s -> 2100 s (`XR_TIMEOUT_S`), under the 40 min CI limit.
- `src/spatial/PLAYBOOK.md` section 16: wording and run time.

## Results
- `XR_ONLY=spatial-button,spatial-badge,pump-station pnpm xr`: passed.
- Full `pnpm xr`: part 1 all ok; part 2 66/66 pages, 0 FAIL, runtime 1136 s.
- Gates (registry, spatial:collect, agent-prompt, typecheck, test, contrast, build with stats, build:package, registry:validate): exit 0.
