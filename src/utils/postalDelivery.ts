export function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

export function lerpNum(from: number, to: number, t: number): number {
  return from + (to - from) * t;
}

export function range01(value: number, start: number, end: number): number {
  if (end === start) return value >= end ? 1 : 0;
  return clamp01((value - start) / (end - start));
}

export function smoothStep01(t: number): number {
  const c = clamp01(t);
  return c * c * (3 - 2 * c);
}

export function softCurve01(t: number): number {
  const c = clamp01(t);
  return c === 1 ? 1 : 1 - Math.pow(2, -6 * c) * (1 - 0.1 * c);
}

export function mixKeyframes(
  progress: number,
  stops: readonly number[],
  values: readonly number[],
  easeFn: (t: number) => number = (t) => t,
): number {
  if (progress <= stops[0]) return values[0];
  for (let i = 1; i < stops.length; i += 1) {
    if (progress <= stops[i]) {
      const local = range01(progress, stops[i - 1], stops[i]);
      return lerpNum(values[i - 1], values[i], easeFn(local));
    }
  }
  return values[values.length - 1];
}

export interface EnvelopePose {
  x: number;
  y: number;
  rotate: number;
  scale: number;
  rx: number;
  ry: number;
}

export function computeEnvelopePose(progress: number, width: number): EnvelopePose {
  const safeWidth = Math.max(200, width);
  const unit = safeWidth / 600;
  if (progress <= 0.46) {
    return {
      x: 0,
      y: mixKeyframes(progress, [0, 0.18, 0.35, 0.4, 0.426, 0.46], [0, -12, -3, 0, 1.2, 0], softCurve01),
      rotate: mixKeyframes(progress, [0, 0.18, 0.36, 0.46], [0, -2, -1, -2], softCurve01),
      scale: mixKeyframes(progress, [0, 0.09, 0.32, 0.4, 0.426, 0.46], [1, 0.99, 0.62, 0.62, 0.617, 0.62], softCurve01),
      rx: mixKeyframes(progress, [0, 0.18, 0.38, 0.46], [0, 14, 0, 0], softCurve01),
      ry: 0,
    };
  }
  return {
    x: mixKeyframes(progress, [0.46, 0.49, 0.61, 0.8], [0, 0, -110, 158]) * unit,
    y: mixKeyframes(progress, [0.46, 0.49, 0.61, 0.8], [0, 0, 43, -15]) * unit,
    rotate: mixKeyframes(progress, [0.46, 0.61, 0.8], [-2, 7, 7]),
    scale: mixKeyframes(progress, [0.46, 0.49, 0.61], [0.62, 0.62, 0.34]),
    rx: mixKeyframes(progress, [0.46, 0.61, 0.8], [3, 55, 55]),
    ry: mixKeyframes(progress, [0.46, 0.61, 0.8], [0, 52, 52]),
  };
}

export function buildPostalSideFoldPath(degrees: number, right: boolean): string {
  const theta = (degrees * Math.PI) / 180;
  const hingeX = right ? 1000 : 0;
  const points: readonly [number, number][] = right
    ? [
        [1000, 0],
        [450, 318],
        [1000, 600],
      ]
    : [
        [0, 0],
        [550, 318],
        [0, 600],
      ];

  return (
    points
      .map(([x, y], index) => {
        const dx = x - hingeX;
        const depth = -dx * Math.sin(theta);
        const perspective = 1800 / (1800 - depth);
        const px = hingeX + dx * Math.cos(theta) * perspective;
        const py = 300 + (y - 300) * perspective;
        return `${index ? 'L' : 'M'}${px.toFixed(2)},${py.toFixed(2)}`;
      })
      .join(' ') + ' Z'
  );
}

export function buildPostalTopFoldPath(degrees: number): string {
  const theta = (degrees * Math.PI) / 180;
  const points: readonly [number, number][] = [
    [0, 0],
    [1000, 0],
    [520, 390],
    [500, 398],
    [480, 390],
  ];

  return (
    points
      .map(([x, y], index) => {
        const perspective = 1800 / (1800 - y * Math.sin(theta));
        const px = 500 + (x - 500) * perspective;
        const py = y * Math.cos(theta) * perspective;
        return `${index ? 'L' : 'M'}${px.toFixed(2)},${py.toFixed(2)}`;
      })
      .join(' ') + ' Z'
  );
}
