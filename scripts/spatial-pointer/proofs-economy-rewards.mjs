// Proofs of the economy's board of orders (and, in this stream, the rewards): real presses on the board's own controls,
// each proved by the demo's status line (the text the page says of what was done).
import { check, mirror, press, status, waitWhere } from "./harness.mjs";

export const proofs = [
  {
    name: "order-board-deliver",
    page: "spatial-order-board",
    async run({ page }) {
      // The first note is Ada's, and the stock covers it: its Deliver is on, and pressing it says so on the status line.
      const before = await status(page);
      const deliver = (await mirror(page, '[role="button"]')).filter((n) => n.text === "Deliver");
      check(deliver.length === 3, `three Deliver buttons on the board, found ${deliver.length}`);
      await press(page, { label: "Deliver" }, { nth: 0 });
      const after = await status(page);
      check(after === "Delivered Ada's order.", `status after delivering Ada's order is "${after}", expected "Delivered Ada's order."`);
      return `status "${before}" -> "${after}"`;
    },
  },
  {
    name: "order-board-discard",
    page: "spatial-order-board",
    async run({ page }) {
      await press(page, { label: "Discard order from Bo" });
      const after = await status(page);
      check(after === "Discarded Bo's order.", `status after discarding Bo's order is "${after}"`);
      return `status "${after}"`;
    },
  },
  {
    name: "order-board-refresh",
    page: "spatial-order-board",
    async run({ page }) {
      // The next batch is due 40 s after the page opened: the board calls for it once, and says so on the status line.
      await page.waitForFunction(() => {
        const line = document.querySelector('div.ml-auto.text-xs > span[aria-live="polite"]');
        return line !== null && line.textContent === "A new batch of orders arrived.";
      }, null, { timeout: 90000 });
      const after = await status(page);
      check(after === "A new batch of orders arrived.", `status after the refresh is "${after}"`);
      return `status "${after}" when the batch came due`;
    },
  },
  {
    name: "purchase-dialog-stepper-plus",
    page: "spatial-purchase-dialog",
    async run({ page }) {
      // The trigger opens the dialog; one press of More adds one purchase, and the demo's status line says so.
      await press(page, { label: "Buy lucky charm" });
      // The dialog bounces in over about a second: its controls are pressed once it has settled.
      await page.waitForTimeout(1500);
      const before = await status(page);
      await press(page, { label: "More" });
      const after = await status(page);
      check(after === "Quantity 2: 24 coins.", `status after one press of More is "${after}", expected "Quantity 2: 24 coins."`);
      return `status "${before}" -> "${after}"`;
    },
  },
  {
    name: "purchase-dialog-stepper-hold",
    page: "spatial-purchase-dialog",
    async run({ page }) {
      // A press held past the long press (500 ms) steps by ten and again while it is held: 1.5 s of holding goes to the most (20).
      await press(page, { label: "Buy lucky charm" });
      // The dialog bounces in over about a second: its controls are pressed once it has settled.
      await page.waitForTimeout(1500);
      const at = await waitWhere(page, { label: "More" }, 0, 20000);
      check(at, "nothing pressable found for More");
      await page.mouse.move(at.x, at.y);
      await page.waitForTimeout(200);
      await page.mouse.down();
      await page.waitForTimeout(1500);
      await page.mouse.up();
      await page.waitForTimeout(1200);
      const after = await status(page);
      const m = /^Quantity (\d+):/.exec(after);
      check(m && Number(m[1]) === 20, `status after holding More is "${after}", expected the most (20): the hold repeats`);
      return `status "${after}" after a 1.5 s hold`;
    },
  },
  {
    name: "purchase-dialog-confirm",
    page: "spatial-purchase-dialog",
    async run({ page }) {
      await press(page, { label: "Buy lucky charm" });
      // The dialog bounces in over about a second: its controls are pressed once it has settled.
      await page.waitForTimeout(1500);
      await press(page, { label: "Buy" });
      const after = await status(page);
      check(after === "Bought 1× Lucky charm.", `status after Buy is "${after}", expected "Bought 1× Lucky charm."`);
      return `status "${after}"`;
    },
  },
  {
    name: "purchase-dialog-cancel",
    page: "spatial-purchase-dialog",
    async run({ page }) {
      await press(page, { label: "Buy lucky charm" });
      // The dialog bounces in over about a second: its controls are pressed once it has settled.
      await page.waitForTimeout(1500);
      await press(page, { label: "Cancel" });
      const after = await status(page);
      check(after === "Closed without buying.", `status after Cancel is "${after}"`);
      return `status "${after}"`;
    },
  },
  {
    name: "daily-reward-claim",
    page: "spatial-daily-reward",
    async run({ page }) {
      // Today is day 3: its Claim button marks it claimed (its tile is a listitem named Claimed), the status line says so,
      // and the countdown to the next reward is on the mirror as a timer.
      const before = await mirror(page, '[role="listitem"], [role="button"]');
      const today = before.find((n) => n.text.includes("Day 3"));
      check(today && !today.text.includes("Claimed"), `day 3 is not claimed before the press: "${today?.text}"`);
      await press(page, { label: "Claim day 3" });
      const after = await status(page);
      check(after === "Claimed day 3. The next reward comes in a day.", `status after the claim is "${after}"`);
      const claimed = (await mirror(page, '[role="listitem"]')).find((n) => n.text.includes("Day 3"));
      check(claimed && claimed.text.includes("Claimed"), `day 3 is not claimed on the mirror: "${claimed?.text}"`);
      const timers = await mirror(page, '[role="timer"]');
      check(timers.length === 1 && /Next reward in/.test(timers[0].text), `the countdown is on the mirror as a timer: ${JSON.stringify(timers)}`);
      return `status "${after}"; day 3 "${claimed.text}"; timer "${timers[0].text}"`;
    },
  },
  {
    name: "reward-reveal-claim",
    page: "spatial-reward-reveal",
    async run({ page }) {
      // The chest opens; its Claim button closes the reveal and says what was claimed on the status line.
      await press(page, { label: "Open the chest" });
      // The board bounces in over about a second (gz-bounce-in): its Claim is pressed once it has settled.
      await page.waitForTimeout(1500);
      await press(page, { label: "Claim" });
      const after = await status(page);
      check(after === "Claimed 40 coins, 12 rice seeds and a lucky charm.", `status after Claim is "${after}"`);
      // The board drops away over a moment: its Claim leaves the mirror once it is gone.
      const gone = await page.waitForFunction(() => ![...document.querySelectorAll('[role="button"]')].some((e) => e.textContent === "Claim"), null, { timeout: 8000 }).then(() => true, () => false);
      check(gone, "the reveal is closed: its Claim is gone from the mirror");
      return `status "${after}"`;
    },
  },
  {
    name: "reward-reveal-escape",
    page: "spatial-reward-reveal",
    async run({ page }) {
      // Escape closes the reveal without claiming it: the demo says so, and the chest's Claim is gone.
      await press(page, { label: "Open the chest" });
      await page.keyboard.press("Escape");
      await page.waitForTimeout(1200);
      const after = await status(page);
      check(after === "Closed the chest without claiming.", `status after Escape is "${after}"`);
      return `status "${after}"`;
    },
  },
  {
    name: "panel-interactive",
    page: "spatial-panel",
    async run({ page }) {
      // The market card is a button: a press on it counts on the demo's status line.
      await press(page, { label: "Market card" });
      const after = await status(page);
      check(/Market card pressed 1 time/.test(after), `status after a press on the card is "${after}"`);
      return `status "${after}"`;
    },
  },
];
