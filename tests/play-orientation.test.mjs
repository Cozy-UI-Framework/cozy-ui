import test from "node:test";
import assert from "node:assert/strict";
import { requestLandscape } from "../src/play/orientation.ts";

test("a phone asks for landscape, releases it on exit and tolerates unsupported locks", async () => {
  const events = [];
  const cleanup = requestLandscape({ lock: async mode => { events.push(mode); }, unlock: () => events.push("exit") });
  await Promise.resolve();
  cleanup();
  cleanup();
  assert.deepEqual(events, ["landscape", "exit"]);
  requestLandscape({ lock: async () => { throw Error("denied"); } })();
  requestLandscape({ lock() { throw Error("unsupported"); } })();
  requestLandscape({})();
});

test("an old game cannot unlock a new landscape session", async () => {
  let resolve, releases = 0;
  const screen = { lock: () => new Promise(done => { resolve = done; }), unlock: () => releases++ };
  const first = requestLandscape(screen);
  const finishFirst = resolve;
  first();
  const second = requestLandscape(screen);
  finishFirst();
  await Promise.resolve();
  assert.equal(releases, 1);
  second();
  resolve();
  await Promise.resolve();
  assert.equal(releases, 3);
});
