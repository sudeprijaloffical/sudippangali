export const HIGGS_WRAP = (url: string, width = 2048): string =>
  `https://images.higgs.ai/?default=1&output=webp&url=${encodeURIComponent(url)}&w=${width}&q=85`;

const CF_BASE = 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/';

export const LAPTOP_ASSETS = {
  casePlate: HIGGS_WRAP(`${CF_BASE}hf_20261111_001031_4a7c3fd9-2168-4219-9736-096a17bbb0e2.png`, 2048),
  transVideo: `${CF_BASE}hf_20261111_001144_2b054228-95af-41d5-922d-b02979fe485b.mp4`,
} as const;

export const FRAME_WIDTH = 1440;
export const FRAME_HEIGHT = 810;
export const MOBILE_BREAKPOINT = 820;
export const TRANS_START_TIME_SEC = 2.56;
export const TRANS_END_TIME_SEC = 4.02;

export interface LaptopPoseInput {
  width: number;
  height: number;
  ticketHeight?: number;
  descHeight?: number;
}

export interface LaptopPoseResult {
  isMobile: boolean;
  scale: number;
  x: number;
  y: number;
  unit: number;
}

export function computeViewportUnit(width: number, height: number): number {
  if (width <= 0 || height <= 0) return 1;
  if (width <= MOBILE_BREAKPOINT) {
    return width / 430;
  }
  return Math.min(width / 1440, height / 900);
}

export function computeLaptopPose({
  width,
  height,
  ticketHeight = 152,
  descHeight = 76,
}: LaptopPoseInput): LaptopPoseResult {
  const safeW = Math.max(320, Number.isFinite(width) ? width : 1440);
  const safeH = Math.max(480, Number.isFinite(height) ? height : 900);
  const isMobile = safeW <= MOBILE_BREAKPOINT;
  const unit = computeViewportUnit(safeW, safeH);

  if (!isMobile) {
    const cover = Math.max(safeW / FRAME_WIDTH, safeH / FRAME_HEIGHT);
    const top = 66 * unit;
    const fit = (safeH - top - 28 * unit) / (762 - 79);

    let scale: number;
    let y: number;
    if (fit >= cover) {
      scale = cover;
      y = Math.min(0, Math.max(safeH - FRAME_HEIGHT * scale, top - 79 * scale));
    } else {
      scale = fit;
      y = top - 79 * fit;
    }

    const x = (safeW - FRAME_WIDTH * scale) / 2;
    return { isMobile: false, scale, x, y, unit };
  }

  if (ticketHeight === 0 && descHeight === 0) {
    const scale = Math.min((safeW - 24) / 1124, (safeH - 140) / 680);
    const x = safeW / 2 - 720 * scale;
    const y = safeH / 2 - 422 * scale;
    return { isMobile: true, scale, x, y, unit };
  }

  const navH = 0.022 * safeH + 42 + 22;
  const uiBottom = 62 + ticketHeight + 18 + Math.max(60, descHeight) + 14;
  const scale = Math.min(
    (safeW - 28) / 905,
    Math.max(0.2, (safeH - navH - uiBottom) / (762 - 95)),
  );
  const x = safeW / 2 - 720 * scale;
  const y = safeH - navH - 762 * scale;
  return { isMobile: true, scale, x, y, unit };
}

export function computeDivePlaybackRate(progress: number): number {
  const clamped = Math.min(Math.max(Number.isFinite(progress) ? progress : 0, 0), 1);
  return Math.max(1.3, 1.35 + 0.85 * Math.sin(Math.PI * Math.min(clamped * 1.04, 1)));
}
