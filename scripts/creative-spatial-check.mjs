import { build } from "vite";
import { resolve } from "node:path";
import { chromium } from "playwright";
import assert from "node:assert/strict";
const bundle = await build({
  configFile: false,
  define: { "process.env.NODE_ENV": JSON.stringify("production") },
  logLevel: "error",
  resolve: {
    alias: {
      "@": resolve("src"),
      "@goozz-ui/icons": resolve("packages/goozz-ui-icons/src/react/index.ts"),
    },
  },
  build: {
    write: false,
    lib: {
      entry: resolve("scripts/creative-spatial-fixture.tsx"),
      name: "SpatialCheck",
      formats: ["iife"],
    },
  },
});
const b = await chromium.launch({
  executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH,
  args: [
    "--enable-unsafe-swiftshader",
    "--use-gl=angle",
    "--use-angle=swiftshader",
    "--disable-features=WebXR",
  ],
});
try {
  const page = await b.newPage({ viewport: { width: 720, height: 400 } });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await page.setContent("<main></main>");
  await page.addScriptTag({
    content: bundle[0].output.find((o) => o.type === "chunk").code,
  });
  for (const mode of ["spatial", "ar", "vr", "effects"]) {
    await page.evaluate((m) => window.show(m), mode);
    const canvas = page.locator("canvas").first();
    await canvas.waitFor({ timeout: 15000 });
    await page.waitForTimeout(950);
    const image = await canvas.screenshot({ timeout: 30000 });
    const colors = await page.evaluate(async (data) => {
      const im = new Image();
      im.src = "data:image/png;base64," + data;
      await im.decode();
      const ctx = document.createElement("canvas").getContext("2d");
      ctx.drawImage(im, 0, 0, 128, 72);
      return new Set(
        new Uint32Array(ctx.getImageData(0, 0, 128, 72).data.buffer),
      ).size;
    }, image.toString("base64"));
    console.log(
      mode,
      colors,
      errors.map((s) => s.slice(0, 200)),
    );
    assert.ok(colors > 70, "blank canvas");
    assert.deepEqual(errors, []);
  }
} finally {
  await b.close();
}
