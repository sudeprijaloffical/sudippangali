import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildPostalSideFoldPath,
  buildPostalTopFoldPath,
  computeEnvelopePose,
  mixKeyframes,
} from './postalDelivery';

test('mixKeyframes interpolates cleanly between stops and clamps boundaries', () => {
  assert.equal(mixKeyframes(-0.2, [0, 0.5, 1], [10, 20, 40]), 10);
  assert.equal(mixKeyframes(0.25, [0, 0.5, 1], [10, 20, 40]), 15);
  assert.equal(mixKeyframes(0.75, [0, 0.5, 1], [10, 20, 40]), 30);
  assert.equal(mixKeyframes(1.4, [0, 0.5, 1], [10, 20, 40]), 40);
});

test('computeEnvelopePose scales from full form card to sealed miniature envelope', () => {
  const start = computeEnvelopePose(0, 500);
  assert.equal(start.scale, 1);
  assert.equal(start.x, 0);

  const sealed = computeEnvelopePose(0.46, 500);
  assert.ok(Math.abs(sealed.scale - 0.62) < 1e-4);

  const enteredMailbox = computeEnvelopePose(0.8, 500);
  assert.ok(enteredMailbox.x > 0);
  assert.ok(enteredMailbox.scale < 0.4);
});

test('buildPostalSideFoldPath and buildPostalTopFoldPath emit valid closed SVG paths', () => {
  const leftClosed = buildPostalSideFoldPath(0, false);
  const rightClosed = buildPostalSideFoldPath(0, true);
  const topClosed = buildPostalTopFoldPath(0);

  assert.match(leftClosed, /^M0\.00,0\.00 L550\.00,318\.00 L0\.00,600\.00 Z$/);
  assert.match(rightClosed, /^M1000\.00,0\.00 L450\.00,318\.00 L1000\.00,600\.00 Z$/);
  assert.match(topClosed, /^M0\.00,0\.00 L1000\.00,0\.00 .* Z$/);
});
