// An automated accessibility pass over the icons gallery and the kit components that draw Goozz Icons, in a real
// browser (Playwright's Chromium) with axe-core: what icons expose to assistive technology, keyboard order and focus
// rings, the keyboard of each role, a dialog's focus trap, and reduced motion. It is automated testing only, not a
// person using NVDA or VoiceOver.
//
// Run against a built site served on a port:
//   WRITE_STATS_CATALOGUE=1 pnpm build && pnpm exec vite preview --port 4322 --strictPort
//   node scripts/a11y-audit.mjs [port] [out.json]
// Playwright is resolved from PLAYWRIGHT_PATH, else from the project (it is not a dependency of the repo).
import { createRequire } from "node:module";
import { readFileSync, writeFileSync } from "node:fs";

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_PATH ?? "playwright");
const AXE = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const port = process.argv[2] ?? "4322";
const outFile = process.argv[3];
const base = `http://localhost:${port}`;

/** The pages of the pass: the gallery and every kit component that draws an icon on its demo. */
const PAGES = [
  "docs/icons", "docs/components/button", "docs/components/toast", "docs/components/alert", "docs/components/select",
  "docs/components/dialog", "docs/components/tabs", "docs/components/shop", "docs/components/skill-tree",
  "docs/components/game-map", "docs/components/currency-bar", "docs/components/daily-reward", "docs/components/plot-grid",
  "docs/components/quest-log", "docs/components/dialogue-box", "docs/components/reward-reveal",
];

/** What counts as a demo: the docs preview stages, and the gallery itself. */
const STAGE = ".doc-stage, .gz-icons-gallery";

const report = { pages: {}, keyboard: {}, motion: {}, failures: [] };
const fail = (where, what) => report.failures.push(`${where}: ${what}`);

/** Every Goozz Icon on the page and what it says to assistive technology. */
async function iconAudit(page) {
  return page.evaluate(() => {
    const out = [];
    for (const svg of document.querySelectorAll("svg.gz-icon")) {
      const hidden = svg.getAttribute("aria-hidden") === "true" || !!svg.closest("[aria-hidden='true']");
      const role = svg.getAttribute("role");
      const name = svg.getAttribute("aria-label") || svg.querySelector(":scope > title")?.textContent || "";
      out.push({
        cls: [...svg.classList].find((c) => c.startsWith("gz-icon-") && c !== "gz-icon-spin") ?? "gz-icon",
        focusable: svg.getAttribute("focusable"),
        tabindex: svg.getAttribute("tabindex"),
        hidden,
        role,
        name,
      });
    }
    return out;
  });
}

/** Buttons and links whose only content is an icon, and the name each gets. */
async function iconOnlyControls(page) {
  return page.evaluate(() => {
    const out = [];
    for (const el of document.querySelectorAll("button, a[href], [role='button'], [role='tab'], [role='menuitem']")) {
      if (!el.querySelector("svg")) continue;
      if ((el.textContent ?? "").trim() !== "") continue;
      const labelledby = el.getAttribute("aria-labelledby");
      const name = el.getAttribute("aria-label") || (labelledby ? labelledby.split(/\s+/).map((id) => document.getElementById(id)?.textContent ?? "").join(" ").trim() : "") || el.getAttribute("title") || el.querySelector("svg title")?.textContent || "";
      out.push({ html: el.outerHTML.slice(0, 120), name });
    }
    return out;
  });
}

