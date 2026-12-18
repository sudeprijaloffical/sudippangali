export interface TrailPoint {
  x: number;
  y: number;
  age: number;
}

export interface SpringState {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

export interface CursorTrailConfig {
  color: string;
  colorInverted: string;
  size: number;
  hoverSize: number;
  borderWidth: number;
  spring: number;
  friction: number;
  trailDuration: number;
  transitionSpeed: number;
}

export const PORTFOLIO_CURSOR_CONFIG: CursorTrailConfig = {
  color: '#2A0A0C',
  colorInverted: '#FFFFFF',
  size: 11,
  hoverSize: 38,
  borderWidth: 1.75,
  spring: 0.24,
  friction: 0.72,
  trailDuration: 180,
  transitionSpeed: 0.2,
};

export function lerpValue(from: number, to: number, amount: number): number {
  return from + (to - from) * amount;
}

export function lerpDt(from: number, to: number, speedPer60Hz: number, dtMs: number): number {
  const clampedDt = Math.max(0.5, Math.min(dtMs, 40));
  const alpha = 1 - Math.pow(1 - speedPer60Hz, clampedDt / 16.6667);
  return from + (to - from) * alpha;
}

export function stepTrailSpring(
  state: SpringState,
  targetX: number,
  targetY: number,
  spring: number,
  friction: number,
): SpringState {
  const dx = targetX - state.x;
  const dy = targetY - state.y;
  const vx = (state.vx + dx * spring) * friction;
  const vy = (state.vy + dy * spring) * friction;
  return {
    x: state.x + vx,
    y: state.y + vy,
    vx,
    vy,
  };
}

export function stepTrailSpringDt(
  state: SpringState,
  targetX: number,
  targetY: number,
  spring: number,
  friction: number,
  dtMs: number,
): SpringState {
  const clampedDt = Math.max(1, Math.min(dtMs, 40));
  const subSteps = Math.max(1, Math.ceil(clampedDt / 4));
  const factor = (clampedDt / 16.6667) / subSteps;
  const damping = Math.pow(friction, factor);

  let { x, y, vx, vy } = state;
  for (let i = 0; i < subSteps; i += 1) {
    const dx = targetX - x;
    const dy = targetY - y;
    vx = (vx + dx * spring * factor) * damping;
    vy = (vy + dy * spring * factor) * damping;
    x += vx * factor;
    y += vy * factor;
  }

  return { x, y, vx, vy };
}

export function advanceTrailPoints(
  points: readonly TrailPoint[],
  dtMs: number,
  trailDuration: number,
  nextPoint?: { x: number; y: number },
): TrailPoint[] {
  const updated: TrailPoint[] = [];
  for (let i = 0; i < points.length; i += 1) {
    const nextAge = points[i].age + dtMs;
    if (nextAge < trailDuration) {
      updated.push({ x: points[i].x, y: points[i].y, age: nextAge });
    }
  }
  if (nextPoint) {
    updated.push({ x: nextPoint.x, y: nextPoint.y, age: 0 });
  }
  return updated;
}

export function hexToRgba(color: string, alpha: number): string {
  const safeAlpha = Math.max(0, Math.min(1, alpha));
  if (!color) return `rgba(0,0,0,${safeAlpha})`;

  if (color.startsWith('rgba')) {
    return color.replace(
      /rgba\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*[^)]+\)/,
      (_, r, g, b) => `rgba(${r},${g},${b},${safeAlpha})`,
    );
  }

  if (color.startsWith('rgb(')) {
    const body = color.slice(4, -1);
    return `rgba(${body},${safeAlpha})`;
  }

  if (color.startsWith('#')) {
    let r = 0;
    let g = 0;
    let b = 0;
    if (color.length === 4) {
      r = parseInt(color[1] + color[1], 16);
      g = parseInt(color[2] + color[2], 16);
      b = parseInt(color[3] + color[3], 16);
    } else if (color.length === 7) {
      r = parseInt(color.slice(1, 3), 16);
      g = parseInt(color.slice(3, 5), 16);
      b = parseInt(color.slice(5, 7), 16);
    }
    return `rgba(${r},${g},${b},${safeAlpha})`;
  }

  return `rgba(0,0,0,${safeAlpha})`;
}
