import assert from "node:assert/strict";
import { chromium } from "playwright";
const origin = process.argv[2] ?? "http://localhost:4173";
const browser = await chromium.launch({
  executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH,
  args: [
    "--enable-unsafe-swiftshader",
    "--use-gl=angle",
    "--use-angle=swiftshader",
  ],
});
try {
  for (const [width, height] of [
    [844, 390],
    [1280, 800],
  ]) {
    const page = await browser.newPage({
      viewport: { width, height },
      hasTouch: true,
    });
    page.setDefaultTimeout(15000);
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    async function start() {
      await page.goto(origin + "/play/mochi-moon/play/", {
        waitUntil: "networkidle",
      });
      await page
        .getByRole("button", { name: /^Start/ })
        .first()
        .click();
      await page.locator(".mm-ring").waitFor();
    }
    await start();
    const surface = page.locator(".mm-ring canvas[data-ready]");
    await surface.waitFor();
    assert.ok(await surface.evaluate(canvas => canvas.width > 200));
    const sweet = page.locator(".mm-sweet");
    await sweet.first().tap();
    assert.equal(await sweet.first().getAttribute("aria-pressed"), "true");
    const point = async (el) => {
      const r = await el.boundingBox();
      return [r.x + r.width / 2, r.y + r.height / 2];
    };
    await page.mouse.move(...(await point(sweet.nth(1))));
    await page.mouse.down();
    for (let i = 2; i < 8; i++)
      await page.mouse.move(...(await point(sweet.nth(i))), { steps: 3 });
    await page.mouse.up();
    await page.locator(".mm-win button").click();
    const bun = page.locator(".mm-bun");
    const [x, y] = await point(bun);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.mouse.move(x, y);
    const center = async () => page.screenshot({
      clip: { x: x - 44, y: y - 44, width: 88, height: 88 },
    });
    const rest = await center();
    await page.mouse.down();
    await page.mouse.move(x + 50, y);
    const held = await center();
    assert.ok(!rest.equals(held), "the rabbit must respond to a drag");
    assert.equal(await bun.evaluate(el => getComputedStyle(el).transform), "none");
    await page.mouse.up();
    assert.ok(!held.equals(await center()), "release must restore the face");
    assert.equal(await page.locator('.mm-sweet[aria-pressed="true"]').count(), 0);
    await page.emulateMedia({ reducedMotion: "no-preference" });
    for (let level = 1; level < 6; level++) {
      await page.locator(".mm").focus();
      for (let i = 0; i < 8; i++) await page.keyboard.press("Space");
      await page.locator(".mm-win button").click();
    }
    // Simulate an unavailable context. The same controls must remain playable.
    await page.addInitScript(() => {
      const original = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (kind, ...options) {
        if (kind === "webgl2" && this.closest(".mm-ring")) return null;
        return original.call(this, kind, ...options);
      };
    });
    await start();
    await sweet.first().tap();
    assert.equal(await sweet.first().getAttribute("aria-pressed"), "true");
    assert.equal(await surface.count(), 0);
    assert.equal(await page.locator(".mm nav button:disabled").count(), 0);
    await page.goto(origin + "/docs/components/spatial-world/", {
      waitUntil: "networkidle",
    });
    await page.waitForFunction(
      () =>
        document.querySelector('[data-slot="spatial-stage"] canvas')
          ?.clientHeight > 200,
    );
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    assert.deepEqual(errors, []);
    console.log("Passed", width, height);
    await page.close();
  }
} finally {
  await browser.close();
}
