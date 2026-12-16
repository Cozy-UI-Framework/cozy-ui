// Run against a served production build. Pass the origin as the first argument.
import assert from "node:assert/strict";
import { chromium } from "playwright";
const origin = process.argv[2] ?? "http://localhost:4173";
const browser = await chromium.launch({
  executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH,
});
try {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 800 },
    reducedMotion: "reduce",
  });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.setDefaultTimeout(7500);
  const visit = async (slug) => {
    await page.goto(new URL("/docs/components/" + slug + "/", origin).href);
    await page.waitForLoadState("networkidle");
    await page.locator(".doc-preview").first().waitFor();
  };
  const btn = (name) => page.getByRole("button", { name, exact: true });
  const focus = (locator) =>
    locator.evaluate((el) => document.activeElement === el);
  await visit("app-shell");
  const handle = page.locator(".gz-split-pane__handle");
  await handle.waitFor();
  const value = () => handle.getAttribute("aria-valuenow");
  await handle.press("Home");
  assert.equal(await value(), "25");
  await handle.press("Shift+ArrowRight");
  assert.equal(await value(), "35");
  await handle.press("End");
  assert.equal(await value(), "75");
  await handle.dblclick();
  assert.equal(await value(), "53");
  const box = await handle.boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + 12);
  await page.mouse.down();
  await page.mouse.move(box.x - 60, box.y + 12, { steps: 5 });
  await page.mouse.up();
  const resized = await value();
  assert.ok(Number(resized) < 53);
  await page.reload();
  await page.waitForFunction(
    (n) =>
      document
        .querySelector(".gz-split-pane__handle")
        ?.getAttribute("aria-valuenow") === n,
    resized,
  );
  const field = page.locator(".gz-inspector input");
  await field.fill("Winter squash");
  await page.setViewportSize({ width: 390, height: 844 });
  await handle.waitFor({ state: "hidden" });
  await btn("Plots").click();
  await btn("Corn").click();
  await btn("Pumpkin").click();
  assert.equal(await field.inputValue(), "Winter squash");
  await btn("Pumpkin").press("Escape");
  assert.ok(await focus(btn("Plots")));
  await btn("Find plot").click();
  await page.getByRole("combobox").fill("rice");
  await page.keyboard.press("Enter");
  assert.equal(await field.inputValue(), "Rice");
  await visit("command-palette");
  await btn("Open commands").click();
  const search = page.getByRole("combobox");
  await search.waitFor();
  assert.ok(await focus(search));
  await search.fill("nothing here");
  await page.getByText("No matches", { exact: true }).waitFor();
  await search.fill("don hang");
  assert.equal(await page.getByRole("option").count(), 1);
  await search.press("Enter");
  await page.waitForFunction(
    () =>
      document.querySelector(".doc-preview [role=status]")?.textContent ===
      "Check orders",
  );
  await page.waitForFunction(
    () => document.activeElement?.textContent === "Open commands",
  );
  await btn("Open commands").click();
  await search.press("ArrowUp");
  await search.press("Enter");
  await page.getByText("Review sales", { exact: true }).first().waitFor();
  await visit("dashboard");
  await btn("Last week").click();
  assert.ok(
    await page
      .locator(".gz-bar-chart__track")
      .first()
      .evaluate((el) => el.clientWidth > el.parentElement.clientWidth * 0.9),
  );
  await page.getByText("61 kg", { exact: true }).waitFor();
  await btn("Mark read").click();
  await page.getByText("All caught up", { exact: true }).waitFor();
  await btn("Guide").click();
  await btn("Next").click();
  await btn("Back").click();
  await btn("Next").click();
  await btn("Finish").click();
  assert.equal(await page.locator(".gz-onboarding").count(), 0);
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  );
  assert.deepEqual(errors, []);
  console.log("App kit interactions passed");
} finally {
  await browser.close();
}
