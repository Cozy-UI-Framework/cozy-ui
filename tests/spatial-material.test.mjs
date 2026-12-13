// Unit tests for Goozz Spatial materials: plastic skins, Liquid Glass recipes, colour math, and their parity
// with src/styles (the 2D kit) and with WCAG AA over every palette.
// Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  adjustColor,
  brightnessInLinearLight,
  colorWithAlpha,
  computeSpatialGlassSwatch,
  mixHexColors,
  resolveSpatialFeedback,
  resolveSpatialMaterial,
  resolveSpatialSkin,
  resolveSpatialSurface,
  spatialAccent,
  spatialInk,
  SPATIAL_FALLBACK_COLORS,
} from "../src/spatial/material.ts";
import { SPATIAL_TOKEN_DEFAULTS as t } from "../src/spatial/tokens.ts";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const tokens = JSON.parse(read("../src/tokens/tokens.json"));
const camel = (name) => name.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase());
/** A palette from tokens.json as GoozzSpatialColors, in Liquid Glass. */
const palette = (name, extra = {}) => ({
  ...Object.fromEntries(Object.entries(tokens.palettes[name].colors).map(([k, v]) => [camel(k), v])),
  material: "glass",
  scheme: tokens.palettes[name].scheme,
  reducedTransparency: false,
  isGlass: true,
  ...extra,
});
const light = palette("village");
const alphaOf = (rgba) => Number(rgba.match(/([\d.]+)\)$/)[1]);

test("resolveSpatialMaterial honors override > context > DOM and reducedTransparency fallback", () => {
  assert.deepEqual(resolveSpatialMaterial({}), {
    requested: "plastic",
    effective: "plastic",
    isGlass: false,
    isPaper: false,
  });

  assert.deepEqual(resolveSpatialMaterial({ domMaterial: "glass" }), {
    requested: "glass",
    effective: "glass",
    isGlass: true,
    isPaper: false,
  });

  assert.deepEqual(
    resolveSpatialMaterial({ domMaterial: "glass", contextMaterial: "plastic" }),
    { requested: "plastic", effective: "plastic", isGlass: false, isPaper: false },
  );

  assert.deepEqual(
    resolveSpatialMaterial({ domMaterial: "plastic", contextMaterial: "plastic", override: "glass" }),
    { requested: "glass", effective: "glass", isGlass: true, isPaper: false },
  );

  // Accessibility: prefers-reduced-transparency or prefers-contrast: more forces solid opaque fallback.
  assert.deepEqual(
    resolveSpatialMaterial({ override: "glass", reducedTransparency: true }),
    { requested: "glass", effective: "plastic", isGlass: false, isPaper: false },
  );
});

test("mixHexColors and colorWithAlpha produce exact sRGB blends", () => {
  assert.equal(mixHexColors("#ffffff", "#000000", 0.5), "#808080");
  assert.equal(mixHexColors("#b04a2c", "#3b2618", 1), "#b04a2c");
  assert.equal(mixHexColors("#b04a2c", "#3b2618", 0), "#3b2618");
  assert.equal(colorWithAlpha("#FBF4E2", 0.74), "rgba(251, 244, 226, 0.74)");
  assert.equal(mixHexColors("rgb(59 38 24 / 0.55)", "#000000", 0.5), "#1e130c", "rgb() roles mix like hex");
  assert.equal(mixHexColors("currentColor", "#000000", 0.5), "currentColor", "an unknown colour is passed through");
});

test("adjustColor applies brightness() and saturate() like the CSS filter", () => {
  assert.equal(adjustColor("#808080", 1.5), "#c0c0c0");
  assert.equal(adjustColor("#808080", 0.5), "#404040");
  assert.equal(adjustColor("#ff0000", 1, 0), "#363636", "saturate(0) is the Rec. 601 luma");
  assert.equal(adjustColor("#ff0000", 2), "#ff0000", "clamped at 255");
  // 176,74,44: luma 93.6 -> (93.6 + 82.4 * 1.08) * 1.06 = 193.5 -> 194, and so on for g and b
  assert.equal(adjustColor("#b04a2c", 1.06, 1.08), "#c24d2a");
  assert.equal(adjustColor("#b04a2c"), "#b04a2c");
  assert.equal(adjustColor("rgb(59 38 24 / 0.55)", 2), "rgba(118, 76, 48, 0.55)", "a translucent role keeps its alpha");
  assert.equal(adjustColor("rgba(10, 20, 30, 0.4)", 0.5), "rgba(5, 10, 15, 0.4)");
  assert.equal(adjustColor("currentColor", 2), "currentColor", "an unknown colour is passed through");
});

