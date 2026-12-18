import { useEffect, useId, useRef, useState } from 'react';
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from 'motion/react';
import {
  buildPostalSideFoldPath,
  buildPostalTopFoldPath,
  clamp01,
  computeEnvelopePose,
  lerpNum,
  mixKeyframes,
  range01,
  smoothStep01,
  softCurve01,
} from '../utils/postalDelivery';

export type DeliveryStatus = 'idle' | 'pending' | 'success';

interface PostalButtonIconProps {
  active: boolean;
  quiet: boolean;
  filled: boolean;
  ready: boolean;
  checked: boolean;
}

export function PostalButtonIcon({
  active,
  quiet,
  filled,
  ready,
  checked,
}: PostalButtonIconProps) {
  const uid = useId().replace(/:/g, '');
  const loop = {
    duration: 2.65,
    times: [0, 0.14, 0.26, 0.6, 0.72, 0.88, 1],
    repeat: Infinity,
    ease: 'easeInOut' as const,
  };
  const rest = { duration: quiet ? 0 : 0.18 };

  return (
    <svg
      data-delivery-glyph=""
      data-postal-loop={active ? 'true' : 'false'}
      width="22"
      height="22"
      viewBox="0 2 32 28"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="pointer-events-none shrink-0 overflow-visible"
    >
      <defs>
        <clipPath id={`postal-icon-entry-${uid}`}>
          <rect x="0" y="10" width="18.2" height="14" />
        </clipPath>
      </defs>

      <motion.g
        initial={false}
        animate={{ opacity: active || checked ? 0 : 1, scale: active ? 0.85 : 1 }}
        transition={rest}
        style={{ transformOrigin: '16px 16px' }}
      >
        <g transform="translate(0 -3)">
          <rect x="5" y="12" width="22" height="14" rx="3" />
          <motion.path
            d="M11 10V7h10v3M14 9h4"
            initial={false}
            animate={{ y: filled ? 0 : 3, opacity: filled ? 1 : 0 }}
            transition={{ duration: quiet ? 0 : 0.24 }}
          />
          <motion.path
            initial={false}
            animate={{ d: ready ? 'M6 13l10 4 10-4' : 'M6 13l10 7 10-7' }}
            transition={{ duration: quiet ? 0 : 0.25 }}
          />
        </g>
      </motion.g>

      <motion.g
        initial={false}
        animate={{ opacity: active ? 1 : 0 }}
        transition={rest}
      >
        <path
          d="M18 21h12v-9a4.5 4.5 0 0 0-4.5-4.5H22a4 4 0 0 0-4 4.5M22 7.5c2.5 0 4 1.8 4 4.5v9M24 21v6M21 27h6"
          strokeOpacity="1"
        />
        <motion.path
          d="M27 17V5h4v4h-4"
          initial={false}
          animate={{ rotate: active ? [-65, -65, -65, -65, 0, 0, -65] : -65 }}
          transition={active ? loop : rest}
          style={{ transformOrigin: '27px 17px' }}
        />
        <g clipPath={`url(#postal-icon-entry-${uid})`}>
          <motion.g
            initial={false}
            animate={{
              x: active ? [0, 0, 1, 18, 18, 18, 0] : 0,
              opacity: active ? [0, 1, 1, 1, 0, 0, 0] : 0,
            }}
            transition={active ? loop : rest}
          >
            <rect x="1" y="13.5" width="10" height="7" rx="1.2" />
            <path d="m2 14.5 4 3 4-3" strokeWidth="1.4" />
          </motion.g>
        </g>
        <motion.path
          initial={false}
          animate={{
            d: active
              ? [
                  'M18 12L18 21',
                  'M10 23L18 21',
                  'M10 23L18 21',
                  'M10 23L18 21',
                  'M18 12L18 21',
                  'M18 12L18 21',
                  'M18 12L18 21',
                ]
              : 'M18 12L18 21',
          }}
          transition={active ? loop : rest}
        />
      </motion.g>

      <motion.path
        d="m8 16 5 5L25 9"
        initial={false}
        animate={{ pathLength: checked ? 1 : 0, opacity: checked ? 1 : 0 }}
        transition={{ duration: quiet ? 0 : 0.3 }}
      />
    </svg>
  );
}