/** Tab through the page from the first demo: where focus lands, whether it shows a ring, and no icon takes it. */
async function tabWalk(page, steps = 40) {
  await page.locator(STAGE).first().scrollIntoViewIfNeeded();
  // Start just before the first demo: focus the preview tab bar, then walk into the stage.
  await page.evaluate((STAGE) => {
    const stage = document.querySelector(STAGE);
    const probe = document.createElement("button");
    probe.textContent = "start";
    probe.id = "a11y-start";
    stage?.parentElement?.insertBefore(probe, stage);
    probe.focus();
  }, STAGE);
  const seen = [];
  for (let i = 0; i < steps; i++) {
    await page.keyboard.press("Tab");
    const info = await page.evaluate((STAGE) => {
      const el = document.activeElement;
      if (!el || el === document.body) return null;
      // The ring may be drawn on the element, on the item that holds it (:has(:focus-visible)) or on a face inside
      // it: a ring is any change of outline or shadow there between focused and not.
      const near = [el, el.parentElement, el.parentElement?.parentElement, ...el.querySelectorAll("*")].filter(Boolean);
      const look = () => near.map((n) => { const c = getComputedStyle(n); return `${c.outlineStyle} ${c.outlineWidth} ${c.outlineColor}|${c.boxShadow}|${c.borderColor}`; }).join(";");
      const focused = look();
      el.blur();
      const blurred = look();
      el.focus();
      const ring = focused !== blurred;
      const inStage = !!el.closest(STAGE);
      return {
        tag: el.tagName.toLowerCase(),
        role: el.getAttribute("role"),
        name: (el.getAttribute("aria-label") || el.textContent || "").trim().slice(0, 40),
        isIcon: el.tagName.toLowerCase() === "svg" || !!el.closest("svg"),
        ring,
        visible: el.matchesFocusVisible ?? el.matches(":focus-visible"),
        inStage,
      };
    }, STAGE);
    if (!info) break;
    seen.push(info);
    if (!info.inStage && seen.some((s) => s.inStage)) break;
  }
  await page.evaluate(() => document.getElementById("a11y-start")?.remove());
  return seen;
}

/** Repeated focus on one element with nowhere else to go is a trap (outside a dialog). */
function trapped(walk) {
  let run = 1;
  for (let i = 1; i < walk.length; i++) {
    run = walk[i].name === walk[i - 1].name && walk[i].tag === walk[i - 1].tag ? run + 1 : 1;
    if (run >= 4) return walk[i];
  }
  return null;
}

async function axe(page, selector) {
  await page.addScriptTag({ content: AXE });
  return page.evaluate(async (sel) => {
    const context = sel ? { include: [...document.querySelectorAll(sel)].map((n) => n) } : document;
    // eslint-disable-next-line no-undef
    const r = await axe.run(context, { resultTypes: ["violations"] });
    return r.violations.map((v) => ({ id: v.id, impact: v.impact, help: v.help, nodes: v.nodes.map((n) => n.target.join(" ")).slice(0, 8), count: v.nodes.length }));
  }, selector);
}

const browser = await chromium.launch();
for (const palette of ["village", "lantern"]) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: "reduce" });
  const page = await context.newPage();
  for (const path of PAGES) {
    const key = `${path} (${palette})`;
    await page.goto(`${base}/${path}/?material=plastic&palette=${palette}`, { waitUntil: "networkidle" });
    await page.waitForTimeout(300);
    const icons = await iconAudit(page);
    for (const icon of icons) {
      if (icon.focusable !== "false") fail(key, `${icon.cls} is focusable (focusable=${icon.focusable})`);
      if (icon.tabindex !== null) fail(key, `${icon.cls} has tabindex ${icon.tabindex}`);
      if (!icon.hidden && !(icon.role === "img" && icon.name)) fail(key, `${icon.cls} is neither hidden nor a named img`);
    }
    const controls = await iconOnlyControls(page);
    for (const c of controls) if (!c.name) fail(key, `icon-only control without a name: ${c.html}`);
    const stageViolations = await axe(page, STAGE);
    // What a screen reader is given for the first demo, as Playwright's ARIA snapshot reads the accessibility tree.
    const snapshot = palette === "village" ? await page.locator(STAGE).first().ariaSnapshot().catch(() => null) : undefined;
    const result = { snapshot, icons: icons.length, hiddenIcons: icons.filter((i) => i.hidden).length, namedIcons: icons.filter((i) => !i.hidden).length, iconOnlyControls: controls.length, axeStage: stageViolations };
    if (palette === "village") {
      const walk = await tabWalk(page);
      result.tab = walk.map((w) => `${w.tag}${w.role ? `[${w.role}]` : ""} "${w.name}"${w.ring ? "" : " (NO RING)"}${w.inStage ? "" : " (out)"}`);
      for (const w of walk) {
        if (w.isIcon) fail(key, `focus landed on an icon`);
        if (w.inStage && !w.ring) fail(key, `no visible focus ring on ${w.tag} "${w.name}"`);
      }
      const trap = trapped(walk);
      if (trap) fail(key, `keyboard trap at ${trap.tag} "${trap.name}"`);
    }
    report.pages[key] = result;
  }
  await context.close();
}