test("brightnessInLinearLight: what a material multiplies its colour by to read as the 2D brightness(), which scales sRGB", () => {
  assert.equal(brightnessInLinearLight(1), 1);
  const toLinear = (s) => {
    const c = s / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  const toSrgb = (l) => 255 * Math.min(1, Math.max(0, l <= 0.0031308 ? l * 12.92 : 1.055 * l ** (1 / 2.4) - 0.055));
  // The farthest a channel ends from what CSS's brightness(b) makes of it, over every sRGB value.
  const worst = (factor, b) => {
    let far = 0;
    for (let s = 0; s <= 255; s++) far = Math.max(far, Math.abs(toSrgb(toLinear(s) * factor) - Math.min(255, b * s)));
    return far;
  };
  for (const b of [t.feedback.pressBrightness, t.feedback.hoverBrightness]) {
    assert.ok(worst(brightnessInLinearLight(b), b) < 1, `brightness(${b}) reads within a level over every sRGB value`);
  }
  assert.ok(worst(brightnessInLinearLight(1.12), 1.12) < 1.5, "the glass press's 1.12 is a level and a half off at its worst, near black");
  // The same b straight on a material's colour is too small a change: 7 levels on a 255 for 0.95.
  assert.ok(worst(t.feedback.pressBrightness, t.feedback.pressBrightness) > 6);
  // And it is what the surface multiplies by, on the frame loop, on all three of its materials.
  const surface = read("../src/spatial/surface.tsx");
  assert.match(
    surface,
    /const b = brightnessInLinearLight\(brightness\.current\);\s*\n\s*faceMaterial\.current\?\.color\.setScalar\(b\);\s*\n\s*wallMaterial\.color\.copy\(wallColor\)\.multiplyScalar\(b\);\s*\n\s*glassMaterial\.color\.copy\(bodyColor\)\.multiplyScalar\(b\);/,
  );
});

test("a raised block's wall stands on its outline band, and a surface's hit volume ends a border past its face", () => {
  const surface = read("../src/spatial/surface.tsx");
  // The bug this holds: the wall's back face and the band's back face lay on one plane, in two colours — the
  // wall's and --gz-outline — and seen from behind the board they fought over depth, in a dark and tan checker.
  // The band covers the whole footprint under the wall (.gz-button: 0 3px var(--gz-outline)), so the wall stands
  // on it, and only the band's back is seen from behind.
  assert.ok(surface.includes("position={[0, 0, wallBack(frontM)]} scale={[1, 1, wallDepth(frontM)]}"), "the wall begins where the band ends");
  assert.ok(surface.includes("wallRef.current.scale.set(1, 1, wallDepth(front));") && surface.includes("wallRef.current.position.z = wallBack(front);"), "and goes on doing so as the block lifts and sinks");
  // …unless the face leaves it no room: a block with no depth — a legend pill at rest — has its face on the ground,
  // and the wall standing on the band stood in front of that face and covered it, a dark slab where the pill's words were.
  const rule = (name) => surface.match(new RegExp(`const ${name} = \\(front(?:: number)?\\) => (.+);`))?.[1].replace(/: number/g, "");
  const depthRule = rule("wallDepth");
  const backRule = rule("wallBack");
  assert.ok(depthRule && backRule, "the wall's depth and the place of its back are each one rule");
  const MIN_WALL = 1e-4;
  const capM = 0.0075;
  const footM = 0.0075;
  const wallDepth = new Function("MIN_WALL", "capM", "footM", `return (front) => ${depthRule};`)(MIN_WALL, capM, footM);
  const wallBack = new Function("MIN_WALL", "capM", "footM", "wallDepth", `return (front) => ${backRule};`)(MIN_WALL, capM, footM, wallDepth);
  assert.ok(wallBack(0) + wallDepth(0) <= 0, `a block with no depth keeps its wall behind its face (its front end: ${wallBack(0) + wallDepth(0)})`);
  assert.equal(wallBack(0.03), footM, "a lifted block's wall stands on the band");
  assert.ok(Math.abs(wallBack(0.03) + wallDepth(0.03) - (0.03 - capM)) < 1e-12, "and ends under its cap");
  // The band itself stood over that face too: it covers the whole footprint and is --gz-depth-press thick, and a
  // block with no depth has its face a hair in front of the ground. It is never thicker than the block is deep.
  const bandRule = rule("bandDepth");
  assert.ok(bandRule, "the band's depth is one rule");
  const bandDepth = new Function("MIN_WALL", "footM", `return (front) => ${bandRule};`)(MIN_WALL, footM);
  const gap = Number(surface.match(/export const SPATIAL_PLANE_GAP = ([\d.]+);/)[1]);
  assert.ok(bandDepth(0) * footM < gap, `a block with no depth keeps its band behind its face (its front: ${bandDepth(0) * footM} m, the face: ${gap} m)`);
  assert.equal(bandDepth(footM), 1, "a block a pixel deep has its band whole");
  assert.equal(bandDepth(0.03), 1, "and so has a lifted one");
  assert.ok(surface.includes("footRef.current.scale.set(1, 1, bandDepth(front));") && surface.includes("scale={[1, 1, bandDepth(frontM)]}"), "and it goes on doing so as the block lifts and sinks");
  // The other bugs this holds: every surface's hit volume stood --gz-space-6 off the ground, far in front of its
  // face. A row of a table lies on one face with the scrollbar beside it, and seen a little from the side the
  // row's deep volume stood in front of the scrollbar's and took the presses meant for its thumb: the thumb could
  // not be dragged at all. And the board of a menu or a toast, which has handlers of its own, stood over the flat
  // rows and faces it holds, which no pointer could reach. A volume ends a border's width past the face now:
  // whatever lies on a face begins at the face, and is never behind the volume of what it lies on.
  assert.ok(surface.includes("const hitM = frontM + thickM;"), "the hit volume runs from the ground to --gz-border-thick past the face");
  assert.ok(!surface.includes("px(raised ? tokens.space"), "and no longer --gz-space-6 in front of it");
  assert.equal(t.border.thick, 3);
});

test("resolveSpatialFeedback: plastic sinks and squashes, glass swells and has no wall", () => {
  const base = { saturate: 1, scaleX: 1, scaleY: 1 };
  assert.deepEqual(resolveSpatialFeedback("plastic", "rest"), { ...base, brightness: 1, lift: 7 });
  assert.deepEqual(resolveSpatialFeedback("plastic", "hover"), { scaleX: 1, scaleY: 1, brightness: 1.06, saturate: 1.08, lift: 9 });
  assert.deepEqual(resolveSpatialFeedback("plastic", "pressed"), { brightness: 0.95, saturate: 1, scaleX: 1.02, scaleY: 0.97, lift: 1 });
  assert.deepEqual(resolveSpatialFeedback("plastic", "pending"), { ...base, brightness: 1, saturate: 0.92, lift: 5 });
  assert.deepEqual(resolveSpatialFeedback("plastic", "disabled"), { ...base, brightness: 1, lift: 5 });

  const rest = { brightness: 1, saturate: 1, scaleX: 1, scaleY: 1, lift: null };
  assert.deepEqual(resolveSpatialFeedback("glass", "rest"), rest);
  assert.deepEqual(resolveSpatialFeedback("glass", "hover"), { ...rest, brightness: 1.06, saturate: 1.1 });
  assert.deepEqual(resolveSpatialFeedback("glass", "pressed"), { brightness: 1.12, saturate: 1.2, scaleX: 1.06, scaleY: 1.06, lift: null });
  assert.deepEqual(resolveSpatialFeedback("glass", "pending"), { ...rest, saturate: 0.92 });

  // the numbers are the tokens', not constants: a theme that changes them changes the feedback
  const themed = { ...t, depth: { ...t.depth, lift: 10, liftHover: 14 }, glass: { ...t.glass, pressScale: 1.2 } };
  assert.equal(resolveSpatialFeedback("plastic", "hover", themed).lift, 14);
  assert.equal(resolveSpatialFeedback("glass", "pressed", themed).scaleX, 1.2);
});

test("resolveSpatialSkin follows the .gz-button anatomy for every state", () => {
  const colors = { ...SPATIAL_FALLBACK_COLORS };
  const rest = resolveSpatialSkin(colors, "primary", "rest");
  assert.deepEqual(rest, {
    face: colors.primary,
    wall: colors.primaryWall,
    fg: colors.primaryText,
    border: colors.outline,
    dashed: false,
    glint: true,
    glow: colors.primary,
    textShadow: colors.primaryWall,
    feedback: resolveSpatialFeedback("plastic", "rest"),
  });
  assert.equal(resolveSpatialSkin(colors, "success", "rest").glow, colors.successBright);
  assert.equal(resolveSpatialSkin(colors, "reward", "rest").glow, colors.reward);
  assert.equal(resolveSpatialSkin(colors, "danger", "rest").glow, colors.danger);
  const plain = resolveSpatialSkin(colors, "surface", "rest");
  assert.deepEqual([plain.face, plain.wall, plain.fg, plain.glow, plain.textShadow], [colors.surface, colors.surfaceWall, colors.text, null, null]);
  assert.deepEqual([resolveSpatialSkin(colors, "secondary", "rest").glow, resolveSpatialSkin(colors, "reward", "rest").textShadow], [null, null]);

  assert.equal(resolveSpatialSkin(colors, "primary", "hover").feedback.lift, 9);
  assert.equal(resolveSpatialSkin(colors, "primary", "pressed").feedback.lift, 1);
  assert.equal(resolveSpatialSkin(colors, "primary", "pending").feedback.lift, 5);

  const disabled = resolveSpatialSkin(colors, "primary", "disabled");
  assert.deepEqual(disabled, {
    face: colors.surfaceSunken,
    wall: mixHexColors(colors.outline, colors.surfaceSunken, 0.3),
    fg: colors.textMuted,
    border: mixHexColors(colors.outline, colors.surfaceSunken, 0.5),
    dashed: true,
    glint: false,
    glow: null,
    textShadow: null,
    feedback: resolveSpatialFeedback("plastic", "disabled"),
  });
});

test("computeSpatialGlassSwatch follows glass.css: board, deepened prominent, soft reward and secondary", () => {
  const primary = computeSpatialGlassSwatch(light, "primary");
  assert.equal(primary.tintHex, mixHexColors(light.primary, light.text, 0.7), "deepened toward --gz-text so the label stays AA");
  assert.equal(primary.fillRgba, colorWithAlpha(primary.tintHex, 0.82));
  assert.equal(primary.fg, light.primaryText);

  assert.equal(computeSpatialGlassSwatch(light, "success").fg, light.successText);
  assert.equal(computeSpatialGlassSwatch(light, "destructive").fg, light.dangerText);
  assert.equal(computeSpatialGlassSwatch(light, "destructive").tintHex, mixHexColors(light.danger, light.text, 0.7));

  const reward = computeSpatialGlassSwatch(light, "reward");
  assert.equal(reward.tintHex, light.reward, "soft glass is not deepened");
  assert.equal(alphaOf(reward.fillRgba), 0.62);
  assert.equal(computeSpatialGlassSwatch(light, "secondary").fg, light.secondaryText);

  const board = computeSpatialGlassSwatch(light, "surface");
  assert.equal(board.tintHex, light.surface);
  assert.equal(alphaOf(board.fillRgba), 0.72);
  assert.equal(board.fg, light.text);

  const lantern = palette("lantern");
  assert.equal(computeSpatialGlassSwatch(lantern, "primary").tintHex, mixHexColors(lantern.primary, lantern.text, 0.7), "dark palettes deepen too, exactly as the stylesheet does");
  assert.equal(computeSpatialGlassSwatch(lantern, "surface").tintHex, lantern.surface, "boards are not dimmed by hand");

  const solid = computeSpatialGlassSwatch({ ...light, reducedTransparency: true }, "surface");
  assert.equal(solid.meshOpacity, 1);
  assert.equal(alphaOf(solid.fillRgba), 1);

  const themed = computeSpatialGlassSwatch(light, "primary", { ...t, glass: { ...t.glass, tint: 0.5, deepen: 0.9 } });
  assert.equal(themed.fillRgba, colorWithAlpha(mixHexColors(light.primary, light.text, 0.9), 0.5));
});

test("resolveSpatialSurface picks glass for glass and never for a disabled control", () => {
  const glass = resolveSpatialSurface(light, "primary", "hover");
  assert.equal(glass.material, "glass");
  assert.equal(glass.face, computeSpatialGlassSwatch(light, "primary").tintHex);
  assert.equal(glass.fillRgba, computeSpatialGlassSwatch(light, "primary").fillRgba);
  assert.equal(glass.feedback.brightness, 1.06);
  assert.deepEqual([glass.wall, glass.border, glass.glint], [null, null, false]);

  const disabled = resolveSpatialSurface(light, "primary", "disabled");
  assert.equal(disabled.material, "plastic", "the 2D glass rules exclude :disabled");
  assert.deepEqual([disabled.face, disabled.fg, disabled.dashed, disabled.wall], [light.surfaceSunken, light.textMuted, true, mixHexColors(light.outline, light.surfaceSunken, 0.3)]);
  assert.deepEqual([disabled.fillRgba, disabled.meshOpacity], [null, null]);

  const plastic = resolveSpatialSurface({ ...light, isGlass: false }, "reward", "pressed");
  assert.equal(plastic.material, "plastic");
  assert.equal(plastic.face, light.reward);
  assert.equal(plastic.wall, light.rewardWall);
  assert.equal(plastic.glint, true);
  assert.deepEqual([plastic.feedback.scaleX, plastic.feedback.scaleY, plastic.feedback.lift], [1.02, 0.97, 1]);
});

test("spatialAccent and spatialInk read the palette roles", () => {
  const c = light;
  assert.deepEqual(
    ["surface", "primary", "reward", "success", "danger", "info"].map((a) => spatialAccent(c, a)),
    [c.ring, c.primary, c.reward, c.successBright, c.danger, c.info],
  );
  assert.equal(spatialInk(c, "surface"), c.text);
  assert.equal(spatialInk(c, "danger"), mixHexColors(c.danger, c.text, 0.78), "danger is the kit's --gz-danger-ink");
  assert.ok(
    read("../src/styles/components.css").includes("--gz-danger-ink: color-mix(in srgb, var(--gz-danger) 78%, var(--gz-text))"),
    "components.css changed --gz-danger-ink",
  );
});

test("src/styles takes the same numbers from tokens.json that Goozz Spatial reads", () => {
  const glass = read("../src/styles/glass.css");
  for (const key of Object.keys(tokens.base.glass)) {
    assert.ok(glass.includes(`var(--gz-glass-${key})`), `glass.css no longer reads --gz-glass-${key}`);
  }
  for (const literal of [
    "var(--face) 62%", "var(--face) 70%", "var(--gz-success) 70%", "surface-sunken) 45%", "radius-lg) + 6px",
    "255 255 255 / 0.32)", " 0) 55%", "--gz-glass-tint: 82%", "--gz-glass-board: 72%", "scale: 1.06;", "brightness(1.12)",
    "255 255 255 / 0.2)", "12 10 20 / 0.28)",
  ]) {
    assert.ok(!glass.includes(literal), `glass.css still hard-codes "${literal}"`);
  }
  const components = read("../src/styles/components.css");
  for (const rule of [
    "brightness(var(--gz-feedback-hover-brightness)) saturate(var(--gz-feedback-hover-saturate))",
    "scale: var(--gz-feedback-press-squash-x) var(--gz-feedback-press-squash-y)",
    "brightness(var(--gz-feedback-press-brightness))",
    "saturate(var(--gz-feedback-pending-saturate))",
    "calc(var(--gz-depth-lift) - var(--gz-feedback-pending-drop))",
    "translate: 0 var(--gz-feedback-pending-drop)",
  ]) {
    assert.ok(components.includes(rule), `.gz-button no longer reads: ${rule}`);
  }
});

// Independent WCAG math, so the material module is checked against the spec and not against itself.
const lum = (hex) => {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const ratio = (a, b) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};
const mix = (a, b, w) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * w + parseInt(b.slice(i, i + 2), 16) * (1 - w)).toString(16).padStart(2, "0")).join("");

