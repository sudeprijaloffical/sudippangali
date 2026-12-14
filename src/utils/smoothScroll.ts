export function clampScroll(value: number, maxScroll: number): number {
  if (!Number.isFinite(value) || value <= 0) return 0;
  if (!Number.isFinite(maxScroll) || maxScroll <= 0) return 0;
  return Math.min(value, maxScroll);
}

export function normalizeWheelDelta(deltaY: number, deltaMode: number, pageHeight: number): number {
  if (!Number.isFinite(deltaY)) return 0;
  if (deltaMode === 1) {
    // DOM_DELTA_LINE
    return deltaY * 32;
  }
  if (deltaMode === 2) {
    // DOM_DELTA_PAGE
    return deltaY * Math.max(240, pageHeight * 0.85);
  }
  return deltaY;
}

export interface SmoothScrollStepResult {
  next: number;
  settled: boolean;
}

export function stepSmoothScroll(
  current: number,
  target: number,
  damping = 0.14,
): SmoothScrollStepResult {
  const diff = target - current;
  if (Math.abs(diff) <= 0.35) {
    return { next: target, settled: true };
  }
  return {
    next: current + diff * damping,
    settled: false,
  };
}

export function computeMarqueeOffset(
  scrollTop: number,
  sectionTop: number,
  viewportHeight: number,
): number {
  return (scrollTop - sectionTop + viewportHeight) * 0.3;
}

export function computeStickyCardTargetScale(index: number, totalCards: number): number {
  return 1 - (totalCards - 1 - index) * 0.03;
}

export interface SpriteBoxSpec {
  sheetWidth: number;
  sheetHeight: number;
  boxWidth: number;
  boxHeight: number;
  boxX: number;
  boxY: number;
}

export interface SpriteCropStyles {
  aspectRatio: string;
  imgWidthPercent: string;
  imgHeightPercent: string;
  imgLeftPercent: string;
  imgTopPercent: string;
}

export function computeSpriteCropStyle(spec: SpriteBoxSpec): SpriteCropStyles {
  return {
    aspectRatio: `${spec.boxWidth} / ${spec.boxHeight}`,
    imgWidthPercent: `${(spec.sheetWidth / spec.boxWidth) * 100}%`,
    imgHeightPercent: `${(spec.sheetHeight / spec.boxHeight) * 100}%`,
    imgLeftPercent: `${(-spec.boxX / spec.boxWidth) * 100}%`,
    imgTopPercent: `${(-spec.boxY / spec.boxHeight) * 100}%`,
  };
}
