// Part 1 of the gallery generator: screenshots the REAL components from the built docs site (dist/, data-material="paper").
// Called by run.mjs; exports capture(browser, base, shotsDir).
import { join } from "node:path";
import { mkdirSync } from "node:fs";

const PAPER = () => { document.addEventListener("DOMContentLoaded", () => { document.documentElement.dataset.material = "paper"; }); };

/** Clone the given nodes into a transparent, fixed overlay (the page behind is hidden but keeps its CSS, SVG filters and
 *  fonts), each group inside its own data-material wrapper, then screenshot the overlay with a transparent background. */
async function shootOverlay(page, file, { width, height, build }) {
  await page.evaluate(build, { width, height });
  await page.waitForTimeout(600);
  await page.screenshot({ path: file, clip: { x: 0, y: 0, width, height }, omitBackground: true });
  await page.evaluate(() => { document.getElementById("ph-ov")?.remove(); document.getElementById("ph-ov-style")?.remove(); });
}

const OVERLAY_SETUP = `
  const st = document.createElement("style"); st.id = "ph-ov-style";
  st.textContent = "html,body{background:transparent!important} body>*:not(#ph-ov){visibility:hidden!important} #ph-ov,#ph-ov *{visibility:visible}";
  document.head.appendChild(st);
  const ov = document.createElement("div"); ov.id = "ph-ov";
  ov.style.cssText = "position:fixed;left:0;top:0;z-index:99999;background:transparent;";
  document.body.appendChild(ov);
`;