test("Liquid Glass labels stay AA over every backdrop scripts/check-contrast.mjs checks, in every palette", () => {
  for (const [name, p] of Object.entries(tokens.palettes)) {
    const colors = palette(name);
    const c = p.colors;
    const backs = { page: c.page, reward: mix(c.reward, c.page, 0.4), primary: mix(c.primary, c.page, 0.4), success: mix(c.success, c.page, 0.4), info: mix(c.info, c.page, 0.36) };
    const check = (label, fg, over) => {
      for (const [backdrop, b] of Object.entries(backs)) {
        const r = ratio(fg, over(b));
        assert.ok(r >= 4.5, `${name}: ${label} over ${backdrop} is ${r.toFixed(2)}:1`);
      }
    };
    for (const variant of ["primary", "success", "destructive", "reward", "secondary"]) {
      const swatch = computeSpatialGlassSwatch(colors, variant);
      check(`${variant} glass label`, swatch.fg, (b) => mix(swatch.tintHex, b, alphaOf(swatch.fillRgba)));
    }
    const board = computeSpatialGlassSwatch(colors, "surface");
    check("glass board text", board.fg, (b) => mix(board.tintHex, b, alphaOf(board.fillRgba)));
    check("glass board muted text", c["text-muted"], (b) => mix(board.tintHex, b, alphaOf(board.fillRgba)));
  }
});

