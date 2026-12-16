// Proves that Goozz Spatial enters WebXR. Part 1: an emulated Meta Quest 3 (installed by @goozz-ui/xr-emulator
// through the docs flag ?xr=emulate) enters immersive-vr, then immersive-ar, on the Spatial Button docs page; the scene
// is in view at the headset's default pose; nothing throws; exactly one copy of three is loaded. Part 2: every docs
// page that renders the Spatial demo stage (derived from src/docs/entries and the examples) plus /demos/pump-station/
// is opened WITHOUT the flag in a Chromium whose native WebXR is off; the "Emulated Quest 3" switch is on by default,
// Enter WebXR VR starts a session with the scene in view, Exit VR ends it, and the same for AR. It does NOT prove
// frame rate, optics, multiview or a real GPU (Chromium runs on SwiftShader).
// XR_MATERIAL=plastic (default) | glass | paper: the material the pages start in (data-material on <html>); when set, it
// is also in the screenshot file names.
// XR_NATIVE_XR=1 keeps Chromium's own navigator.xr (no runtime behind it) in part 2 instead of removing it.
// XR_JOBS (default 4, or 1 with XR_MATERIAL=paper) pages in parallel; XR_ONLY=slug,slug limits part 2; XR_ALL_SHOTS=1 saves a screenshot per page and mode.
// Usage: pnpm build && pnpm xr [outDir]      (never builds: it needs dist/)
// Exit: 0 passed, 1 an assertion failed, 2 dist/ is missing. Uses the pre-installed Playwright/Chromium.
import { createRequire } from "node:module";
import { existsSync, mkdirSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { preview } from "vite";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(join(root, "package.json"));
let chromium;
try { ({ chromium } = require("playwright")); } catch { ({ chromium } = require("/opt/node22/lib/node_modules/playwright")); }

const PORT = Number(process.env.XR_PORT ?? 4181);
const PAGE = "/docs/components/spatial-button/";
const STAGE = '[data-slot="spatial-stage"]';
const CHROMIUM_ARGS = ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"];
const MATERIAL = process.env.XR_MATERIAL ?? "plastic";
if (!["plastic", "glass", "paper"].includes(MATERIAL)) {
  console.error(`XR_MATERIAL must be plastic, glass or paper, not "${MATERIAL}".`);
  process.exit(2);
}
// Set only when asked: the pages keep their own material otherwise (plastic by default), and the file names stay as they were.
const MATERIAL_INIT = process.env.XR_MATERIAL ? MATERIAL : null;
const MATERIAL_TAG = MATERIAL_INIT ? `-${MATERIAL_INIT}` : "";
const applyMaterial = (m) => {
  document.addEventListener("DOMContentLoaded", () => { document.documentElement.dataset.material = m; });
};
const MIN_COLORS = 150; // blank if fewer distinct colours (4 bits per channel)
// Paper's pencil shader costs about 3x plastic per pixel under SwiftShader (2.4 fps against 7.4 on spatial-button), so
// parallel paper pages starve each other into timeouts; run them one at a time unless XR_JOBS says otherwise.
const JOBS = Number(process.env.XR_JOBS ?? (MATERIAL === "paper" ? 1 : 4));
// ...and even alone a big paper page (spatial-data-table: 0.4 fps against plastic's 2) needs longer than plastic's waits for a click
// to land, so part 2 waits SLOW times as long on paper.
const SLOW = MATERIAL === "paper" ? 4 : 1;
const MIN_COLORS_PAGE = 60; // part 2: a one-line breadcrumb on a plain console draws few colours, a blank frame draws one or two
const MAX_TOP_SHARE = 0.97; // blank if more of the pixels are one colour
const ALLOWED_ERRORS = [/Offer superseded by a new offerSession call/];
const failures = [];
const started = Date.now();
const check = (ok, message) => {
  console.log(`${ok ? "ok  " : "FAIL"} ${message}`);
  if (!ok) failures.push(message);
};

if (!existsSync(join(root, "dist/index.html"))) {
  console.error('dist/ is missing: run "pnpm build" first.');
  process.exit(2);
}
const outDir = resolve(process.argv[2] ?? join(root, "xr-shots"));
mkdirSync(outDir, { recursive: true });
console.log(`material: ${MATERIAL}${MATERIAL_INIT ? " (set by XR_MATERIAL)" : " (the page default)"}`);
const files = [];
// A hang guard, not a budget: part 2 enters VR and AR on 65 pages, which takes about 15 to 20 minutes on 4 cores (SwiftShader),
// and CI allows 40 minutes (xr.yml). XR_TIMEOUT_S changes it.
const TIMEOUT_S = Number(process.env.XR_TIMEOUT_S ?? 2100);
const watchdog = setTimeout(() => {
  console.error(`xr check timed out after ${TIMEOUT_S} s`);
  process.exit(1);
}, TIMEOUT_S * 1000);
watchdog.unref();


/** Every docs page that renders the Spatial demo stage, read from the docs content: an entry's slug and example ids, and whether that example file uses SpatialDemoFrame. */
function stagePages() {
  const pages = [];
  const walk = (dir) => {
    for (const e of readdirSync(join(root, dir), { withFileTypes: true })) {
      const path = `${dir}/${e.name}`;
      if (e.isDirectory()) walk(path);
      else if (e.name.endsWith(".ts")) {
        const src = readFileSync(join(root, path), "utf8");
        const slug = src.match(/^\s*slug:\s*"([^"]+)"/m)?.[1];
        if (!slug) continue;
        const ids = [...src.matchAll(/^\s*id:\s*"([^"]+)"/gm)].map((m) => m[1]);
        const stage = ids.some((id) => existsSync(join(root, `src/docs/examples/${id}.tsx`)) && readFileSync(join(root, `src/docs/examples/${id}.tsx`), "utf8").includes("SpatialDemoFrame"));
        if (stage) pages.push({ name: slug, path: `/docs/components/${slug}/`, stage: STAGE });
      }
    }
  };
  walk("src/docs/entries");
  pages.sort((a, b) => a.name.localeCompare(b.name));
  pages.push({ name: "pump-station", path: "/demos/pump-station/", stage: '[data-slot="game-shell-stage"]' });
  const only = process.env.XR_ONLY?.split(",").filter(Boolean);
  return only ? pages.filter((p) => only.includes(p.name)) : pages;
}

