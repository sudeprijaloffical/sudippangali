import test from 'node:test';
import assert from 'node:assert/strict';
import { clampVideoTime, computeScrubTargetTime, SCRUB_SENSITIVITY } from './videoScrub';

test('SCRUB_SENSITIVITY equals 0.8', () => {
  assert.equal(SCRUB_SENSITIVITY, 0.8);
});

test('computeScrubTargetTime scrubs forward and backward proportionally', () => {
  const next = computeScrubTargetTime({
    currentTargetTime: 2,
    deltaX: 250,
    viewportWidth: 1000,
    duration: 10,
  });
  // (250 / 1000) * 0.8 * 10 = +2.0s => 4.0s
  assert.equal(next, 4);

  const prev = computeScrubTargetTime({
    currentTargetTime: 4,
    deltaX: -125,
    viewportWidth: 1000,
    duration: 10,
  });
  // (-125 / 1000) * 0.8 * 10 = -1.0s => 3.0s
  assert.equal(prev, 3);
});

test('computeScrubTargetTime clamps between 0 and duration', () => {
  const upper = computeScrubTargetTime({
    currentTargetTime: 9.5,
    deltaX: 500,
    viewportWidth: 1000,
    duration: 10,
  });
  assert.equal(upper, 10);

  const lower = computeScrubTargetTime({
    currentTargetTime: 0.5,
    deltaX: -500,
    viewportWidth: 1000,
    duration: 10,
  });
  assert.equal(lower, 0);
});

test('clampVideoTime and computeScrubTargetTime handle invalid durations safely', () => {
  assert.equal(clampVideoTime(5, 0), 0);
  assert.equal(clampVideoTime(5, Number.NaN), 0);
  assert.equal(
    computeScrubTargetTime({
      currentTargetTime: 1,
      deltaX: 100,
      viewportWidth: 1000,
      duration: Number.NaN,
    }),
    0,
  );
  assert.equal(
    computeScrubTargetTime({
      currentTargetTime: 3,
      deltaX: 100,
      viewportWidth: 0,
      duration: 10,
    }),
    3,
  );
});
