import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeDivePlaybackRate,
  computeLaptopPose,
  computeViewportUnit,
  TRANS_END_TIME_SEC,
  TRANS_START_TIME_SEC,
} from './laptopPose';

test('computeViewportUnit handles desktop and mobile breakpoints', () => {
  assert.equal(computeViewportUnit(1440, 900), 1);
  assert.equal(computeViewportUnit(430, 932), 1);
  assert.ok(Math.abs(computeViewportUnit(390, 844) - 390 / 430) < 1e-6);
});

test('computeLaptopPose keeps full laptop framed inside desktop 1440x900 viewport', () => {
  const pose = computeLaptopPose({ width: 1440, height: 900 });
  assert.equal(pose.isMobile, false);
  const laptopTop = pose.y + 79 * pose.scale;
  const laptopBottom = pose.y + 762 * pose.scale;
  assert.ok(laptopTop >= 60, `laptop top (${laptopTop}) should clear top bar`);
  assert.ok(laptopBottom <= 900, `laptop bottom (${laptopBottom}) should fit in viewport`);
});

test('computeLaptopPose anchors laptop below ticket & description on mobile 390x844', () => {
  const pose = computeLaptopPose({
    width: 390,
    height: 844,
    ticketHeight: 150,
    descHeight: 72,
  });
  assert.equal(pose.isMobile, true);
  const laptopTop = pose.y + 95 * pose.scale;
  const laptopBottom = pose.y + 762 * pose.scale;
  assert.ok(laptopTop > 290, `mobile laptop top (${laptopTop}) should clear ticket & desc`);
  assert.ok(laptopBottom < 800, `mobile laptop bottom (${laptopBottom}) should clear bottom nav`);

  const centeredPose = computeLaptopPose({
    width: 390,
    height: 844,
    ticketHeight: 0,
    descHeight: 0,
  });
  const centeredTop = centeredPose.y + 83 * centeredPose.scale;
  const centeredBottom = centeredPose.y + 762 * centeredPose.scale;
  assert.ok(centeredTop > 200 && centeredBottom < 650);
});

test('computeDivePlaybackRate follows accelerated smooth arc and respects floor', () => {
  assert.ok(TRANS_START_TIME_SEC >= 2.5);
  assert.ok(TRANS_END_TIME_SEC > TRANS_START_TIME_SEC + 1.0);
  const start = computeDivePlaybackRate(0);
  const mid = computeDivePlaybackRate(0.46);
  const end = computeDivePlaybackRate(1);
  assert.ok(mid > start && mid > end);
  assert.ok(start >= 1.3 && end >= 1.3);
});