function WaxSeal({ size = 56, color = '#8B0D18' }: { size?: number; color?: string }) {
  const uid = useId().replace(/:/g, '');
  const id = (name: string) => `${uid}-${name}`;
  const url = (name: string) => `url(#${id(name)})`;
  const edge =
    'M48.2 6.2 C56.4 4.4 62.1 8.2 69.4 9.7 C78.2 11.5 82.3 18.2 85.3 25.1 C90.3 30.3 91.7 36.5 91.2 43.3 C94.2 51.4 91.7 58.3 88.7 64.4 C87.6 73.2 81.6 78.6 74.7 82.7 C69.7 88.9 62.4 90.2 55.4 89.8 C47.7 93.2 41.2 90.3 34.4 88.2 C25.5 87.3 20.3 81.8 17.2 75 C10.1 69.7 9.1 61.7 9.6 54.6 C6.2 47.2 8.9 40.5 11.1 34.3 C11.6 25.6 17.3 20.1 23.6 16.7 C29.3 9.4 37.6 7.9 43.3 8.1 C45.2 7.4 46.3 6.7 48.2 6.2Z';
  const well =
    'M49.3 16.2 C67.8 15.2 81.6 29.1 81.7 47.7 C82.4 66.3 69.4 80.5 50.4 80.9 C31.2 81.5 17.6 68 17.3 49.5 C16.7 31 30.4 17 49.3 16.2Z';
  const sprig = 'M36.9 68.8 C39.9 56.7 48.2 40.7 60.6 28.9';
  const leaves =
    'M41.2 59.4 C34.3 59.5 30.7 54.2 31.9 47.3 C38.5 47.7 42.3 52.4 41.2 59.4Z M45.3 53.9 C51.7 46.3 57.2 45.1 63.9 46.7 C61.5 53.6 54.5 57.4 45.3 53.9Z M49.2 43.5 C41.8 42.5 38.1 36.7 39.6 30.1 C46.2 30.4 50.4 35.6 49.2 43.5Z M54.4 37.1 C57.2 29.8 62.3 26.9 68.1 28.1 C67.5 34.3 62.1 39 54.4 37.1Z';

  return (
    <span
      aria-hidden="true"
      style={{ width: size, height: size }}
      className="inline-block select-none pointer-events-none"
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        fill="none"
        focusable="false"
        className="block overflow-visible"
      >
        <defs>
          <radialGradient id={id('surface')} cx="25%" cy="15%" r="95%">
            <stop stopColor="#F3D7CE" stopOpacity=".16" />
            <stop offset=".42" stopColor="#F3D7CE" stopOpacity=".025" />
            <stop offset=".74" stopColor="#17070B" stopOpacity=".035" />
            <stop offset="1" stopColor="#17070B" stopOpacity=".24" />
          </radialGradient>
          <linearGradient id={id('edge')} x1="13%" y1="4%" x2="78%" y2="98%">
            <stop stopColor="#E9BEB3" stopOpacity=".24" />
            <stop offset=".44" stopColor="#E9BEB3" stopOpacity=".035" />
            <stop offset=".7" stopColor="#1B060A" stopOpacity=".09" />
            <stop offset="1" stopColor="#1B060A" stopOpacity=".28" />
          </linearGradient>
          <linearGradient id={id('pressed')} x1="22%" y1="0%" x2="74%" y2="100%">
            <stop stopColor="#1B060A" stopOpacity=".2" />
            <stop offset=".34" stopColor="#1B060A" stopOpacity=".045" />
            <stop offset=".75" stopColor="#F0C9BE" stopOpacity=".015" />
            <stop offset="1" stopColor="#F0C9BE" stopOpacity=".1" />
          </linearGradient>
          <linearGradient id={id('impression')} x1="12%" y1="0%" x2="77%" y2="100%">
            <stop stopColor="#23070C" stopOpacity=".28" />
            <stop offset=".65" stopColor="#23070C" stopOpacity=".14" />
            <stop offset="1" stopColor="#23070C" stopOpacity=".08" />
          </linearGradient>
        </defs>
        <path d={edge} transform="translate(.2 2.8)" fill="#190A0D" fillOpacity=".12" />
        <path d={edge} transform="translate(0 1.5)" fill={color} />
        <path d={edge} transform="translate(0 1.5)" fill="#1B060A" fillOpacity=".24" />
        <path d={edge} fill={color} />
        <path d={edge} fill={url('surface')} />
        <path d={edge} stroke={url('edge')} strokeWidth="1.2" />
        <path d={well} transform="translate(.1 .75)" stroke="#F0C9BE" strokeOpacity=".12" strokeWidth="2.2" />
        <path d={well} fill={color} />
        <path d={well} fill={url('pressed')} stroke="#24080E" strokeOpacity=".16" strokeWidth="1.7" />
        <path d={leaves} fill={color} />
        <path d={leaves} fill={url('impression')} />
        <path d={sprig} stroke="#25090F" strokeOpacity=".28" strokeWidth="1.65" strokeLinecap="round" />
      </svg>
    </span>
  );
}