export async function capture(browser, base, out, log = console.log) {
  mkdirSync(out, { recursive: true });
  const ctx = await browser.newContext({ viewport: { width: 1800, height: 1100 }, deviceScaleFactor: 2 });
  await ctx.addInitScript(PAPER);
  const xrCtx = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2 });
  await xrCtx.addInitScript(PAPER);
  const open = async (path, query = "", c = ctx) => {
    const page = await c.newPage();
    page.on("pageerror", (e) => log("  pageerror:", path, e.message));
    await page.goto(`${base}/goozz-ui${path}${query}`, { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(1200);
    return page;
  };

  // 2D blocks: the stage of the Preview (the sticky docs header hidden so it does not cover the block).
  for (const [name, path] of [["char", "/blocks/character-screen/"], ["shop", "/blocks/village-shop/"]]) {
    const page = await open(path);
    await page.addStyleTag({ content: "header{display:none!important}" });
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(400);
    await page.locator(".doc-stage").first().screenshot({ path: join(out, `${name}.png`) });
    log("  shot", name);
    if (name === "shop") {
      // the two wallet chips (coins, gems) for the floating pills of the VR slide; compose rounds their corners
      const chips = page.locator('[data-slot="currency-bar-chip"]');
      await chips.nth(0).screenshot({ path: join(out, "chip-coin.png") });
      await chips.nth(1).screenshot({ path: join(out, "chip-gem.png") });
      log("  shot chips");
    }
    await page.close();
  }

  // 3D: the Spatial Game Map stage, desktop 3D (the Lantern festival place panel is open by default).
  {
    const page = await open("/docs/components/spatial-game-map/");
    const stage = page.locator('[data-slot="spatial-stage"]').first();
    await stage.locator("canvas").first().waitFor({ timeout: 60000 });
    await page.waitForTimeout(6000);
    await stage.screenshot({ path: join(out, "map3d.png"), timeout: 60000 });
    log("  shot map3d");
    await page.close();
  }

  // VR / AR: the emulated Quest 3 session (@goozz-ui/xr-emulator, flag ?xr=emulate), like scripts/xr-check.mjs.
  for (const [name, path, label] of [["vr", "/docs/components/spatial-panel/", "VR"], ["ar", "/docs/components/spatial-perk-picker/", "AR"]]) {
    const page = await open(path, "?xr=emulate", xrCtx);
    const stage = page.locator('[data-slot="spatial-stage"]').first();
    await stage.locator("canvas").first().waitFor({ timeout: 60000 });
    await page.waitForTimeout(3000);
    await page.locator('[aria-label="Spatial input mode"] [role="radio"]', { hasText: new RegExp(`^${label}$`) }).click();
    // selecting the mode enters the emulated session (the "Enter WebXR" button only shows when none is running)
    if (await page.getByRole("button", { name: `Enter WebXR ${label}` }).count()) await page.getByRole("button", { name: `Enter WebXR ${label}` }).first().click();
    await page.getByRole("button", { name: `Exit ${label}`, exact: true }).first().waitFor({ timeout: 60000 });
    await page.waitForTimeout(9000);
    await page.evaluate(() => { const b = document.querySelector('[data-slot="xr-emulated-badge"]'); if (b) { let e = b; while (e.parentElement && !/Exit/.test(e.textContent)) e = e.parentElement; e.style.visibility = "hidden"; } });
    await stage.scrollIntoViewIfNeeded();
    await page.waitForTimeout(1500);
    const bb = await stage.boundingBox();
    // the scene sits in the stage's left ~2/3: crop it to the browser frame's 840:558 ratio
    await page.screenshot({ path: join(out, `${name}.png`), clip: { x: bb.x + 30, y: bb.y + 56, width: 590, height: 392 }, timeout: 60000 });
    log("  shot", name);
    await page.close();
  }

  // Item cards (isolated at 240x336, transparent corners) from the Item Card page.
  {
    const page = await open("/docs/components/item-card/");
    for (const [file, label] of [["carp", "River Carp, Uncommon"], ["pumpkin", "Giant Pumpkin, Rare"], ["lantern", "Paper Lantern, Epic"], ["gem", "Moon Gem, Legendary"], ["sprout", "Corn Sprout, Common"], ["teapot", "Jade Teapot, Rare"]]) {
      await page.evaluate(`(()=>{ ${OVERLAY_SETUP}
        const wanted = ${JSON.stringify(label)};
        const all = [...document.querySelectorAll('[data-slot="item-card"]')].filter(e => e.getAttribute("aria-label") === wanted);
        const el = all.sort((a, b) => b.getBoundingClientRect().width - a.getBoundingClientRect().width)[0];
        const wrap = document.createElement("div"); wrap.dataset.material = "paper";
        wrap.style.cssText = "position:absolute;left:20px;top:20px;width:240px";
        const c = el.cloneNode(true);
        Object.assign(c.style, { margin: "0", transform: "none", width: "240px", height: "336px", position: "relative", inset: "auto" });
        wrap.appendChild(c); ov.appendChild(wrap);
        ov.style.width = "280px"; ov.style.height = "376px";
      })()`);
      await page.waitForTimeout(400);
      await page.screenshot({ path: join(out, `card-${file}.png`), clip: { x: 0, y: 0, width: 280, height: 376 }, omitBackground: true });
      await page.evaluate(() => { document.getElementById("ph-ov")?.remove(); document.getElementById("ph-ov-style")?.remove(); });
      log("  shot card", file);
    }
    await page.close();
  }

  // Sound slide: the real Button, Switch and Knob from the Sound page, cloned into one column per material.
  // Materials slide: the Rice field Card of the Materials page, once per material (same markup, only data-material changes).
  const COLS = [["plastic", "Plastic", "Toys you can press"], ["glass", "Liquid Glass", "Light through glass"], ["paper", "Paper", "Coloured pencil"]];
  const W = 1000, H = 660;
  const colCss = (m, i, colW, top) => `position:absolute;top:${m === "glass" ? 0 : 30}px;height:${m === "glass" ? H : H - 60}px;left:${i * colW + 14}px;width:${colW - 28}px;display:flex;flex-direction:column;align-items:center;gap:${top}px;padding-top:${m === "glass" ? 80 : 50}px;border-radius:34px;font-family:var(--gz-font-family);color:var(--gz-text)`;
  {
    const page = await open("/docs/sound/");
    await shootOverlay(page, join(out, "sound.png"), { width: W, height: H, build: new Function("o", `${OVERLAY_SETUP}
      ov.style.width = o.width + "px"; ov.style.height = o.height + "px";
      const stage = document.querySelector(".doc-stage");
      const btn = [...stage.querySelectorAll("button")].find((b) => /Test async action/.test(b.textContent));
      const sw = stage.querySelector('[aria-label="Sound enabled"]');
      const knob = stage.querySelector('[data-slot="knob"]');
      const H = o.height; const cols = ${JSON.stringify(COLS)}; const colW = o.width / 3; const css = ${colCss.toString()};
      cols.forEach(([m, title, sub], i) => {
        const col = document.createElement("div"); col.dataset.material = m; col.style.cssText = css(m, i, colW, 22);
        if (m === "glass") col.classList.add("gz-glass-backdrop");
        col.innerHTML = '<div style="text-align:center"><div style="font-size:32px;font-weight:600;line-height:1.1">' + title + '</div><div style="font-size:19px;color:var(--gz-text-muted);margin-top:4px">' + sub + '</div></div>'
          + '<svg viewBox="0 0 300 60" width="300" height="60" style="margin-top:14px"></svg><div data-b style="margin:22px 0 14px"></div><div data-r style="display:flex;align-items:flex-start;gap:62px;margin-top:20px"></div>';
        ov.appendChild(col);
        const b = btn.cloneNode(true); b.textContent = "Press me"; b.disabled = false; b.removeAttribute("aria-busy"); b.style.transform = "scale(1.6)";
        col.querySelector("[data-b]").appendChild(b);
        const row = col.querySelector("[data-r]");
        const s = sw.cloneNode(true); s.style.transform = "scale(1.5)"; s.style.marginTop = "14px"; row.appendChild(s);
        const k = knob.cloneNode(true); k.style.transform = "scale(1.25)"; k.style.transformOrigin = "top center"; row.appendChild(k);
        // a decaying-noise waveform strip, drawn (the one decorative, non-component element on these slides)
        let seed = 7 + i * 13; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
        const decay = m === "paper" ? 5 : m === "glass" ? 2.6 : 2.2; const len = m === "paper" ? 0.55 : 1;
        let up = "", dn = "";
        for (let x = 0; x <= 300; x += 2) { const t = x / (300 * len); const a = t > 1 ? 0.3 : Math.exp(-t * decay) * (0.45 + 0.55 * rnd()) * 24 + 0.4; up += (x ? "L" : "M") + x + " " + (30 - a).toFixed(1); dn = "L" + x + " " + (30 + a).toFixed(1) + dn; }
        col.querySelector("svg").innerHTML = '<path d="' + up + dn + 'Z" fill="#c0583a"/>';
      });
    `) });
    log("  shot sound");
    await page.close();
  }
  {
    const page = await open("/docs/materials/");
    await shootOverlay(page, join(out, "materials.png"), { width: W, height: H, build: new Function("o", `${OVERLAY_SETUP}
      ov.style.width = o.width + "px"; ov.style.height = o.height + "px";
      const card = document.querySelector('.doc-stage [data-slot="card"]');
      const H = o.height; const cols = ${JSON.stringify(COLS)}; const colW = o.width / 3; const css = ${colCss.toString()};
      cols.forEach(([m, title, sub], i) => {
        const col = document.createElement("div"); col.dataset.material = m; col.style.cssText = css(m, i, colW, 40);
        if (m === "glass") col.classList.add("gz-glass-backdrop");
        col.innerHTML = '<div style="text-align:center"><div style="font-size:32px;font-weight:600;line-height:1.1">' + title + '</div><div style="font-size:19px;color:var(--gz-text-muted);margin-top:4px">' + sub + '</div></div>';
        const c = card.cloneNode(true); c.style.width = "250px"; c.style.maxWidth = "250px"; c.style.marginTop = "26px"; col.appendChild(c); ov.appendChild(col);
      });
    `) });
    log("  shot materials");
    await page.close();
  }

  // Installation: the prompt block and the npm block of the Installation page.
  {
    const page = await open("/docs/installation/");
    await page.addStyleTag({ content: "html,body,main,.doc-article,.doc-shell,#root{background:transparent!important}" });
    const info = await page.evaluate(() => {
      const h1 = document.querySelector("h1.doc-h1");
      const codes = [...document.querySelectorAll(".doc-code")];
      const prompt = codes[0];
      const npm = codes.find((c) => /npm install @goozz-ui\/ui\s*$/.test(c.textContent.replace("Copy", "").trim()));
      const top = h1.getBoundingClientRect().top + window.scrollY - 12;
      const left = h1.getBoundingClientRect().left - 12;
      return { top, left, pb: prompt.getBoundingClientRect().bottom + window.scrollY, npmTop: npm.getBoundingClientRect().top + window.scrollY, npmBottom: npm.getBoundingClientRect().bottom + window.scrollY, width: prompt.getBoundingClientRect().width + 24 };
    });
    await page.screenshot({ path: join(out, "install-prompt.png"), omitBackground: true, fullPage: true, clip: { x: info.left, y: info.top, width: info.width, height: info.pb - info.top + 12 } });
    await page.screenshot({ path: join(out, "install-npm.png"), omitBackground: true, fullPage: true, clip: { x: info.left, y: info.npmTop - 6, width: info.width, height: info.npmBottom - info.npmTop + 12 } });
    log("  shot install");
    await page.close();
  }
  await ctx.close();
  await xrCtx.close();
}
