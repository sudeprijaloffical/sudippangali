import { useEffect, useRef } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react';
import { computeScrubTargetTime, SCRUB_SENSITIVITY } from '../utils/videoScrub';

const WEBM_VIDEO_URL = `${import.meta.env.BASE_URL}assets/aistudio/hero_character.webm`;
const FALLBACK_VIDEO_URL =
  `${import.meta.env.BASE_URL}assets/aistudio/kling_20261202_VIDEO_animate_th_4796_0_7f301348.mov`;

export function BackgroundVideo() {
  const prefersReducedMotion = useReducedMotion();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const prevXRef = useRef<number | null>(null);
  const desiredTimeRef = useRef<number>(0);
  const smoothedTimeRef = useRef<number>(0);
  const isSeekingRef = useRef<boolean>(false);
  const rafIdRef = useRef<number | null>(null);

  const rawParallaxX = useMotionValue(0);
  const rawParallaxY = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const rawRotateX = useMotionValue(0);

  const parallaxX = useSpring(rawParallaxX, { stiffness: 75, damping: 24, mass: 0.8 });
  const parallaxY = useSpring(rawParallaxY, { stiffness: 75, damping: 24, mass: 0.8 });
  const rotateY = useSpring(rawRotateY, { stiffness: 90, damping: 24, mass: 0.7 });
  const rotateX = useSpring(rawRotateX, { stiffness: 90, damping: 24, mass: 0.7 });

  const flushSeekQueue = () => {
    const video = videoRef.current;
    if (!video || !Number.isFinite(video.duration) || video.duration <= 0) {
      return;
    }
    if (video.readyState < 1 || isSeekingRef.current) {
      return;
    }
    if (Math.abs(video.currentTime - smoothedTimeRef.current) > 0.008) {
      isSeekingRef.current = true;
      video.currentTime = smoothedTimeRef.current;
    }
  };

  useEffect(() => {
    let active = true;

    // On-demand TypeScript rAF loop: runs only while catching up to cursor delta and stops cleanly at rest
    const scheduleSeekTick = () => {
      if (!active || rafIdRef.current !== null) return;
      rafIdRef.current = window.requestAnimationFrame(tick);
    };

    const tick = () => {
      rafIdRef.current = null;
      if (!active) return;

      const diff = desiredTimeRef.current - smoothedTimeRef.current;
      if (Math.abs(diff) > 0.002) {
        smoothedTimeRef.current += diff * 0.24;
        flushSeekQueue();
        scheduleSeekTick();
      } else if (smoothedTimeRef.current !== desiredTimeRef.current) {
        smoothedTimeRef.current = desiredTimeRef.current;
        flushSeekQueue();
      }
    };

    const handleMouseMove = (event: MouseEvent) => {
      const video = videoRef.current;
      const currentX = event.clientX;
      const currentY = event.clientY;

      if (!prefersReducedMotion) {
        const normX = window.innerWidth > 0 ? currentX / window.innerWidth - 0.5 : 0;
        const normY = window.innerHeight > 0 ? currentY / window.innerHeight - 0.5 : 0;
        rawParallaxX.set(normX * -14);
        rawParallaxY.set(normY * -8);
        rawRotateY.set(normX * 7);
        rawRotateX.set(normY * -5);
      }

      if (prevXRef.current === null) {
        prevXRef.current = currentX;
        return;
      }

      const delta = currentX - prevXRef.current;
      prevXRef.current = currentX;

      if (!video || !Number.isFinite(video.duration) || video.duration <= 0) {
        return;
      }

      desiredTimeRef.current = computeScrubTargetTime({
        currentTargetTime: desiredTimeRef.current,
        deltaX: delta,
        viewportWidth: window.innerWidth,
        duration: video.duration,
        sensitivity: SCRUB_SENSITIVITY,
      });
      scheduleSeekTick();
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    const touchQuery = window.matchMedia('(pointer: coarse)');
    const videoEl = videoRef.current;
    if (touchQuery.matches && videoEl && !prefersReducedMotion) {
      videoEl.loop = true;
      const p = videoEl.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    }

    return () => {
      active = false;
      if (rafIdRef.current !== null) {
        window.cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, [prefersReducedMotion, rawParallaxX, rawParallaxY, rawRotateX, rawRotateY]);

  const handleSeeked = () => {
    isSeekingRef.current = false;
    flushSeekQueue();
  };

  return (
    <motion.div
      aria-hidden="true"
      initial={{ opacity: 0, scale: 0.985 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
      style={{ perspective: '1200px' }}
      className="relative mx-auto w-[92%] sm:w-[88%] md:mx-0 md:w-[58%] lg:w-[55%] h-[225px] sm:h-[310px] md:absolute md:inset-y-0 md:right-0 md:h-full overflow-hidden pointer-events-none select-none z-10 character-video-mask"
    >
      <motion.div
        style={{
          x: parallaxX,
          y: parallaxY,
          rotateX: prefersReducedMotion ? 0 : rotateX,
          rotateY: prefersReducedMotion ? 0 : rotateY,
        }}
        className="absolute -inset-4 preserve-3d"
      >
        <video
          ref={videoRef}
          muted
          playsInline
          preload="auto"
          onSeeked={handleSeeked}
          aria-hidden="true"
          data-testid="background-video"
          className="w-full h-full object-cover character-video-frame"
        >
          <source src={WEBM_VIDEO_URL} type="video/webm" />
          <source src={FALLBACK_VIDEO_URL} />
        </video>
      </motion.div>
    </motion.div>
  );
}
