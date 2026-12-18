import test from 'node:test';
import assert from 'node:assert/strict';
import {
  advanceTrailPoints,
  hexToRgba,
  lerpDt,
  PORTFOLIO_CURSOR_CONFIG,
  stepTrailSpring,
  stepTrailSpringDt,
} from './cursorTrail';

test('stepTrailSpring and stepTrailSpringDt move follower smoothly toward target regardless of frame delta', () => {
  const s1 = stepTrailSpring({ x: 0, y: 0, vx: 0, vy: 0 }, 100, 50, 0.15, 0.5);
  assert.equal(s1.vx, 7.5);
  assert.equal(s1.vy, 3.75);
  assert.equal(s1.x, 7.5);
  assert.equal(s1.y, 3.75);

  let state60 = { x: 0, y: 0, vx: 0, vy: 0 };
  for (let i = 0; i < 16; i += 1) {
    state60 = stepTrailSpringDt(
      state60,
      100,
      50,
      PORTFOLIO_CURSOR_CONFIG.spring,
      PORTFOLIO_CURSOR_CONFIG.friction,
      16.6667,
    );
  }
  let state120 = { x: 0, y: 0, vx: 0, vy: 0 };
  for (let i = 0; i < 32; i += 1) {
    state120 = stepTrailSpringDt(
      state120,
      100,
      50,
      PORTFOLIO_CURSOR_CONFIG.spring,
      PORTFOLIO_CURSOR_CONFIG.friction,
      8.3333,
    );
  }
  // 60Hz and 120Hz frame stepping converge within tight sub-pixel agreement
  assert.ok(Math.abs(state60.x - state120.x) < 0.1);
  assert.ok(Math.abs(state60.y - state120.y) < 0.1);
  assert.ok(lerpDt(0, 10, 0.2, 16.6667) > 1.9);
});

test('advanceTrailPoints ages existing trail points and prunes expired ones', () => {
  const initial = [
    { x: 10, y: 10, age: 185 },
    { x: 20, y: 20, age: 40 },
  ];
  const next = advanceTrailPoints(initial, 20, 200, { x: 30, y: 30 });
  assert.equal(next.length, 2);
  assert.deepEqual(next[0], { x: 20, y: 20, age: 60 });
  assert.deepEqual(next[1], { x: 30, y: 30, age: 0 });
});

test('hexToRgba converts 3-digit hex, 6-digit hex, rgb, and rgba cleanly', () => {
  assert.equal(hexToRgba('#2A0A0C', 0.5), 'rgba(42,10,12,0.5)');
  assert.equal(hexToRgba('#FFF', 0.25), 'rgba(255,255,255,0.25)');
  assert.equal(hexToRgba('rgb(10, 20, 30)', 0.8), 'rgba(10, 20, 30,0.8)');
  assert.equal(hexToRgba('rgba(1, 2, 3, 0.9)', 0.3), 'rgba(1,2,3,0.3)');
});
