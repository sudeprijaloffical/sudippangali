import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clampPupilSize,
  computeMaxPupilDistance,
  computePupilOffset,
} from './eyeFollow';

test('clampPupilSize caps pupil at 80% of eye size', () => {
  assert.equal(clampPupilSize(10, 32), 10);
  assert.equal(clampPupilSize(40, 30), 24);
});

test('computeMaxPupilDistance respects eye/pupil geometry and trackingRange', () => {
  assert.equal(computeMaxPupilDistance(32, 10, 100), 11);
  assert.equal(computeMaxPupilDistance(32, 10, 90), 9.9);
  assert.equal(computeMaxPupilDistance(32, 10, 0), 0);
});

test('computePupilOffset tracks direction and clamps within max radius', () => {
  const rightFar = computePupilOffset({
    mouseX: 400,
    mouseY: 0,
    eyeOffsetX: 17,
    eyeSize: 32,
    pupilSize: 10,
    trackingRange: 90,
  });
  assert.ok(Math.abs(rightFar.x - 9.9) < 1e-6);
  assert.ok(Math.abs(rightFar.y) < 1e-6);

  const diagonal = computePupilOffset({
    mouseX: -120,
    mouseY: 120,
    eyeOffsetX: -17,
    eyeSize: 32,
    pupilSize: 10,
    trackingRange: 90,
  });
  assert.ok(diagonal.x < 0);
  assert.ok(diagonal.y > 0);
  assert.ok(Math.hypot(diagonal.x, diagonal.y) <= 9.9 + 1e-6);
});

test('computePupilOffset returns origin when cursor sits directly on eye center', () => {
  assert.deepEqual(
    computePupilOffset({
      mouseX: -16,
      mouseY: 0,
      eyeOffsetX: -16,
      eyeSize: 32,
      pupilSize: 10,
      trackingRange: 90,
    }),
    { x: 0, y: 0 },
  );
});
