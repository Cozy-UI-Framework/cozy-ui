// Renders the contact sheets of the icons: one PNG per material (Plastic, Liquid Glass, Paper), each with the samples
// at 16, 24 and 32 px, tint off and three colour presets, in the kit's real CSS (packages/goozz-ui/dist, from
// pnpm build:package). Uses the Playwright installed with the system Node (/opt/node22); never installs browsers.
// Run from the repository root: pnpm icons:sheet [out-dir]   (default packages/goozz-ui-icons/sheets)
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = fileURLToPath(new URL(".", import.meta.url));
const root = resolve(here, "../../..");
const out = resolve(process.argv[2] ?? join(here, "../sheets"));
const dist = join(root, "packages/goozz-ui/dist");
if (!existsSync(join(dist, "styles.css"))) throw new Error("packages/goozz-ui/dist/styles.css is missing: run pnpm build:package first");

// The kit's CSS, its fonts resolved from dist.
const css = ["fonts.css", "styles.css", "paper.css"]
  .map((f) => readFileSync(join(dist, f), "utf8").replace(/url\((["']?)\.\//g, `url($1${pathToFileURL(dist).href}/`))
  .join("\n");
const cssFile = join(out, ".kit.css");
mkdirSync(out, { recursive: true });
writeFileSync(cssFile, css);
const pages = JSON.parse(execFileSync(process.execPath, ["--import", join(root, "tests/resolve-ts.mjs"), join(here, "sheet-html.mjs"), cssFile], { cwd: root, maxBuffer: 64 << 20 }).toString());

const require = createRequire(import.meta.url);
const { chromium } = require("/opt/node22/lib/node_modules/playwright");
const browser = await chromium.launch();
try {
  const context = await browser.newContext({ deviceScaleFactor: 2, viewport: { width: 1200, height: 900 } });
  for (const [material, html] of Object.entries(pages)) {
    const file = join(out, `${material}.html`);
    writeFileSync(file, html);
    const tab = await context.newPage();
    await tab.goto(pathToFileURL(file).href);
    await tab.evaluate(() => document.fonts.ready);
    const sheet = await tab.$(".sheet");
    const png = join(out, `goozz-icons-${material}.png`);
    await sheet.screenshot({ path: png });
    console.log(png);
    await tab.close();
  }
} finally {
  await browser.close();
}
