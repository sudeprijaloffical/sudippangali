import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react';
import { clampPupilSize, computePupilOffset } from '../utils/eyeFollow';

interface EyeFollowButtonProps {
  label: string;
  onClick: () => void;
  testId?: string;
  className?: string;
}

export function EyeFollowButton({
  label,
  onClick,
  testId = 'primary-explore-cta',
  className = '',
}: EyeFollowButtonProps) {
  const prefersReducedMotion = useReducedMotion();
  const eyesRef = useRef<HTMLDivElement | null>(null);
  const [isCompact, setIsCompact] = useState(false);
  const [isBlinking, setIsBlinking] = useState(false);

  const eyeSize = isCompact ? 26 : 30;
  const pupilSize = clampPupilSize(isCompact ? 8 : 9, eyeSize);
  const eyeSpacing = 3;
  const trackingRange = 88;

  const rawLeftX = useMotionValue(0);
  const rawLeftY = useMotionValue(0);
  const rawRightX = useMotionValue(0);
  const rawRightY = useMotionValue(0);

  const springConfig = { stiffness: 170, damping: 20, mass: 0.45 };
  const leftX = useSpring(rawLeftX, springConfig);
  const leftY = useSpring(rawLeftY, springConfig);
  const rightX = useSpring(rawRightX, springConfig);
  const rightY = useSpring(rawRightY, springConfig);

  const centerEyes = useCallback(() => {
    rawLeftX.set(0);
    rawLeftY.set(0);
    rawRightX.set(0);
    rawRightY.set(0);
  }, [rawLeftX, rawLeftY, rawRightX, rawRightY]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const media = window.matchMedia('(max-width: 639px)');
    const sync = () => setIsCompact(media.matches);
    sync();
    media.addEventListener('change', sync);
    return () => media.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    if (prefersReducedMotion) {
      centerEyes();
      return;
    }

    const handleMouseMove = (event: MouseEvent) => {
      if (
        event.clientX <= 0 ||
        event.clientY <= 0 ||
        event.clientX >= window.innerWidth ||
        event.clientY >= window.innerHeight
      ) {
        centerEyes();
        return;
      }

      const container = eyesRef.current;
      if (!container) return;
      const rect = container.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const mouseX = event.clientX - centerX;
      const mouseY = event.clientY - centerY;
      const eyeOffset = (eyeSize + eyeSpacing) / 2;

      const leftPos = computePupilOffset({
        mouseX,
        mouseY,
        eyeOffsetX: -eyeOffset,
        eyeSize,
        pupilSize,
        trackingRange,
      });
      const rightPos = computePupilOffset({
        mouseX,
        mouseY,
        eyeOffsetX: eyeOffset,
        eyeSize,
        pupilSize,
        trackingRange,
      });

      rawLeftX.set(leftPos.x);
      rawLeftY.set(leftPos.y);
      rawRightX.set(rightPos.x);
      rawRightY.set(rightPos.y);
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        centerEyes();
      }
    };

    const handleMouseOut = (event: MouseEvent) => {
      if (!event.relatedTarget) {
        centerEyes();
      }
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('blur', centerEyes);
    window.addEventListener('mouseout', handleMouseOut);
    document.addEventListener('mouseleave', centerEyes);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('blur', centerEyes);
      window.removeEventListener('mouseout', handleMouseOut);
      document.removeEventListener('mouseleave', centerEyes);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [
    centerEyes,
    eyeSize,
    eyeSpacing,
    prefersReducedMotion,
    pupilSize,
    rawLeftX,
    rawLeftY,
    rawRightX,
    rawRightY,
  ]);

  useEffect(() => {
    if (prefersReducedMotion) return;
    let blinkResetTimeout: number | null = null;
    const interval = window.setInterval(() => {
      setIsBlinking(true);
      blinkResetTimeout = window.setTimeout(() => {
        setIsBlinking(false);
      }, 170);
    }, 3200);

    return () => {
      window.clearInterval(interval);
      if (blinkResetTimeout !== null) {
        window.clearTimeout(blinkResetTimeout);
      }
    };
  }, [prefersReducedMotion]);

  return (
    <motion.button
      type="button"
      onClick={onClick}
      data-testid={testId}
      data-cursor-tone="accent"
      whileHover={prefersReducedMotion ? undefined : { y: -1.5 }}
      whileTap={prefersReducedMotion ? undefined : { scale: 0.985 }}
      className={`group inline-flex items-center justify-between gap-2 sm:gap-2.5 h-10 sm:h-[42px] rounded-full bg-gradient-to-b from-[#9B1622] to-[#7D0A14] pl-3.5 pr-[6px] sm:pl-4 sm:pr-[6px] text-[12.5px] sm:text-[14px] font-semibold tracking-[-0.01em] text-white shadow-[0_12px_24px_-10px_rgba(139,13,24,0.52),0_4px_10px_-3px_rgba(42,10,12,0.16)] transition-[filter,box-shadow] duration-200 hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B0D18] focus-visible:ring-offset-2 whitespace-nowrap shrink-0 cursor-pointer ${className}`}
    >
      <span>{label}</span>

      <span
        ref={eyesRef}
        aria-hidden="true"
        data-testid="explore-follow-eyes"
        className="inline-flex items-center justify-center gap-[3px] h-[26px] sm:h-[30px] w-[55px] sm:w-[63px] shrink-0 overflow-visible select-none"
      >
        <span className="inline-flex h-[26px] w-[26px] sm:h-[30px] sm:w-[30px] items-center justify-center rounded-full overflow-hidden">
          <motion.span
            animate={{ scaleY: isBlinking ? 0.25 : 1 }}
            transition={{ duration: 0.1, ease: 'easeInOut' }}
            className="relative inline-flex h-full w-full items-center justify-center rounded-full bg-white shadow-[inset_0_1px_2px_rgba(42,10,12,0.12)] origin-center"
          >
            <motion.span
              data-testid="eye-pupil-left"
              style={{
                x: leftX,
                y: leftY,
              }}
              animate={{ opacity: isBlinking ? 0 : 1 }}
              transition={{ duration: 0.08 }}
              className="h-2 w-2 sm:h-[9px] sm:w-[9px] rounded-full bg-[#180709]"
            />
          </motion.span>
        </span>

        <span className="inline-flex h-[26px] w-[26px] sm:h-[30px] sm:w-[30px] items-center justify-center rounded-full overflow-hidden">
          <motion.span
            animate={{ scaleY: isBlinking ? 0.25 : 1 }}
            transition={{ duration: 0.1, ease: 'easeInOut' }}
            className="relative inline-flex h-full w-full items-center justify-center rounded-full bg-white shadow-[inset_0_1px_2px_rgba(42,10,12,0.12)] origin-center"
          >
            <motion.span
              data-testid="eye-pupil-right"
              style={{
                x: rightX,
                y: rightY,
              }}
              animate={{ opacity: isBlinking ? 0 : 1 }}
              transition={{ duration: 0.08 }}
              className="h-2 w-2 sm:h-[9px] sm:w-[9px] rounded-full bg-[#180709]"
            />
          </motion.span>
        </span>
      </span>
    </motion.button>
  );
}