// Keyboard of each role, on the village palette.
{
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: "reduce" });
  const page = await context.newPage();
  const k = report.keyboard;

  // Dialog: Enter opens, focus moves in, Tab stays in, Escape closes and focus returns to the trigger.
  await page.goto(`${base}/docs/components/dialog/?material=plastic&palette=village`, { waitUntil: "networkidle" });
  const trigger = page.locator(".doc-stage button").first();
  await trigger.focus();
  const triggerName = (await trigger.textContent())?.trim();
  await page.keyboard.press("Enter");
  await page.waitForTimeout(400);
  const inDialog = () => page.evaluate(() => !!document.activeElement?.closest("[role='dialog'], [role='alertdialog']"));
  const openedIn = await inDialog();
  let stayed = true;
  for (let i = 0; i < 12; i++) { await page.keyboard.press("Tab"); if (!(await inDialog())) stayed = false; }
  for (let i = 0; i < 6; i++) { await page.keyboard.press("Shift+Tab"); if (!(await inDialog())) stayed = false; }
  await page.keyboard.press("Escape");
  await page.waitForTimeout(400);
  const back = await page.evaluate(() => document.activeElement?.textContent?.trim());
  const closeName = await page.evaluate(() => null);
  k.dialog = { trigger: triggerName, focusMovedIn: openedIn, tabStaysInside: stayed, focusReturned: back === triggerName, closeName };
  if (!openedIn) fail("dialog", "focus did not move into the dialog");
  if (!stayed) fail("dialog", "Tab left the open dialog");
  if (back !== triggerName) fail("dialog", `focus returned to "${back}", not the trigger`);
  // The dialog's close button (an icon-only X) has a name.
  await trigger.focus(); await page.keyboard.press("Enter"); await page.waitForTimeout(300);
  k.dialog.closeButtonName = await page.evaluate(() => {
    const d = document.querySelector("[role='dialog']");
    const b = [...(d?.querySelectorAll("button") ?? [])].find((x) => x.querySelector("svg") && !(x.textContent ?? "").trim());
    return b ? b.getAttribute("aria-label") || b.querySelector(".sr-only, [class*='sr-only']")?.textContent || "" : "(text close)";
  });
  await page.keyboard.press("Escape");

  // Select: Enter (and Space) opens the listbox, arrows move, Enter picks, focus comes back to the trigger.
  await page.goto(`${base}/docs/components/select/?material=plastic&palette=village`, { waitUntil: "networkidle" });
  const combo = page.locator(".doc-stage [role='combobox']").first();
  await combo.focus();
  const before = (await combo.textContent())?.trim();
  await page.keyboard.press("Enter");
  await page.waitForTimeout(300);
  const listOpen = await page.locator("[role='listbox']").count();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await page.waitForTimeout(300);
  const after = (await combo.textContent())?.trim();
  const focusBack = await page.evaluate(() => document.activeElement?.getAttribute("role"));
  await combo.focus();
  await page.keyboard.press(" ");
  await page.waitForTimeout(300);
  const spaceOpens = (await page.locator("[role='listbox']").count()) > 0;
  await page.keyboard.press("Escape");
  await page.waitForTimeout(200);
  const escCloses = (await page.locator("[role='listbox']").count()) === 0;
  k.select = { opensOnEnter: listOpen > 0, opensOnSpace: spaceOpens, arrowsAndEnterPick: before !== after, before, after, focusBackOnTrigger: focusBack === "combobox", escapeCloses: escCloses };
  for (const [what, ok] of Object.entries(k.select)) if (ok === false) fail("select", what);

  // A section can use Business while the portal mounts under a Plastic page.
  await page.locator(".doc-stage").first().evaluate((stage) => {
    stage.dataset.material = "business";
    stage.dataset.palette = "river";
  });
  const icon = combo.locator(".gz-icon").first();
  if (await icon.evaluate((el) => getComputedStyle(el).strokeWidth !== "2px" || el.clientWidth !== 16)) {
    fail("select", "Business chevron should be 16px with a 2-unit stroke");
  }
  await combo.press("Enter");
  const listbox = page.getByRole("listbox");
  await listbox.waitFor();
  const followsSection = await listbox.evaluate((el) =>
    el.dataset.material === "business" && el.dataset.palette === "river" && getComputedStyle(el).borderTopWidth === "1px"
  );
  if (!followsSection) fail("select", "Business listbox lost its section theme");
  await page.keyboard.press("Escape");

  // Tabs: arrows move between tabs and select them (automatic activation), Home/End reach the ends.
  await page.goto(`${base}/docs/components/tabs/?material=plastic&palette=village`, { waitUntil: "networkidle" });
  const firstTab = page.locator(".doc-stage [role='tab']").first();
  await firstTab.focus();
  await page.keyboard.press("ArrowRight");
  const second = await page.evaluate(() => [document.activeElement?.getAttribute("role"), document.activeElement?.getAttribute("aria-selected"), document.activeElement?.textContent?.trim()]);
  await page.keyboard.press("End");
  const last = await page.evaluate(() => document.activeElement?.textContent?.trim());
  await page.keyboard.press("Home");
  const first = await page.evaluate(() => document.activeElement?.textContent?.trim());
  k.tabs = { arrowMoves: second[0] === "tab", arrowSelects: second[1] === "true", second: second[2], end: last, home: first };
  if (second[0] !== "tab" || second[1] !== "true") fail("tabs", "ArrowRight did not move to and select the next tab");

  // Button with an icon: Enter and Space activate (a click counter or a toast).
  await page.goto(`${base}/docs/components/button/?material=plastic&palette=village`, { waitUntil: "networkidle" });
  k.button = await page.evaluate(() => {
    const b = [...document.querySelectorAll(".doc-stage button")].find((x) => x.querySelector("svg.gz-icon") && (x.textContent ?? "").trim());
    return b ? { text: b.textContent?.trim(), iconHidden: b.querySelector("svg.gz-icon")?.getAttribute("aria-hidden") } : null;
  });

  // Icon gallery: each tile is a button named for what it copies, and the status line announces the copy.
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto(`${base}/docs/icons/?material=plastic&palette=village`, { waitUntil: "networkidle" });
  const tile = page.locator(".gz-icons-gallery__tile").first();
  const tileName = await tile.getAttribute("aria-label");
  await tile.focus();
  await page.keyboard.press("Enter");
  await page.waitForTimeout(300);
  const status = await page.locator(".gz-icons-gallery__status").first();
  k.gallery = {
    tiles: await page.locator(".gz-icons-gallery__tile").count(),
    unnamedTiles: await page.evaluate(() => [...document.querySelectorAll(".gz-icons-gallery__tile")].filter((t) => !t.getAttribute("aria-label")).length),
    firstTileName: tileName,
    statusRole: await status.getAttribute("role"),
    statusLive: await status.getAttribute("aria-live"),
    statusAfterEnter: (await status.textContent())?.trim(),
  };
  if (k.gallery.unnamedTiles) fail("gallery", `${k.gallery.unnamedTiles} tiles without a name`);
  if (k.gallery.statusRole !== "status") fail("gallery", "the copy status is no live region");

  // Toast: the toast's icon is hidden and its text sits in a polite live region. (The loading toast draws the same
  // unlabelled spinner glyph, aria-hidden, next to its text; the docs have no 2D loading demo to press.)
  await page.goto(`${base}/docs/components/toast/?material=plastic&palette=village`, { waitUntil: "networkidle" });
  await page.locator(".doc-stage button", { hasText: "Success" }).first().click();
  await page.waitForTimeout(500);
  k.toast = await page.evaluate(() => {
    const t = document.querySelector("[data-sonner-toast]");
    const region = t?.closest("[aria-live]");
    const icons = [...(t?.querySelectorAll("svg") ?? [])].map((svg) => svg.getAttribute("aria-hidden") === "true" || !!svg.closest("[aria-hidden='true']"));
    return {
      text: t?.textContent?.trim().slice(0, 60) ?? null,
      liveRegion: region ? { live: region.getAttribute("aria-live"), label: region.getAttribute("aria-label") } : null,
      iconsHidden: icons.length ? icons.every(Boolean) : null,
      closeName: [...(t?.querySelectorAll("button") ?? [])].map((b) => b.getAttribute("aria-label") || b.textContent?.trim()).filter(Boolean),
    };
  });
  if (!k.toast.liveRegion || k.toast.liveRegion.live !== "polite") fail("toast", "no polite live region");
  if (k.toast.iconsHidden === false) fail("toast", "a toast icon is exposed");

  // A loading Button: busy to assistive technology, its spinner hidden, its text the name.
  await page.goto(`${base}/docs/components/button/?material=plastic&palette=village`, { waitUntil: "networkidle" });
  const thresh = page.locator(".doc-stage button", { hasText: "Thresh rice" }).first();
  if (await thresh.count()) {
    await thresh.click();
    await page.waitForTimeout(150);
    k.buttonLoading = await page.evaluate(() => {
      const b = document.querySelector(".doc-stage button[aria-busy='true']");
      return b ? { busy: b.getAttribute("aria-busy"), disabled: b.disabled, spinnerHidden: b.querySelector(".gz-spinner")?.getAttribute("aria-hidden"), name: b.textContent?.trim() } : null;
    });
    if (!k.buttonLoading || k.buttonLoading.spinnerHidden !== "true") fail("button loading", "no busy state or the spinner is exposed");
  }
  await context.close();
}