test("status ink is AA on every surface a panel is made of, in every palette, and as colourful as AA allows", () => {
  const full = { primary: "primary", reward: "reward", success: "success", danger: "danger", info: "info" };
  for (const [name, p] of Object.entries(tokens.palettes)) {
    const colors = palette(name);
    for (const [accent, role] of Object.entries(full)) {
      const ink = spatialInk(colors, accent);
      for (const bg of ["surface", "surface-top", "surface-sunken"]) {
        assert.ok(ratio(ink, p.colors[bg]) >= 4.5, `${name}: ${accent} ink on ${bg} is ${ratio(ink, p.colors[bg]).toFixed(2)}:1`);
      }
      // walk back up to the share spatialInk chose; one step more colour must fail somewhere
      let share = 0;
      for (let s = 1; s >= 0; s = Number((s - 0.02).toFixed(2))) {
        if (mixHexColors(colors[role], colors.text, s) === ink) {
          share = s;
          break;
        }
      }
      const louder = mixHexColors(colors[role], colors.text, accent === "danger" ? share : Number((share + 0.02).toFixed(2)));
      const surfaces = ["surface", "surface-top", "surface-sunken"];
      if (accent !== "danger" && share < 1) {
        assert.ok(surfaces.some((bg) => ratio(louder, p.colors[bg]) < 4.5), `${name}: ${accent} could have kept more colour`);
      }
    }
  }
});