/** Whether a screenshot of the stage is blank, decoded in the page (no image library). */
async function blankCheck(page, buffer) {
  return page.evaluate(async (b64) => {
    const img = new Image();
    img.src = "data:image/png;base64," + b64;
    await img.decode();
    const canvas = document.createElement("canvas");
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(img, 0, 0);
    const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    const counts = new Map();
    for (let i = 0; i < data.length; i += 4) {
      const key = ((data[i] >> 4) << 8) | ((data[i + 1] >> 4) << 4) | (data[i + 2] >> 4);
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    let top = 0;
    for (const n of counts.values()) if (n > top) top = n;
    return { colors: counts.size, topShare: top / (data.length / 4) };
  }, buffer.toString("base64"));
}

/** One page, no flag: switch on by default, nothing of the emulator loaded yet, then VR and AR each entered and left from the stage's own buttons. Returns the problems found. */
async function checkPage(browser, { name, path, stage }) {
  const problems = [];
  const context = await browser.newContext({ viewport: { width: 900, height: 650 } });
  if (MATERIAL_INIT) await context.addInitScript(applyMaterial, MATERIAL_INIT);
  const page = await context.newPage();
  page.setDefaultTimeout(30000 * SLOW);
  const errors = [];
  const emulatorRequests = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("requestfailed", (request) => console.log("Request failed", request.url().split("?")[0], request.failure()?.errorText));
  page.on("console", (m) => {
    const text = m.text();
    if (m.type() === "error" && !ALLOWED_ERRORS.some((re) => re.test(text))) errors.push(text);
    if (/Multiple instances of Three\.js/.test(text)) errors.push(text);
  });
  page.on("request", (r) => {
    if (/\/src-[^/]*\.js$/.test(new URL(r.url()).pathname)) emulatorRequests.push(r.url());
  });
  const fail = (m) => problems.push(m);
  try {
    await page.goto(`http://localhost:${PORT}${path}`, { waitUntil: "networkidle", timeout: 60000 });
    await page.locator(`${stage} canvas`).first().waitFor({ timeout: 45000 * SLOW });
    await page.waitForTimeout(1000);
    const toggle = page.getByRole("switch", { name: "Emulated Quest 3" }).first();
    if ((await toggle.getAttribute("aria-checked")) !== "true") fail("the Emulated Quest 3 switch is not on by default");
    if (emulatorRequests.length) fail("the emulator was loaded before any press: " + emulatorRequests[0]);
    for (const [label, mode] of [["VR", "immersive-vr"], ["AR", "immersive-ar"]]) {
      const radio = page.locator('[aria-label="Spatial input mode"] [role="radio"]', { hasText: new RegExp(`^${label}$`) });
      if (await radio.count()) await radio.first().click();
      else await page.getByRole("button", { name: label, exact: true }).first().click();
      // On a component stage, choosing VR or AR with the Emulated Quest 3 on enters the session at once (demo-stage.tsx, d626c46),
      // so the "Enter WebXR" button is already "Exit"; only the Pump Station playground still needs the press.
      if (stage !== STAGE) await page.getByRole("button", { name: `Enter WebXR ${label}` }).first().click();
      try {
        await page.getByRole("button", { name: `Exit ${label}` }).first().waitFor({ timeout: 30000 * SLOW });
      } catch {
        fail(`${mode} session did not start`);
        break;
      }
      await page.waitForTimeout(1000);
      if (!(await page.locator('[data-slot="xr-emulated-badge"]').count())) fail(`${mode}: no "Emulated Quest 3 session" badge`);
      const buffer = await page.locator(stage).first().screenshot({ timeout: 20000 * SLOW });
      if (process.env.XR_ALL_SHOTS) {
        const file = join(outDir, `${name}${MATERIAL_TAG}-${label.toLowerCase()}.png`);
        await page.locator(stage).first().screenshot({ path: file });
        files.push(file);
      }
      const { colors, topShare } = await blankCheck(page, buffer);
      if (colors < MIN_COLORS_PAGE || topShare > MAX_TOP_SHARE) fail(`${mode}: the scene is not in view (colors ${colors}, top share ${topShare.toFixed(3)})`);
      await page.getByRole("button", { name: `Exit ${label} session` }).click(); // the bar above the emulator's page-wide layer
      try {
        await page.getByRole("button", { name: `Enter WebXR ${label}` }).first().waitFor({ timeout: 15000 * SLOW });
      } catch {
        fail(`${mode} session did not end`);
        break;
      }
    }
    if (errors.length) fail("page error: " + errors[0].split("\n")[0]);
  } catch (e) {
    fail("the run stopped: " + String(e.message).split("\n")[0]);
    await page.screenshot({ path: join(outDir, `failure-${name}.png`) }).catch(() => {});
  } finally {
    await context.close();
  }
  return problems;
}

const server = await preview({ root, preview: { port: PORT, strictPort: true }, logLevel: "error" });
let browser;
try {
  browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH, args: CHROMIUM_ARGS });
  const url = `http://localhost:${PORT}${PAGE}`;

  // Assertion 0: without the flag the page has no WebXR runtime.
  const plain = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  await plain.goto(url, { waitUntil: "networkidle" });
  const native = await plain.evaluate(async () =>
    navigator.xr
      ? [await navigator.xr.isSessionSupported("immersive-vr").catch(() => false), await navigator.xr.isSessionSupported("immersive-ar").catch(() => false)]
      : [false, false],
  );
  await plain.close();
  check(!native[0] && !native[1], "without ?xr=emulate the page has no WebXR runtime");

  const pageErrors = [];
  const consoleErrors = [];
  const threeCopies = [];
  const emulatorChunks = [];
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  if (MATERIAL_INIT) await page.addInitScript(applyMaterial, MATERIAL_INIT);
  page.on("pageerror", (e) => pageErrors.push(e.message));
  page.on("requestfailed", (request) => console.log("Request failed", request.url().split("?")[0], request.failure()?.errorText));
  page.on("console", (m) => {
    const text = m.text();
    if (m.type() === "error" && !ALLOWED_ERRORS.some((re) => re.test(text))) consoleErrors.push(text);
    if (/Multiple instances of Three\.js/.test(text)) threeCopies.push(text);
  });
  page.on("request", (r) => {
    if (/\/emulate-[^/]*\.js/.test(r.url())) emulatorChunks.push(r.url());
  });

  /** Screenshot of the stage, then whether it is blank, decoded in the page (no image library). */
  async function shot(name) {
    const file = join(outDir, name + MATERIAL_TAG + ".png");
    const buffer = await page.locator(STAGE).screenshot({ path: file });
    files.push(file);
    const { colors, topShare } = await page.evaluate(async (b64) => {
      const img = new Image();
      img.src = "data:image/png;base64," + b64;
      await img.decode();
      const canvas = document.createElement("canvas");
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0);
      const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      const counts = new Map();
      for (let i = 0; i < data.length; i += 4) {
        const key = ((data[i] >> 4) << 8) | ((data[i + 1] >> 4) << 4) | (data[i + 2] >> 4);
        counts.set(key, (counts.get(key) ?? 0) + 1);
      }
      let top = 0;
      for (const n of counts.values()) if (n > top) top = n;
      return { colors: counts.size, topShare: top / (data.length / 4) };
    }, buffer.toString("base64"));
    check(colors >= MIN_COLORS && topShare <= MAX_TOP_SHARE, `${name}: the scene is in view (colors ${colors}, top share ${topShare.toFixed(3)})`);
  }
  const sessions = () => page.evaluate(() => window.__xrSessions.map((s) => ({ mode: s.mode, ended: s.ended })));
  const endLast = async () => {
    await page.evaluate(() => window.__xrSessions.at(-1).session.end());
    await page.waitForFunction(() => window.__xrSessions.at(-1).ended, null, { timeout: 10000 });
  };
  const radio = (label) => page.locator('[aria-label="Spatial input mode"] [role="radio"]', { hasText: new RegExp(`^${label}$`) });

  try {
    await page.goto(url + "?xr=emulate", { waitUntil: "networkidle" });
    await page.waitForSelector(`${STAGE} canvas`, { timeout: 20000 });
    await page.waitForTimeout(2500);
    // Record sessions after the page is up, so it wraps the emulator's navigator.xr.
    await page.evaluate(() => {
      const xr = navigator.xr;
      const request = xr.requestSession.bind(xr);
      window.__xrSessions = [];
      xr.requestSession = async (mode, init) => {
        const session = await request(mode, init);
        const record = { mode, session, ended: false };
        session.addEventListener("end", () => {
          record.ended = true;
        });
        window.__xrSessions.push(record);
        return session;
      };
    });
    const supported = await page.evaluate(async () => [await navigator.xr.isSessionSupported("immersive-vr"), await navigator.xr.isSessionSupported("immersive-ar")]);
    check(supported[0] && supported[1], "with ?xr=emulate the headset supports immersive-vr and immersive-ar");
    await shot("desktop");

    // Choosing a mode with the emulated headset on enters its session at once (demo-stage.tsx, d626c46): no "Enter WebXR" press.
    await radio("VR").click();
    await page.waitForFunction(() => window.__xrSessions.length === 1, null, { timeout: 15000 });
    const vr = await sessions();
    check(vr.length === 1 && vr[0].mode === "immersive-vr" && !vr[0].ended, "an immersive-vr session started");
    check((await page.getByRole("button", { name: "Exit VR", exact: true }).count()) === 1, 'the stage shows "Exit VR"');
    await page.waitForTimeout(2000);
    await shot("vr");
    await endLast();

    await radio("AR").click();
    await page.waitForFunction(() => window.__xrSessions.length === 2, null, { timeout: 15000 });
    const ar = await sessions();
    check(ar.length === 2 && ar[1].mode === "immersive-ar" && !ar[1].ended, "an immersive-ar session started");
    await page.waitForTimeout(2000);
    await shot("ar");
    await endLast();

    check(pageErrors.length === 0, "the page threw no error" + (pageErrors.length ? ": " + pageErrors[0] : ""));
    check(consoleErrors.length === 0, "no console error" + (consoleErrors.length ? ": " + consoleErrors[0] : ""));
    check(threeCopies.length === 0 && typeof (await page.evaluate(() => window.__THREE__)) === "string", "exactly one copy of three is loaded");
    check(emulatorChunks.length === 0, "the @pmndrs/xr emulator chunk (devui, sem, a second three) was never loaded");
  } catch (e) {
    check(false, "the run stopped: " + String(e.message).split("\n")[0]);
    await page.screenshot({ path: join(outDir, "failure.png") }).catch(() => {});
  }
} finally {
  await browser?.close();
}