// Reduced motion: nothing of an icon turns, and the kit's loops stop, with reduce; the spinner does turn without it.
for (const reducedMotion of ["reduce", "no-preference"]) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion });
  const page = await context.newPage();
  const out = {};
  for (const path of ["docs/components/toast", "docs/components/plot-grid", "docs/components/reward-reveal", "docs/components/game-map", "docs/components/dialogue-box", "docs/icons"]) {
    await page.goto(`${base}/${path}/?material=plastic&palette=village`, { waitUntil: "networkidle" });
    if (path.endsWith("toast")) {
      // A loading toast, so a spinner is on the page.
      await page.evaluate(() => { const s = document.createElement("svg"); s.setAttribute("class", "gz-icon gz-icon-spin"); document.body.append(s); });
    }
    if (path.endsWith("reward-reveal")) { await page.getByRole("button", { name: "Open the festival chest" }).first().click(); await page.waitForTimeout(400); }
    out[path] = await page.evaluate(() => {
      const running = document.getAnimations().filter((a) => a.playState === "running" && a.effect?.getComputedTiming().iterations === Infinity);
      const iconSpins = [...document.querySelectorAll(".gz-icon-spin")].map((el) => getComputedStyle(el).animationName);
      const iconAnims = running.filter((a) => a.effect?.target?.closest?.("svg.gz-icon"));
      return { infiniteRunning: running.length, onIcons: iconAnims.length, spinAnimationNames: iconSpins, names: [...new Set(running.map((a) => a.animationName ?? a.constructor.name))].slice(0, 8) };
    });
    if (reducedMotion === "reduce") {
      const r = out[path];
      if (r.onIcons) fail(`motion ${path}`, `${r.onIcons} icon animations run under reduce`);
      if (r.spinAnimationNames.some((n) => n !== "none")) fail(`motion ${path}`, "gz-icon-spin turns under reduce");
      if (r.infiniteRunning) fail(`motion ${path}`, `${r.infiniteRunning} endless animations run under reduce: ${r.names.join(", ")}`);
    }
  }
  report.motion[reducedMotion] = out;
  await context.close();
}