test("a sunken strip is --gz-surface-sunken in plastic and a glass track over it in Liquid Glass", () => {
  const plastic = resolveSpatialSurface({ ...light, isGlass: false }, "sunken", "rest");
  assert.deepEqual([plastic.face, plastic.wall, plastic.fg, plastic.glint], [light.surfaceSunken, light.surfaceWall, light.text, false]);

  const track = resolveSpatialSurface(light, "sunken", "rest");
  assert.equal(track.material, "glass");
  assert.equal(track.face, light.surfaceSunken, "a track is not deepened toward --gz-text");
  assert.equal(track.fg, light.text);
  assert.deepEqual([track.fillRgba, track.fillAlpha], [colorWithAlpha(light.surfaceSunken, t.glass.track), t.glass.track]);
  assert.equal(computeSpatialGlassSwatch(light, "track", t).tintHex, light.surfaceSunken);
});

test("the numbers the surfaces and the dial restate are still the 2D kit's", () => {
  const css = read("../src/styles/components.css");
  for (const text of [
    // the well of a sunken field (.gz-input)
    "background: linear-gradient(180deg, var(--gz-surface-sunken) 0, var(--gz-surface) 14px);",
    // the face of a card
    "background: linear-gradient(180deg, var(--gz-surface-top) 0%, var(--gz-surface) 38%, var(--gz-surface-bottom) 100%);",
    // the glint of a raised block (.gz-button::before)
    "top: 4px;\n    left: 10px;\n    width: min(38%, 38px);\n    height: 4px;",
    // the dial (.gz-gauge): a 14-wide track, zones at 0.42, an 8-wide value arc, 2-wide ticks
    ".gz-gauge__track { fill: none; stroke: var(--gz-surface-sunken); stroke-width: 14; stroke-linecap: round; }",
    ".gz-gauge__zone { fill: none; stroke-width: 14; stroke-linecap: butt; opacity: 0.42; }",
    ".gz-gauge__value-arc { fill: none; stroke: var(--gauge-tone); stroke-width: 8; stroke-linecap: round; }",
    ".gz-gauge__tick { stroke: var(--gz-outline); stroke-width: 2; stroke-linecap: round; }",
    ".gz-gauge__hub { fill: var(--gz-surface-top); stroke: var(--gz-outline); stroke-width: 2.5; }",
    ".gz-gauge__label { font-size: var(--gz-font-size-sm); color: var(--gz-text-muted); }",
  ]) {
    assert.ok(css.includes(text), `components.css no longer contains: ${text}`);
  }

  const gauge = read("../src/components/ui/gauge.tsx");
  for (const text of [
    'const startDeg = variant === "semi" ? -90 : -135;',
    'const sweepDeg = variant === "semi" ? 180 : 270;',
    "const r = 72;",
    "const p1 = polar(cx, cy, r - 11, deg);",
    "const p2 = polar(cx, cy, r - 3, deg);",
    "const pt = polar(cx, cy, r - 22, deg);",
    '<polygon points={`${cx - 4},${cy + 8} ${cx + 4},${cy + 8} ${cx},${cy - r + 10}`} className="gz-gauge__needle-blade" />',
    '<circle cx={cx} cy={cy} r="9" className="gz-gauge__hub" />',
    '<circle cx={cx} cy={cy} r="3.5" className="gz-gauge__hub-dot" />',
    "ticks = 5,",
    "{label != null && <div className=\"gz-gauge__label\">{label}</div>}",
  ]) {
    assert.ok(gauge.includes(text), `gauge.tsx no longer contains: ${text}`);
  }
});

