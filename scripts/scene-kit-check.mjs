import assert from "node:assert/strict";
import { chromium } from "playwright";
const origin = process.argv[2] ?? "http://localhost:4173";
const browser = await chromium.launch({
  executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH,
});
try {
  for (const width of [390, 1280]) {
    const page = await browser.newPage({
      viewport: { width, height: 844 },
      reducedMotion: "reduce",
    });
    page.setDefaultTimeout(6000);
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto(origin + "/docs/components/scene/", {
      waitUntil: "networkidle",
    });
    const hud = page.locator(".gz-scene__hud button").first();
    await hud.click();
    await page.waitForSelector('.gz-emitter[data-kind="snow"] i');
    const sample = () =>
      page
        .locator(".gz-scene")
        .first()
        .evaluate((el) => ({
          layers: Array.from(
            el.querySelectorAll(".gz-parallax__layer"),
            (layer) => layer.style.cssText,
          ),
          particles: el.querySelector(".gz-emitter").innerHTML,
          hud: el.querySelector("button").getBoundingClientRect().x,
        }));
    const paused = await sample();
    await page.waitForTimeout(120);
    assert.deepEqual(await sample(), paused);
    const seek = async (time) => {
      await page.getByLabel("Scene time in seconds").first().fill(String(time));
      await page.waitForTimeout(80);
      return sample();
    };
    const a = await seek(2),
      b = await seek(5);
    assert.notEqual(a.layers[0], b.layers[0]);
    assert.notEqual(a.particles, b.particles);
    assert.equal(a.hud, b.hud);
    assert.deepEqual(await seek(2), a);
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    await page.goto(origin + "/docs/components/scene-effects/", {
      waitUntil: "networkidle",
    });
    const transition = page.locator(".gz-scene-transition").first();
    await transition.waitFor();
    await transition
      .locator(":scope > div:first-child[inert]")
      .waitFor({ state: "attached" });
    assert.deepEqual(
      await transition.evaluate((el) =>
        Array.from(el.children, (c) => c.inert),
      ),
      [true, false],
    );
    await page.emulateMedia({ reducedMotion: "no-preference" });
    for (const effect of ["iris", "wipe", "fade"]) {
      await page
        .getByRole("button", { name: "Play " + effect, exact: true })
        .first()
        .click();
      await page.waitForSelector(
        ".gz-scene-transition > div:last-child[inert]",
        { state: "attached" },
      );
      await page.waitForSelector(
        ".gz-scene-transition > div:first-child[inert]",
        { state: "attached" },
      );
    }
    assert.deepEqual(errors, []);
    await page.close();
    console.log("Scene checks passed at", width);
  }
} finally {
  await browser.close();
}