function MailboxArtwork({
  progress,
  layer,
}: {
  progress: MotionValue<number>;
  layer: 'back' | 'front';
}) {
  const id = useId().replace(/:/g, '');
  const ease = (v: number) => {
    const t = clamp01(v);
    return t * t * (3 - 2 * t);
  };
  const angle = (p: number) =>
    (Math.PI / 180) * 96 * ease((p - 0.64) / 0.095) * (1 - ease((p - 0.875) / 0.07));
  const point = (u: number, v: number, theta: number) => {
    const depth = -(160 - v) * Math.sin(theta);
    return `${270 + 0.9 * u + depth * 0.62},${95 + 0.16 * u + 160 + (v - 160) * Math.cos(theta) - depth * 0.35}`;
  };
  const face = (theta: number, inset = 0) => {
    const k = 33.14;
    const left = inset;
    const right = 120 - inset;
    const top = inset;
    const mid = 60;
    const bottom = 160 - inset;
    const r = 60 - inset;
    return `M${point(left, bottom, theta)} L${point(left, 60, theta)} C${point(left, 60 - k * (r / 60), theta)} ${point(mid - k * (r / 60), top, theta)} ${point(mid, top, theta)} C${point(mid + k * (r / 60), top, theta)} ${point(right, 60 - k * (r / 60), theta)} ${point(right, 60, theta)} L${point(right, bottom, theta)} Z`;
  };

  const door = useTransform(progress, (p) => face(angle(p)));
  const doorInset = useTransform(progress, (p) => face(angle(p), 5));
  const doorShade = useTransform(progress, (p) => 0.09 + 0.21 * Math.sin(angle(p)));
  const latch = useTransform(progress, (p) => {
    const a = angle(p);
    return `M${point(50, 18, a)} L${point(70, 18, a)} L${point(70, 27, a)} L${point(50, 27, a)} Z`;
  });

  const flagPoint = (x: number, y: number, p: number) => {
    const a = (-76 * (1 - ease((p - 0.935) / 0.045)) * Math.PI) / 180;
    return `${470 + (x - 470) * Math.cos(a) - (y - 189) * Math.sin(a)},${189 + (x - 470) * Math.sin(a) + (y - 189) * Math.cos(a)}`;
  };
  const flagPath = (points: readonly [number, number][], p: number, close = false) =>
    points.map(([x, y], i) => `${i ? 'L' : 'M'}${flagPoint(x, y, p)}`).join(' ') + (close ? ' Z' : '');

  const flag = useTransform(progress, (p) =>
    flagPath(
      [
        [467, 190],
        [467, 116],
        [470, 113],
        [493, 107],
        [495, 109],
        [495, 128],
        [473, 133.5],
        [473, 190],
      ],
      p,
      true,
    ),
  );

  // Rich burgundy studio mailbox finish harmonized with Sudip's #8B0D18 main color
  const shellColor = '#720B15';
  const insideColor = '#210407';
  const floorColor = '#48070D';
  const trimColor = '#3B050A';
  const postColor = '#B39E8B';
  const metalColor = '#D4B475';
  const flagColor = '#C81E2E';
  const url = (name: string) => `url(#${id}-${name})`;

  return (
    <svg
      viewBox="0 0 600 400"
      width="100%"
      height="100%"
      aria-hidden="true"
      focusable="false"
      className="pointer-events-none select-none overflow-visible absolute inset-0"
    >
      <defs>
        <linearGradient id={`${id}-roof`} x1="341" y1="84" x2="454" y2="216" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFFFFF" stopOpacity=".22" />
          <stop offset=".34" stopColor="#FFFFFF" stopOpacity=".09" />
          <stop offset="1" stopColor="#000000" stopOpacity=".26" />
        </linearGradient>
        <linearGradient id={`${id}-side`} x1="370" y1="163" x2="492" y2="268" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFFFFF" stopOpacity=".03" />
          <stop offset="1" stopColor="#000000" stopOpacity=".32" />
        </linearGradient>
        <linearGradient id={`${id}-door`} x1="242" y1="104" x2="313" y2="321" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFFFFF" stopOpacity=".18" />
          <stop offset="1" stopColor="#000000" stopOpacity=".22" />
        </linearGradient>
        <linearGradient id={`${id}-brass`} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#E6D5A4" />
          <stop offset=".5" stopColor={metalColor} />
          <stop offset="1" stopColor="#806B44" />
        </linearGradient>
        <radialGradient id={`${id}-ground`}>
          <stop stopColor="#2A0A0C" stopOpacity=".24" />
          <stop offset=".5" stopColor="#2A0A0C" stopOpacity=".08" />
          <stop offset="1" stopColor="#2A0A0C" stopOpacity="0" />
        </radialGradient>
      </defs>

      {layer === 'back' ? (
        <>
          <ellipse cx="414" cy="357" rx="132" ry="23" fill={url('ground')} />
          <path d="M411 245 L426 251 L426 352 L411 346 Z" fill={postColor} />
          <path d="M426 251 L442 247 L442 347 L426 352 Z" fill="#8C7868" />
          <path d="M387 261 L446 245 L469 250 L412 267 Z" fill="#2A0A0C" />
          <path
            d="M270 155 L425 115 C425 81.86 449.174 59.298 479 64.6 L324 104.6 C294.174 99.298 270 121.86 270 155 Z"
            fill={shellColor}
          />
          <path
            d="M270 155 L425 115 C425 81.86 449.174 59.298 479 64.6 L324 104.6 C294.174 99.298 270 121.86 270 155 Z"
            fill={url('roof')}
          />
          <path
            d="M270 255 L270 155 C270 121.86 294.174 99.298 324 104.6 C353.826 109.902 378 141.06 378 174.2 L378 274.2 Z"
            fill={insideColor}
          />
          <path d="M274 253 L371 269 L506 234 L410 217 Z" fill={floorColor} />
          <path
            d="M270 255 L270 155 C270 121.86 294.174 99.298 324 104.6"
            fill="none"
            stroke={trimColor}
            strokeWidth="6"
            strokeLinejoin="round"
          />
        </>
      ) : (
        <>
          <path
            d="M324 104.6 L479 64.6 C508.826 69.902 533 101.06 533 134.2 L378 174.2 C378 141.06 353.826 109.902 324 104.6 Z"
            fill={shellColor}
          />
          <path
            d="M324 104.6 L479 64.6 C508.826 69.902 533 101.06 533 134.2 L378 174.2 C378 141.06 353.826 109.902 324 104.6 Z"
            fill={url('roof')}
          />
          <path d="M378 174.2 L533 134.2 L533 234.2 L378 274.2 Z" fill={shellColor} />
          <path d="M378 174.2 L533 134.2 L533 234.2 L378 274.2 Z" fill={url('side')} />
          <path
            d="M324 104.6 C353.826 109.902 378 141.06 378 174.2 L378 274.2 L270 255"
            fill="none"
            stroke={trimColor}
            strokeWidth="6"
            strokeLinejoin="round"
          />
          <motion.path
            d={door}
            fill={shellColor}
            stroke={trimColor}
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <motion.path d={door} fill={url('door')} />
          <motion.path d={door} fill="#000000" style={{ opacity: doorShade }} />
          <motion.path
            d={doorInset}
            fill="none"
            stroke="#FFFFFF"
            strokeOpacity=".14"
            strokeWidth=".8"
          />
          <motion.path
            d={latch}
            fill={url('brass')}
            stroke="#6B593A"
            strokeWidth=".8"
            strokeLinejoin="round"
          />
          <motion.path
            d={flag}
            fill={flagColor}
            stroke="#59070E"
            strokeWidth=".9"
            strokeLinejoin="round"
          />
          <ellipse cx="470" cy="189" rx="5" ry="5.3" fill={trimColor} />
          <ellipse cx="470" cy="189" rx="3.1" ry="3.3" fill={url('brass')} />
        </>
      )}
    </svg>
  );
}

