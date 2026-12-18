export interface PupilOffsetInput {
  mouseX: number;
  mouseY: number;
  eyeOffsetX: number;
  eyeSize: number;
  pupilSize: number;
  trackingRange: number;
}

export interface PupilOffset {
  x: number;
  y: number;
}

export function clampPupilSize(rawPupilSize: number, eyeSize: number): number {
  return Math.max(2, Math.min(rawPupilSize, eyeSize * 0.8));
}

export function computeMaxPupilDistance(
  eyeSize: number,
  pupilSize: number,
  trackingRange: number,
): number {
  const clampedRange = Math.max(0, Math.min(100, trackingRange));
  const safePupil = clampPupilSize(pupilSize, eyeSize);
  return Math.max(0, ((eyeSize - safePupil) / 2) * (clampedRange / 100));
}

export function computePupilOffset({
  mouseX,
  mouseY,
  eyeOffsetX,
  eyeSize,
  pupilSize,
  trackingRange,
}: PupilOffsetInput): PupilOffset {
  const relativeX = mouseX - eyeOffsetX;
  const relativeY = mouseY;
  const distance = Math.hypot(relativeX, relativeY);
  if (!Number.isFinite(distance) || distance === 0) {
    return { x: 0, y: 0 };
  }

  const maxDistance = computeMaxPupilDistance(eyeSize, pupilSize, trackingRange);
  const clampedDistance = Math.min(distance, maxDistance);
  const angle = Math.atan2(relativeY, relativeX);

  return {
    x: Math.cos(angle) * clampedDistance,
    y: Math.sin(angle) * clampedDistance,
  };
}