test("paint and ink discard what cannot be seen, so that it writes no depth", () => {
  // The bug this holds: three.js draws the transparent pass by each mesh's origin, not by the depth of what
  // overlaps, so with a camera that is not straight on a face is drawn after one it stands in front of. Where
  // that one was transparent and wrote depth anyway — the corners round a level chip's painted pill, a progress
  // fill a window had clipped — the face behind was left out: a dark square round the chip, a band cut from the
  // portrait under the bar.
  const materials = read("../src/spatial/materials.tsx");
  assert.ok(materials.includes("hiddenAlpha: 1 / 255,"), "one step of 8-bit alpha: less than it cannot change an 8-bit framebuffer");
  assert.ok(materials.includes("alphaTest={SPATIAL_MATERIAL.hiddenAlpha}"), "every unlit material discards below it");
  // A window clips through an alpha map on the material itself, which multiplies into the same alpha before the
  // test: what it clips is discarded with the rest, and writes no depth.
  const window = read("../src/spatial/window.tsx");
  assert.ok(window.includes("material.alphaMap = clone;") && window.includes("material.transparent = true;"), "a window clips by the material's alpha");
});

test("paper resolves like plastic for drawing", () => {
  // Spatial draws plastic under paper: the same skin and no glass layers, so every component is re-skinned by one wrapper.
  const paper = resolveSpatialMaterial({ domMaterial: "paper" });
  const plastic = resolveSpatialMaterial({ domMaterial: "plastic" });
  assert.equal(paper.effective, plastic.effective);
  assert.equal(paper.isGlass, plastic.isGlass);
  assert.equal(paper.isPaper, true);
  assert.equal(plastic.isPaper, false);
});
