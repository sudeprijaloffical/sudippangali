import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clampScroll,
  computeMarqueeOffset,
  computeSpriteCropStyle,
  computeStickyCardTargetScale,
  normalizeWheelDelta,
  stepSmoothScroll,
} from './smoothScroll';

test('clampScroll clamps safely between 0 and maxScroll', () => {
  assert.equal(clampScroll(-40, 1200), 0);
  assert.equal(clampScroll(640, 1200), 640);
  assert.equal(clampScroll(2400, 1200), 1200);
  assert.equal(clampScroll(Number.NaN, 1200), 0);
});

test('normalizeWheelDelta scales pixel, line, and page wheel modes', () => {
  assert.equal(normalizeWheelDelta(120, 0, 600), 120);
  assert.equal(normalizeWheelDelta(3, 1, 600), 96);
  assert.equal(normalizeWheelDelta(1, 2, 600), 510);
});

test('stepSmoothScroll converges smoothly toward target and settles below threshold', () => {
  const step1 = stepSmoothScroll(0, 100, 0.2);
  assert.equal(step1.settled, false);
  assert.equal(step1.next, 20);

  const stepFinal = stepSmoothScroll(99.8, 100, 0.2);
  assert.equal(stepFinal.settled, true);
  assert.equal(stepFinal.next, 100);
});

test('computeMarqueeOffset computes 0.3x scroll-linked offset', () => {
  assert.equal(computeMarqueeOffset(300, 600, 600), 90);
});

test('computeStickyCardTargetScale steps down by 0.03 per card below top', () => {
  assert.equal(computeStickyCardTargetScale(0, 3), 0.94);
  assert.equal(computeStickyCardTargetScale(1, 3), 0.97);
  assert.equal(computeStickyCardTargetScale(2, 3), 1);
});

test('computeSpriteCropStyle matches exact 2048px sprite sheet quadrant formula', () => {
  const crop = computeSpriteCropStyle({
    sheetWidth: 2048,
    sheetHeight: 2048,
    boxWidth: 660,
    boxHeight: 844,
    boxX: 192,
    boxY: 108,
  });
  assert.equal(crop.aspectRatio, '660 / 844');
  assert.ok(Math.abs(parseFloat(crop.imgWidthPercent) - (2048 / 660) * 100) < 0.01);
  assert.ok(Math.abs(parseFloat(crop.imgLeftPercent) - (-192 / 660) * 100) < 0.01);
  assert.ok(Math.abs(parseFloat(crop.imgTopPercent) - (-108 / 844) * 100) < 0.01);
});
