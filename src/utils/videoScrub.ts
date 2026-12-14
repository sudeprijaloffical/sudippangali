export const SCRUB_SENSITIVITY = 0.8;

export interface ScrubCalculationInput {
  currentTargetTime: number;
  deltaX: number;
  viewportWidth: number;
  duration: number;
  sensitivity?: number;
}

export function clampVideoTime(time: number, duration: number): number {
  if (!Number.isFinite(duration) || duration <= 0) {
    return 0;
  }
  if (!Number.isFinite(time)) {
    return 0;
  }
  return Math.min(Math.max(time, 0), duration);
}

export function computeScrubTargetTime({
  currentTargetTime,
  deltaX,
  viewportWidth,
  duration,
  sensitivity = SCRUB_SENSITIVITY,
}: ScrubCalculationInput): number {
  if (!Number.isFinite(duration) || duration <= 0) {
    return 0;
  }
  if (!Number.isFinite(viewportWidth) || viewportWidth <= 0) {
    return clampVideoTime(currentTargetTime, duration);
  }
  const timeOffset = (deltaX / viewportWidth) * sensitivity * duration;
  return clampVideoTime(currentTargetTime + timeOffset, duration);
}
