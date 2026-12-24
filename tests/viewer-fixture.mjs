import assert from "node:assert/strict";
import "../apps/game/src/match_viewer.js";
globalThis.requestAnimationFrame = () => 1;
export function playback(m, width, mode) {
  const g = new Proxy(
    { measureText: () => ({ width: 30 }) },
    { get: (o, k) => o[k] || (() => {}) },
  );
  const canvas = {
    style: {},
    parentNode: { clientWidth: width },
    getContext: () => g,
  };
  const viewer = new globalThis.MatchViewer(canvas, m, {
    own: m.own,
    mode,
    you: m.players.you ? "you" : null,
  });
  assert.equal(viewer.tall, width < 560);
  for (let n = 0; n < 60000 && !viewer.over; n++) viewer.step(1 / 60);
  assert(viewer.over);
  assert.deepEqual(viewer.score, m.score);
  viewer.destroy();
}