export function PostalDeliveryScene({
  active,
  boundsWidth,
  boundsHeight,
  onComplete,
}: {
  active: boolean;
  boundsWidth: number;
  boundsHeight: number;
  onComplete?: () => void;
}) {
  const prefersReducedMotion = useReducedMotion();
  const progress = useMotionValue(0);
  const completedRef = useRef(false);
  const uid = useId().replace(/:/g, '');

  useEffect(() => {
    if (!active) {
      completedRef.current = false;
      progress.set(0);
      return;
    }

    if (prefersReducedMotion) {
      progress.set(1.08);
      if (!completedRef.current) {
        completedRef.current = true;
        onComplete?.();
      }
      return;
    }

    completedRef.current = false;
    progress.set(0);
    const controls = animate(progress, 1.08, {
      duration: 3.1,
      ease: 'linear',
      onComplete: () => {
        if (!completedRef.current) {
          completedRef.current = true;
          onComplete?.();
        }
      },
    });

    return () => controls.stop();
  }, [active, onComplete, prefersReducedMotion, progress]);

  const width = Math.max(240, boundsWidth || 460);
  const heightVal = Math.max(220, boundsHeight || 290);

  const paperTransform = useTransform(progress, (v) => {
    if (v <= 0.46) {
      const q = computeEnvelopePose(v, width);
      return `translate3d(0,${q.y}px,0) rotate(${q.rotate}deg) scale(${q.scale}) perspective(1200px) rotateX(${q.rx}deg)`;
    }
    const t = smoothStep01(range01(v, 0.49, 0.6));
    const unit = width / 600;
    const depth = mixKeyframes(v, [0.735, 0.875], [-225, 90]);
    const h = Math.min(width * 0.54, 240);
    const a = lerpNum(0.62 * Math.cos(-Math.PI / 90), 0.15, t);
    const b = lerpNum(0.62 * Math.sin(-Math.PI / 90), 16 / 600, t);
    const c = lerpNum(-0.62 * Math.sin(-Math.PI / 90), (-100 * unit) / h, t);
    const d = lerpNum(0.62 * Math.cos(-Math.PI / 90), ((100 * 40) / 155 * unit) / h, t);
    const lift = 48 - 36 * smoothStep01(range01(depth, 20, 90));
    return `matrix(${a},${b},${c},${d},${t * (24 + depth) * unit},${t * (64.6 - lift - (depth * 40) / 155) * unit})`;
  });

  const envHeight = useTransform(progress, (v) =>
    mixKeyframes(v, [0, 0.1, 0.32], [heightVal, heightVal, Math.min(width * 0.54, 240)]),
  );
  const marginTop = useTransform(envHeight, (v) => -v / 2);
  const faceOpacity = useTransform(progress, [0, 0.08, 0.2, 1], [0, 0, 1, 1]);
  const cardOpacity = useTransform(progress, [0, 0.06, 0.16, 0.94, 0.97, 1], [0, 0, 1, 1, 0, 0]);
  const leftPath = useTransform(progress, (v) =>
    buildPostalSideFoldPath(mixKeyframes(v, [0, 0.13, 0.27], [110, 110, 0]), false),
  );
  const rightPath = useTransform(progress, (v) =>
    buildPostalSideFoldPath(mixKeyframes(v, [0, 0.16, 0.3], [-110, -110, 0]), true),
  );
  const topPath = useTransform(progress, (v) =>
    buildPostalTopFoldPath(mixKeyframes(v, [0, 0.23, 0.4], [178, 178, 0], softCurve01)),
  );
  const sealScale = useTransform(progress, (v) =>
    mixKeyframes(v, [0, 0.35, 0.405, 0.426, 0.46], [1.06, 1.06, 1, 0.985, 1], softCurve01),
  );
  const sealOpacity = useTransform(progress, (v) =>
    mixKeyframes(v, [0, 0.34, 0.4, 1], [0, 0, 1, 1], softCurve01),
  );
  const sealY = useTransform(progress, (v) =>
    mixKeyframes(v, [0, 0.35, 0.405, 0.426, 0.46], [-10, -10, 0, 0.7, 0], softCurve01),
  );
  const stageOpacity = useTransform(progress, (v) => 1 - smoothStep01(range01(v, 1.0, 1.07)));
  const mailboxOpacity = useTransform(progress, (v) => smoothStep01(range01(v, 0.56, 0.64)));

  if (!active || prefersReducedMotion) return null;

  return (
    <motion.div
      aria-hidden="true"
      data-testid="postal-delivery-scene"
      style={{ opacity: stageOpacity, perspective: 1200 }}
      className="pointer-events-none select-none absolute inset-0 z-20 flex items-center justify-center overflow-visible"
    >
      <motion.div
        style={{
          width,
          height: (width * 2) / 3,
          opacity: mailboxOpacity,
        }}
        className="relative"
      >
        <MailboxArtwork progress={progress} layer="back" />
      </motion.div>

      <motion.div
        style={{
          position: 'absolute',
          left: 0,
          top: '50%',
          width: '100%',
          height: envHeight,
          marginTop,
          transform: paperTransform,
          opacity: cardOpacity,
          background: '#FFFDFB',
          border: '1px solid rgba(42, 10, 12, 0.14)',
          borderRadius: 16,
          boxShadow: '0 22px 40px -14px rgba(42, 10, 12, 0.22)',
          transformOrigin: '50% 50%',
        }}
      >
        <motion.svg
          viewBox="0 0 1000 600"
          preserveAspectRatio="none"
          width="100%"
          height="100%"
          style={{ position: 'absolute', inset: 0, overflow: 'visible', opacity: faceOpacity }}
        >
          <defs>
            <linearGradient id={`p-pocket-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop stopColor="#2A0A0C" stopOpacity=".06" />
              <stop offset=".5" stopColor="#2A0A0C" stopOpacity="0" />
              <stop offset="1" stopColor="#2A0A0C" stopOpacity=".02" />
            </linearGradient>
          </defs>
          <rect width="1000" height="600" rx="22" fill="#FFFDFB" />
          <motion.path
            d={leftPath}
            fill="#FFFDFB"
            stroke="rgba(42,10,12,0.12)"
            strokeWidth=".8"
            vectorEffect="non-scaling-stroke"
          />
          <motion.path
            d={rightPath}
            fill="#FFFDFB"
            stroke="rgba(42,10,12,0.12)"
            strokeWidth=".8"
            vectorEffect="non-scaling-stroke"
          />
          <path
            d="M0 592 L0 586 L480 259 Q500 245 520 259 L1000 586 L1000 592 Q1000 600 992 600 L8 600 Q0 600 0 592Z"
            fill="#FFF8F5"
          />
          <path
            d="M0 592 L0 586 L480 259 Q500 245 520 259 L1000 586 L1000 592 Q1000 600 992 600 L8 600 Q0 600 0 592Z"
            fill={`url(#p-pocket-${uid})`}
          />
          <path
            d="M0 586 L480 259 Q500 245 520 259 L1000 586"
            fill="none"
            stroke="rgba(42,10,12,0.12)"
            strokeWidth=".8"
            vectorEffect="non-scaling-stroke"
          />
          <motion.path
            d={topPath}
            fill="#FFFDFB"
            stroke="rgba(42,10,12,0.14)"
            strokeWidth=".85"
            vectorEffect="non-scaling-stroke"
          />
        </motion.svg>

        <motion.div
          style={{
            position: 'absolute',
            left: '50%',
            top: '63%',
            marginLeft: -28,
            marginTop: -28,
            width: 56,
            height: 56,
            scale: sealScale,
            y: sealY,
            opacity: sealOpacity,
          }}
        >
          <WaxSeal size={56} color="#8B0D18" />
        </motion.div>
      </motion.div>

      <motion.div
        style={{
          position: 'absolute',
          width,
          height: (width * 2) / 3,
          opacity: mailboxOpacity,
        }}
        className="pointer-events-none"
      >
        <MailboxArtwork progress={progress} layer="front" />
      </motion.div>
    </motion.div>
  );
}

interface MotionSubmitButtonProps {
  status: DeliveryStatus;
  filled: boolean;
  ready: boolean;
  label?: string;
  pendingLabel?: string;
  successLabel?: string;
}

export function MotionSubmitButton({
  status,
  filled,
  ready,
  label = 'Send Message',
  pendingLabel = 'Sending...',
  successLabel = 'Thank you, message received.',
}: MotionSubmitButtonProps) {
  const prefersReducedMotion = useReducedMotion();
  const [engaged, setEngaged] = useState(false);

  const isPending = status === 'pending';
  const isSuccess = status === 'success';
  const activeLoop = (engaged || isPending) && !prefersReducedMotion && !isSuccess;

  return (
    <button
      type="submit"
      disabled={isPending}
      data-testid="contact-submit"
      data-cursor-tone="accent"
      data-delivery-status={status}
      onPointerEnter={(e) => {
        if (e.pointerType !== 'touch') setEngaged(true);
      }}
      onPointerLeave={() => setEngaged(false)}
      onFocus={() => setEngaged(true)}
      onBlur={() => setEngaged(false)}
      className="relative overflow-hidden inline-grid place-items-center h-[42px] rounded-full bg-gradient-to-b from-[#9B1622] to-[#7D0A14] px-5 text-[13.5px] font-semibold text-white shadow-[0_12px_24px_-10px_rgba(139,13,24,0.55)] transition-[filter,transform,opacity] duration-200 hover:brightness-110 active:scale-[0.985] disabled:opacity-75 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B0D18] focus-visible:ring-offset-2"
    >
      <motion.span
        initial={false}
        animate={{ opacity: isSuccess ? 0 : 1, y: isSuccess ? -6 : 0 }}
        transition={{ duration: prefersReducedMotion ? 0 : 0.2 }}
        className="[grid-area:1/1] inline-flex items-center justify-center gap-2"
      >
        <span>{isPending ? pendingLabel : label}</span>
        <PostalButtonIcon
          active={activeLoop}
          quiet={!!prefersReducedMotion}
          filled={filled}
          ready={ready}
          checked={isSuccess}
        />
      </motion.span>

      <motion.span
        aria-hidden={!isSuccess}
        initial={false}
        animate={{
          opacity: isSuccess ? 1 : 0,
          y: isSuccess ? 0 : 6,
          filter: isSuccess ? 'blur(0px)' : 'blur(1.5px)',
        }}
        transition={{
          duration: prefersReducedMotion ? 0 : isSuccess ? 0.55 : 0.2,
          ease: [0.25, 0.1, 0.25, 1],
        }}
        className={`[grid-area:1/1] inline-flex items-center justify-center gap-1.5 text-[13px] font-semibold text-white ${
          isSuccess ? 'pointer-events-auto' : 'pointer-events-none'
        }`}
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.3"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className="shrink-0"
        >
          <path d="M5 13l4 4L19 7" />
        </svg>
        <span>{successLabel}</span>
      </motion.span>
    </button>
  );
}
