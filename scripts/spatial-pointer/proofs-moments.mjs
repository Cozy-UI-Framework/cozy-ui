import { check, press, status } from "./harness.mjs";

const scrubProofs = [
  {
    // The demo's time slider is a SpatialSlider: it has a mirror node, so the keyboard moves it as a user's would. Each
    // ArrowRight is one hundredth of a second; forty of them move the goozz frame's time by 0.4 s, and the status line
    // reads the new time.
    name: "goozz-frame-scrub",
    page: "spatial-goozz-frame",
    async run({ page }) {
      const before = await status(page);
      const slider = page.locator('[data-spatial-mirror][role="slider"]').first();
      check((await slider.count()) === 1, "the frame's time slider is not in the mirror");
      await slider.focus();
      for (let i = 0; i < 40; i += 1) await page.keyboard.press("ArrowRight");
      await page.waitForTimeout(800);
      const after = await status(page);
      check(before !== after, `the status line did not change: "${before}"`);
      check(/The frame at 0\.9\d s/.test(after) || /The frame at 0\.8\d s/.test(after), `the status does not read the scrubbed time: "${after}"`);
      return `status "${before.slice(0, 40)}" -> "${after.slice(0, 40)}"`;
    },
  },
];

// The game moments' Play control: pressed with the mouse, the clock runs (the status line's time goes up), and pressed
// again it stops and reads "paused".
const gameMomentsProofs = [
  {
    name: "game-moments-play",
    page: "spatial-game-moments",
    async run({ page }) {
      const timeOf = (line) => Number((line.match(/combo at (\d+\.\d+) s/) ?? [])[1] ?? NaN);
      const first = timeOf(await status(page));
      check(Number.isFinite(first), `the status line does not read the time: "${await status(page)}"`);
      await press(page, { label: "Play" });
      await page.waitForTimeout(1500);
      const playing = await status(page);
      check(/playing\.$/.test(playing), `after Play the status is not "playing": "${playing}"`);
      const later = timeOf(playing);
      check(later > first, `the time did not advance: ${first} then ${later}`);
      await press(page, { label: "Pause" });
      await page.waitForTimeout(600);
      const paused = await status(page);
      check(/paused\.$/.test(paused), `after Pause the status is not "paused": "${paused}"`);
      return `time ${first.toFixed(2)} s -> ${later.toFixed(2)} s while playing; paused at ${timeOf(paused).toFixed(2)} s`;
    },
  },
];

export const proofs = [...scrubProofs, ...gameMomentsProofs];
