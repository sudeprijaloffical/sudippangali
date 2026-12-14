import { useEffect, useRef } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react';

const WEBM_VIDEO_URL = `${import.meta.env.BASE_URL}assets/aistudio/hero_character.webm`;
const FALLBACK_VIDEO_URL =
  `${import.meta.env.BASE_URL}assets/aistudio/kling_20261202_VIDEO_animate_th_4796_0_7f301348.mov`;

export function BackgroundVideo() {
  const prefersReducedMotion = useReducedMotion();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const desiredTimeRef = useRef(0);
  const smoothedTimeRef = useRef(0);
  const isSeekingRef = useRef(false);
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
    if (!video || !Number.isFinite(video.duration) || video.duration <= 0) return;
    if (video.readyState < 2 || isSeekingRef.current) return;

    if (Math.abs(video.currentTime - smoothedTimeRef.current) > 0.025) {
      isSeekingRef.current = true;
      try {
        video.currentTime = smoothedTimeRef.current;
      } catch {
        isSeekingRef.current = false;
      }
    }
  };

  useEffect(() => {
    let active = true;

    const scheduleSeekTick = () => {
      if (!active || rafIdRef.current !== null) return;
      rafIdRef.current = window.requestAnimationFrame(tick);
    };

    const tick = () => {
      rafIdRef.current = null;
      if (!active) return;

      const diff = desiredTimeRef.current - smoothedTimeRef.current;
      if (Math.abs(diff) > 0.015) {
        smoothedTimeRef.current += diff * 0.28;
        flushSeekQueue();
        scheduleSeekTick();
      } else {
        smoothedTimeRef.current = desiredTimeRef.current;
        flushSeekQueue();
      }
    };

    const handleMouseMove = (event: MouseEvent) => {
      const video = videoRef.current;
      const wrapper = wrapperRef.current;
      if (!video || !wrapper) return;

      const rect = wrapper.getBoundingClientRect();
      const insideVideo =
        event.clientX >= rect.left &&
        event.clientX <= rect.right &&
        event.clientY >= rect.top &&
        event.clientY <= rect.bottom;

      if (!insideVideo) return;

      if (!prefersReducedMotion) {
        const normX = (event.clientX - rect.left) / Math.max(rect.width, 1) - 0.5;
        const normY = (event.clientY - rect.top) / Math.max(rect.height, 1) - 0.5;
        rawParallaxX.set(normX * -14);
        rawParallaxY.set(normY * -8);
        rawRotateY.set(normX * 7);
        rawRotateX.set(normY * -5);
      }

      if (!Number.isFinite(video.duration) || video.duration <= 0) return;

      // The cursor's horizontal position over the video selects the matching frame.
      const progress = Math.min(1, Math.max(0, (event.clientX - rect.left) / Math.max(rect.width, 1)));
      const safeDuration = Math.max(0, video.duration - 0.05);
      desiredTimeRef.current = progress * safeDuration;
      scheduleSeekTick();
    };

    const handleMouseLeave = () => {
      rawParallaxX.set(0);
      rawParallaxY.set(0);
      rawRotateX.set(0);
      rawRotateY.set(0);
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('blur', handleMouseLeave);

    const touchQuery = window.matchMedia('(pointer: coarse)');
    const videoEl = videoRef.current;
    if (touchQuery.matches && videoEl && !prefersReducedMotion) {
      videoEl.loop = true;
      const playPromise = videoEl.play();
      if (playPromise && typeof playPromise.catch === 'function') playPromise.catch(() => {});
    }

    return () => {
      active = false;
      if (rafIdRef.current !== null) {
        window.cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('blur', handleMouseLeave);
    };
  }, [prefersReducedMotion, rawParallaxX, rawParallaxY, rawRotateX, rawRotateY]);

  const handleSeeked = () => {
    isSeekingRef.current = false;
    flushSeekQueue();
  };

  const handleLoadedMetadata = () => {
    const video = videoRef.current;
    if (!video || !Number.isFinite(video.duration) || video.duration <= 0) return;
    desiredTimeRef.current = Math.min(desiredTimeRef.current, Math.max(0, video.duration - 0.05));
    smoothedTimeRef.current = desiredTimeRef.current;
  };

  return (
    <motion.div
      ref={wrapperRef}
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
          onLoadedMetadata={handleLoadedMetadata}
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
