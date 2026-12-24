import assert from "node:assert/strict";
import { gzipSync } from "node:zlib";
import { device, setup, signin } from "./cloud.mjs";
import {
  encode,
  fresh,
  step,
  speeds,
} from "../packages/simulator/src/index.ts";

const api = setup();
const desktop = device(api),
  mobile = device(api),
  installed = device(api);
const { owner } = await signin(desktop, "traveller");
const state = fresh("Ana", "continuity", 20);
const initial = encode(state);
await desktop("save", 200, gzipSync(initial));
assert.equal((await signin(mobile, "traveller")).owner, owner);
const listing = await mobile("list");
assert(listing.expires > Date.now());
assert.equal(listing.slots[0].rev, 1);
assert.equal(await mobile("load", 200, undefined, 1), initial);
const next = encode(
  step(state, { kind: "advance", speed: speeds[2] }, state.revision),
);
assert.notEqual(next, initial);
const updated = await mobile("save", 200, gzipSync(next), 1);
assert.equal(updated.rev, 2);
assert(updated.stamp > 0);
await desktop("save", 409, gzipSync(initial), 1);
await mobile("logout");
await mobile("list", 401);
await installed("list", 401);
assert.equal((await signin(installed, "traveller")).owner, owner);
assert.equal(await installed("load", 200, undefined, 2), next);
assert.equal(await installed("previous", 200, undefined, 2), initial);
await installed("logout");
await signin(installed, "another");
assert.deepEqual((await installed("list")).slots, []);
console.log(
  "PASS independent sessions, stale write, reinstall sign-in, both revisions and account switch",
);