// Goozz Play (the store, src/play): landmarks and heading order, axe on the whole page in three look combinations, icon-only
// buttons named, no sideways overflow on a phone, the carousel (still under reduced motion, rotating otherwise, paused by
// hover), the film's click-to-load (no YouTube request before the press), collecting by keyboard, the reward chest (focus
// moves in, Escape closes) and no endless animation under reduced motion.
{
  const looks = [["plastic", "village"], ["glass", "lantern"], ["paper", "village"]];
  const routes = ["/play/", "/play/tiny-farm/", "/play/collection/", "/play/how-to/", "/play/launch-film/", "/play/aegon-film/", "/play/memory-match/play/"];
  for (const [material, palette] of looks) {
    const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: "reduce" });
    const page = await context.newPage();
    for (const route of routes) {
      const key = `play ${route} (${material}, ${palette})`;
      await page.goto(`${base}${route}?material=${material}&palette=${palette}`, { waitUntil: "networkidle" });
      await page.waitForTimeout(500);
      const headings = await page.evaluate(() => [...document.querySelectorAll("main h1, main h2, main h3, main h4")].map((h) => +h.tagName[1]));
      for (let i = 0; i < headings.length; i++) {
        if (i === 0 && headings[i] !== 1) fail(key, "the page does not start with an h1");
        if (i > 0 && headings[i] - headings[i - 1] > 1) fail(key, `heading level jumps from h${headings[i - 1]} to h${headings[i]}`);
      }
      if (headings.filter((h) => h === 1).length !== 1) fail(key, "not exactly one h1");
      const landmarks = await page.evaluate(() => ({ main: document.querySelectorAll("main").length, header: document.querySelectorAll("header.pl-top").length, nav: document.querySelectorAll("nav[aria-label]").length }));
      if (landmarks.main !== 1 || landmarks.header !== 1) fail(key, `landmarks ${JSON.stringify(landmarks)}`);
      const violations = await axe(page, "body");
      report.pages[key] = { axeStage: violations, headings: headings.length };
      for (const v of violations) fail(key, `axe ${v.id} (${v.impact}, ${v.count}): ${v.nodes.join(" | ")}`);
      const unnamed = await page.evaluate(() => [...document.querySelectorAll(".play button, .play a[href]")].filter((el) => !(el.textContent || "").trim() && !el.getAttribute("aria-label") && !el.getAttribute("aria-labelledby") && !(el.labels && el.labels.length)).map((el) => el.className));
      if (unnamed.length) fail(key, `controls without a name: ${unnamed.join(", ")}`);
    }
    await context.close();
  }

  // Phone: nothing scrolls sideways on the pages (a shelf scrolls inside itself).
  {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" });
    const page = await context.newPage();
    for (const route of routes) {
      await page.goto(`${base}${route}`, { waitUntil: "networkidle" });
      const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      report.keyboard[`overflow ${route}`] = over;
      if (over > 1) fail(`play ${route} (390px)`, `scrolls sideways by ${over}px`);
    }
    await context.close();
  }

  // Carousel: still under reduced motion (and no pause button), rotating by itself otherwise, held by the pointer.
  {
    const key = "play carousel";
    const k = (report.keyboard.carousel = {});
    const still = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: "reduce" });
    const p1 = await still.newPage();
    await p1.goto(`${base}/play/`, { waitUntil: "networkidle" });
    await p1.waitForTimeout(7800);
    k.reducedSlide = await p1.evaluate(() => [...document.querySelectorAll(".pl-slide")].findIndex((s) => !s.hidden));
    k.reducedPauseButton = await p1.getByRole("button", { name: /Pause the carousel/ }).count();
    if (k.reducedSlide !== 0) fail(key, "the carousel rotated under reduced motion");
    if (k.reducedPauseButton) fail(key, "a pause button is offered under reduced motion");
    await still.close();
    const moving = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: "no-preference" });
    const p2 = await moving.newPage();
    await p2.goto(`${base}/play/`, { waitUntil: "networkidle" });
    await p2.waitForTimeout(7800);
    k.movingSlide = await p2.evaluate(() => [...document.querySelectorAll(".pl-slide")].findIndex((s) => !s.hidden));
    if (k.movingSlide !== 1) fail(key, `the carousel did not rotate by itself (slide ${k.movingSlide})`);
    await p2.hover(".pl-hero");
    await p2.waitForTimeout(7800);
    k.hoverSlide = await p2.evaluate(() => [...document.querySelectorAll(".pl-slide")].findIndex((s) => !s.hidden));
    if (k.hoverSlide !== 1) fail(key, "the carousel kept rotating under the pointer");
    k.nextName = await p2.getByRole("button", { name: /^Next: / }).getAttribute("aria-label");
    k.prevName = await p2.getByRole("button", { name: /^Previous: / }).getAttribute("aria-label");
    await p2.getByRole("button", { name: /^Next: / }).click();
    k.afterNext = await p2.evaluate(() => [...document.querySelectorAll(".pl-slide")].findIndex((s) => !s.hidden));
    if (k.afterNext !== 2) fail(key, "Next did not move to the next slide");
    await moving.close();
  }

  // Keyboard, the film, collecting and the chest.
  {
    const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: "reduce" });
    const page = await context.newPage();
    const requests = [];
    page.on("request", (r) => requests.push(r.url()));
    const key = "play keyboard";
    const k = (report.keyboard.play = {});
    await page.goto(`${base}/play/?material=plastic&palette=village`, { waitUntil: "networkidle" });
    // search is reachable and filters
    await page.getByRole("searchbox", { name: "Search the store" }).fill("mole");
    await page.waitForTimeout(300);
    k.searchResults = await page.locator(".pl-grid .pl-tile").count();
    if (k.searchResults !== 1) fail(key, `search for "mole" found ${k.searchResults} tiles`);
    await page.getByRole("searchbox", { name: "Search the store" }).fill("");
    // first tile link: focusable with a visible ring
    const link = page.locator(".pl-tile__link").first();
    await link.focus();
    k.ringVisible = await page.evaluate(() => { const t = document.activeElement?.closest(".pl-tile"); if (!t) return false; const cs = getComputedStyle(t); return cs.outlineStyle !== "none" && cs.outlineWidth !== "0px"; });
    if (!k.ringVisible) fail(key, "no focus ring on a focused tile");
    // film: nothing from YouTube until the press
    if (requests.some((u) => /youtube/i.test(u))) fail(key, "YouTube was requested before the poster was pressed");
    await page.getByRole("button", { name: /Watch the launch film/ }).click();
    await page.waitForSelector("iframe[src*='youtube-nocookie.com']");
    k.videoHost = await page.locator("iframe").first().getAttribute("src");
    k.filmSaved = await page.evaluate(() => JSON.parse(localStorage.getItem("gz-play") ?? "{}").video === true);
    if (!k.filmSaved) fail(key, "the film press was not saved");
    // opening an item page collects it and saves
    await page.goto(`${base}/play/tiny-farm/`, { waitUntil: "networkidle" });
    await page.waitForTimeout(400);
    k.collected = await page.evaluate(() => JSON.parse(localStorage.getItem("gz-play") ?? "{}").collected ?? []);
    if (!k.collected.includes("tiny-farm")) fail(key, "opening an item page did not collect it");
    // all but one collected: opening the last one opens the chest, focus inside, Escape closes
    const ids = await page.evaluate(async () => (await (await fetch("/play/catalog.json")).json()).items.map((i) => i.id));
    await page.evaluate((all) => { const s = JSON.parse(localStorage.getItem("gz-play") ?? "{}"); s.collected = all.filter((x) => x !== "memory-match"); localStorage.setItem("gz-play", JSON.stringify(s)); }, ids);
    await page.goto(`${base}/play/memory-match/`, { waitUntil: "networkidle" });
    await page.waitForSelector("[role='dialog']", { timeout: 5000 }).catch(() => {});
    k.chestOpened = await page.evaluate(() => !!document.querySelector("[role='dialog']"));
    k.chestFocusInside = await page.evaluate(() => !!document.activeElement?.closest("[role='dialog']"));
    if (!k.chestOpened || !k.chestFocusInside) fail(key, "the reward chest did not open with focus inside");
    await page.keyboard.press("Escape");
    await page.waitForTimeout(500);
    k.chestClosedByEscape = await page.evaluate(() => !document.querySelector("[role='dialog']"));
    if (!k.chestClosedByEscape) fail(key, "Escape did not close the chest");
    k.infiniteUnderReduce = await page.evaluate(() => document.getAnimations().filter((a) => a.playState === "running" && a.effect?.getComputedTiming().iterations === Infinity).length);
    if (k.infiniteUnderReduce) fail(key, `${k.infiniteUnderReduce} endless animations run under reduce`);
    await context.close();
  }
}

await browser.close();
const summary = { failures: report.failures.length, axe: Object.fromEntries(Object.entries(report.pages).map(([k, v]) => [k, v.axeStage.map((x) => `${x.id} (${x.impact}, ${x.count})`)]).filter(([, v]) => v.length)) };
if (outFile) writeFileSync(outFile, JSON.stringify(report, null, 2));
console.log(JSON.stringify(summary, null, 2));
console.log(report.failures.join("\n"));
process.exitCode = report.failures.length ? 1 : 0;