// Part 2: every stage page, without the flag, native WebXR off.
let browser2;
try {
  const pages = stagePages();
  console.log(`part 2: ${pages.length} pages (${pages.filter((p) => p.name !== "pump-station").length} component pages, ${pages.filter((p) => p.name === "pump-station").length} Pump Station), ${JOBS} in parallel`);
  browser2 = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH, args: process.env.XR_NATIVE_XR ? CHROMIUM_ARGS : [...CHROMIUM_ARGS, "--disable-features=WebXR,WebXRARModule"] });
  const queue = [...pages];
  const results = [];
  await Promise.all(
    Array.from({ length: JOBS }, async () => {
      for (let p = queue.shift(); p; p = queue.shift()) {
        const t0 = Date.now();
        let problems = await checkPage(browser2, p);
        if (problems.length) problems = await checkPage(browser2, p); // one retry: SwiftShader under load can miss a timeout
        results.push({ name: p.name, problems });
        const ok = problems.length === 0;
        console.log(`${ok ? "ok  " : "FAIL"} ${p.name} (${((Date.now() - t0) / 1000).toFixed(1)} s)${ok ? "" : ": " + problems.join("; ")}`);
        if (!ok) failures.push(`${p.name}: ${problems.join("; ")}`);
      }
    }),
  );
  const passed = results.filter((r) => !r.problems.length).length;
  console.log(`part 2: ${passed}/${pages.length} pages entered VR and AR, left both, scene in view`);
  if (!pages.length) check(false, "part 2 found no stage pages");
} catch (e) {
  check(false, "part 2 stopped: " + String(e.message).split("\n")[0]);
} finally {
  await browser2?.close();
}
await server.close();
console.log("screenshots:");
for (const file of files) console.log("  " + file);
console.log(`runtime ${((Date.now() - started) / 1000).toFixed(0)} s`);
console.log(failures.length ? `xr check FAILED (${failures.length})` : "xr check passed");
console.log("SwiftShader, no GPU: proves sessions, rendering and errors, not frame rate, optics or multiview.");
process.exit(failures.length ? 1 : 0);
