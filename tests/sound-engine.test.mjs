// Pure unit tests for the procedural Web Audio sound engine (no browser AudioContext needed).
// Run: pnpm test
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  GOOZZ_SOUND_PRESET,
  GOOZZ_THEME_PACK,
  createSoundEngine,
  getSoundPreset,
  registerSoundPreset,
  renderGoozzSound,
  GOOZZ_SOUND_MATERIALS,
  soundMaterialFor,
} from "../src/lib/sound-engine.ts";

function fakeAudioContext() {
  return {
    state: "running",
    currentTime: 0,
    sampleRate: 44100,
    destination: {},
    resume: () => Promise.resolve(),
    createDynamicsCompressor: () => ({ threshold:{}, ratio:{}, attack:{}, release:{}, connect(){} }),
    createOscillator: () => ({
      type: "triangle",
      frequency: { setValueAtTime() {}, exponentialRampToValueAtTime() {} },
      connect() {},
      start() {},
      stop() {},
    }),
    createGain: () => ({
      gain: { value: 1, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {} },
      connect() {},
    }),
    createBuffer: (_ch, len) => ({ getChannelData: () => new Float32Array(len) }),
    createBufferSource: () => ({ buffer: null, connect() {}, start() {} }),
    createBiquadFilter: () => ({ type: "bandpass", frequency: { value: 0 }, Q: { value: 1 }, connect() {} }),
  };
}

test("sound engine respects mute, volume clamping and SSR no-op", () => {
  const played = [];
  const engine = createSoundEngine({
    volume: 1.5,
    createContext: () => fakeAudioContext(),
    onCuePlayed: (cue, vol) => played.push({ cue, vol }),
  });

  assert.equal(engine.getVolume(), 1);
  assert.equal(engine.play("press"), true);
  assert.equal(engine.play("success"), true);
  assert.deepEqual(played, [{ cue: "press", vol: 1 }, { cue: "success", vol: 1 }]);

  engine.setMuted(true);
  assert.equal(engine.play("press"), false);
  engine.setMuted(false);
  engine.setVolume(0);
  assert.equal(engine.play("press"), false);
  engine.setVolume(0.4);
  assert.equal(engine.play("tick"), true);
  assert.equal(played.at(-1).vol, 0.4);

  // SSR / missing AudioContext silently returns false without throwing
  const ssrEngine = createSoundEngine({ createContext: () => null });
  assert.equal(ssrEngine.play("press"), false);
});

test("sound engine supports per-cue overrides and custom presets", () => {
  let overrideHits = 0;
  let presetHits = 0;
  registerSoundPreset("test-pack", {
    press: () => { presetHits++; },
  });
  assert.equal(getSoundPreset("test-pack").success, GOOZZ_SOUND_PRESET.success);
  assert.equal(GOOZZ_THEME_PACK.soundPreset, "goozz");

  const engine = createSoundEngine({
    preset: "test-pack",
    createContext: () => fakeAudioContext(),
  });
  engine.play("press");
  assert.equal(presetHits, 1);

  engine.setOverrides({ press: () => { overrideHits++; } });
  engine.play("press");
  assert.equal(overrideHits, 1);
  assert.equal(presetHits, 1);
});

const ALL_CUES = ["press", "release", "hover", "panelOpen", "panelClose", "drag", "drop", "tick", "success", "error"];

test("every material renders every cue as clean, finite audio with a fade-out", () => {
  for (const material of GOOZZ_SOUND_MATERIALS) {
    for (const cue of ALL_CUES) {
      const data = renderGoozzSound(material, cue, 48000, 1);
      assert.ok(data.length > 48000 * 0.04 && data.length < 48000 * 1.5, `${material}/${cue} length`);
      let peak = 0;
      for (const v of data) { assert.ok(Number.isFinite(v), `${material}/${cue} finite`); peak = Math.max(peak, Math.abs(v)); }
      assert.ok(peak > 0.05 && peak <= 0.91, `${material}/${cue} peak ${peak}`);
      assert.ok(Math.abs(data.at(-1)) < 1e-3, `${material}/${cue} ends silent`);
    }
  }
});

test("renders are deterministic per take, and takes differ", () => {
  const a = renderGoozzSound("paper", "tick", 44100, 1), b = renderGoozzSound("paper", "tick", 44100, 1), c = renderGoozzSound("paper", "tick", 44100, 2);
  assert.deepEqual(a, b);
  assert.notDeepEqual(a, c);
});

test("the materials sound different: glass is brighter than plastic, paper has no long ring", () => {
  const bright = (d) => { let e = 0, de = 0; for (let i = 1; i < d.length; i++) { e += d[i] ** 2; de += (d[i] - d[i - 1]) ** 2; } return de / e; };
  assert.ok(bright(renderGoozzSound("glass", "press", 48000)) > bright(renderGoozzSound("plastic", "press", 48000)) * 4);
  assert.ok(renderGoozzSound("paper", "press", 48000).length < renderGoozzSound("glass", "press", 48000).length);
});

test("the material preset picks the material around the element, else the page's, else plastic", () => {
  const el = (value) => ({ closest: () => (value ? { getAttribute: () => value } : null) });
  assert.equal(soundMaterialFor(el("glass")), "glass");
  assert.equal(soundMaterialFor(el("paper")), "paper");
  assert.equal(soundMaterialFor(el("plastic")), "plastic");
  assert.equal(soundMaterialFor(el(null)), "plastic"); // no document under node: plastic
  assert.equal(getSoundPreset("glass").press === getSoundPreset("paper").press, false);
});

test("Lotus Drops is the default across materials and every cue reaches the audio graph", () => {
  assert.equal(getSoundPreset("lotus-drops"), GOOZZ_SOUND_PRESET);
  assert.notEqual(getSoundPreset("material"), GOOZZ_SOUND_PRESET);
  const ctx = fakeAudioContext();
  let voices = 0;
  const make = ctx.createOscillator;
  ctx.createOscillator = () => ({ ...make(), start() { voices++; } });
  const engine = createSoundEngine({ createContext: () => ctx });
  for (const cue of ALL_CUES) {
    const before = voices;
    assert.ok(engine.play(cue), cue);
    assert.ok(voices > before, cue);
  }
});
