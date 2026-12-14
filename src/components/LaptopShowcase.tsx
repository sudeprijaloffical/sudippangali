import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';
import { ArrowUp, RotateCcw } from 'lucide-react';
import {
  computeDivePlaybackRate,
  computeLaptopPose,
  FRAME_HEIGHT,
  FRAME_WIDTH,
  LAPTOP_ASSETS,
  TRANS_END_TIME_SEC,
  TRANS_START_TIME_SEC,
  type LaptopPoseResult,
} from '../utils/laptopPose';
import { createLaptopVideoRenderer, type LaptopVideoRenderer } from '../utils/laptopShader';
import { clampScroll, normalizeWheelDelta, stepSmoothScroll } from '../utils/smoothScroll';
import { MANDALA_ORNAMENT_SRC } from '../config/portfolio';
import { DrakoPortfolio } from './drako/DrakoPortfolio';

type ShowcasePhase = 'idle' | 'diving' | 'active';

interface LaptopShowcaseProps {
  onBackToIntro: () => void;
  onRequestContact: () => void;
}

export function LaptopShowcase({ onBackToIntro, onRequestContact }: LaptopShowcaseProps) {
  const prefersReducedMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const diveShellRef = useRef<HTMLDivElement | null>(null);
  const transVideoRef = useRef<HTMLVideoElement | null>(null);
  const glCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const glRendererRef = useRef<LaptopVideoRenderer | null>(null);
  const drakoScrollRef = useRef<HTMLDivElement | null>(null);

  const [phase, setPhase] = useState<ShowcasePhase>('idle');
  const [busy, setBusy] = useState<boolean>(false);
  const [transSrc, setTransSrc] = useState<string>(LAPTOP_ASSETS.transVideo);
  const [transReady, setTransReady] = useState<boolean>(false);
  const [glReady, setGlReady] = useState<boolean>(false);
  const [pose, setPose] = useState<LaptopPoseResult>(() =>
    typeof window !== 'undefined'
      ? computeLaptopPose({ width: window.innerWidth, height: window.innerHeight })
      : computeLaptopPose({ width: 1440, height: 900 }),
  );

  const hasAutoTriggeredRef = useRef<boolean>(false);
  const busyRef = useRef<boolean>(false);
  const phaseRef = useRef<ShowcasePhase>('idle');
  const transReadyRef = useRef<boolean>(false);
  const timersRef = useRef<number[]>([]);
  const diveRafRef = useRef<number | null>(null);
  const scrollRafRef = useRef<number | null>(null);
  const currentScrollRef = useRef<number>(0);
  const targetScrollRef = useRef<number>(0);

  // Scroll-linked smooth glide as the showcase enters viewport
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'start start'],
  });
  const smoothScroll = useSpring(scrollYProgress, { stiffness: 120, damping: 24, mass: 0.6 });
  const scrollScale = useTransform(smoothScroll, [0, 1], [0.92, 1]);
  const scrollYOffset = useTransform(smoothScroll, [0, 1], [32, 0]);

  const registerTimer = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  const cancelDiveRaf = useCallback(() => {
    if (diveRafRef.current !== null) {
      cancelAnimationFrame(diveRafRef.current);
      diveRafRef.current = null;
    }
  }, []);

  const cancelScrollRaf = useCallback(() => {
    if (scrollRafRef.current !== null) {
      cancelAnimationFrame(scrollRafRef.current);
      scrollRafRef.current = null;
    }
  }, []);

  const startScrollAnimation = useCallback(() => {
    if (scrollRafRef.current !== null) return;
    const step = () => {
      scrollRafRef.current = null;
      const el = drakoScrollRef.current;
      if (!el) return;
      const { next, settled } = stepSmoothScroll(
        currentScrollRef.current,
        targetScrollRef.current,
        0.14,
      );
      currentScrollRef.current = next;
      el.scrollTop = next;
      if (!settled) {
        scrollRafRef.current = requestAnimationFrame(step);
      }
    };
    scrollRafRef.current = requestAnimationFrame(step);
  }, []);

  const scrollLaptopTo = useCallback(
    (targetY: number) => {
      const el = drakoScrollRef.current;
      if (!el) return;
      const maxScroll = Math.max(0, el.scrollHeight - el.clientHeight);
      if (scrollRafRef.current === null) {
        currentScrollRef.current = el.scrollTop;
      }
      targetScrollRef.current = clampScroll(targetY, maxScroll);
      startScrollAnimation();
    },
    [startScrollAnimation],
  );

  const resetLaptopScrollImmediate = useCallback(() => {
    cancelScrollRaf();
    currentScrollRef.current = 0;
    targetScrollRef.current = 0;
    if (drakoScrollRef.current) {
      drakoScrollRef.current.scrollTop = 0;
    }
  }, [cancelScrollRaf]);

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  useEffect(() => {
    transReadyRef.current = transReady;
  }, [transReady]);

  const drawTransFrame = useCallback(() => {
    const renderer = glRendererRef.current;
    const vid = transVideoRef.current;
    if (renderer && vid) {
      renderer.drawFrame(vid);
    }
  }, []);

  // Initialize GPU WebGL/GLSL chroma-key shader once; fall back to SVG filter if WebGL is unavailable
  useEffect(() => {
    const canvas = glCanvasRef.current;
    if (!canvas) return;
    const renderer = createLaptopVideoRenderer(canvas);
    if (!renderer) {
      setGlReady(false);
      return;
    }
    glRendererRef.current = renderer;
    setGlReady(true);
    return () => {
      renderer.dispose();
      glRendererRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (glReady && transReady) {
      drawTransFrame();
    }
  }, [glReady, transReady, drawTransFrame]);

  // Preload transition video into a Blob URL so seeking at t=2.56s is frame-instant
  useEffect(() => {
    let active = true;
    let objectUrl: string | null = null;
    const controller = new AbortController();

    fetch(LAPTOP_ASSETS.transVideo, { signal: controller.signal, mode: 'cors' })
      .then((res) => {
        if (!res.ok) throw new Error('trans fetch failed');
        return res.blob();
      })
      .then((blob) => {
        if (!active) return;
        objectUrl = URL.createObjectURL(blob);
        setTransSrc(objectUrl);
      })
      .catch(() => {
        // Keep direct URL fallback if fetch/abort occurs
      });

    return () => {
      active = false;
      controller.abort();
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, []);

  const setBusyState = useCallback((nextBusy: boolean) => {
    busyRef.current = nextBusy;
    setBusy(nextBusy);
  }, []);

  const updatePose = useCallback(() => {
    const nextPose = computeLaptopPose({
      width: window.innerWidth,
      height: window.innerHeight,
      ticketHeight: 0,
      descHeight: 0,
    });
    setPose(nextPose);

    const stage = sectionRef.current;
    if (stage) {
      stage.style.setProperty('--u', `${nextPose.unit}px`);
    }
  }, []);

  useLayoutEffect(() => {
    updatePose();
    const handleResize = () => updatePose();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [updatePose, phase]);

  const finishLanding = useCallback(() => {
    cancelDiveRaf();
    if (transVideoRef.current) {
      transVideoRef.current.pause();
    }
    setPhase('active');
    registerTimer(() => {
      setBusyState(false);
    }, 260);
  }, [cancelDiveRaf, registerTimer, setBusyState]);

  const playDiveSequence = useCallback(() => {
    if (busyRef.current) return;
    clearTimers();
    cancelDiveRaf();
    setBusyState(true);
    setPhase('diving');

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const vid = transVideoRef.current;

    if (prefersReduced) {
      registerTimer(finishLanding, 40);
      return;
    }

    if (vid && (transReadyRef.current || vid.readyState >= 2)) {
      let settled = false;
      const settle = () => {
        if (settled) return;
        settled = true;
        cancelDiveRaf();
        clearTimers();
        vid.removeEventListener('ended', settle);
        finishLanding();
      };

      try {
        vid.currentTime = TRANS_START_TIME_SEC;
      } catch {
        // Ignore brief seek errors
      }
      vid.playbackRate = computeDivePlaybackRate(0);
      vid.addEventListener('ended', settle, { once: true });

      const playPromise = vid.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(settle);
      }

      const step = () => {
        if (settled || !vid) return;
        glRendererRef.current?.drawFrame(vid);
        const dur =
          Number.isFinite(vid.duration) && vid.duration > TRANS_START_TIME_SEC
            ? Math.min(vid.duration, TRANS_END_TIME_SEC)
            : TRANS_END_TIME_SEC;
        const span = Math.max(0.5, dur - TRANS_START_TIME_SEC);
        const progress = Math.max(
          0,
          Math.min(1, (vid.currentTime - TRANS_START_TIME_SEC) / span),
        );
        vid.playbackRate = computeDivePlaybackRate(progress);

        if (vid.ended || progress >= 0.985) {
          settle();
          return;
        }
        diveRafRef.current = requestAnimationFrame(step);
      };
      glRendererRef.current?.drawFrame(vid);
      diveRafRef.current = requestAnimationFrame(step);

      registerTimer(settle, 1650);
      return;
    }

    const shell = diveShellRef.current;
    if (shell) {
      shell.getAnimations().forEach((a) => a.cancel());
      shell.animate(
        [
          {
            transform: 'perspective(1600px) translate3d(0, 52px, -160px) rotateX(10deg) scale(0.84)',
            opacity: 0.35,
          },
          {
            transform: 'perspective(1600px) translate3d(0, -4px, 0) rotateX(-1deg) scale(1.01)',
            opacity: 1,
            offset: 0.72,
          },
          {
            transform: 'perspective(1600px) translate3d(0, 0, 0) rotateX(0deg) scale(1)',
            opacity: 1,
          },
        ],
        {
          duration: 880,
          easing: 'cubic-bezier(.16,1,.3,1)',
          fill: 'forwards',
        },
      );
    }

    registerTimer(finishLanding, 740);
  }, [cancelDiveRaf, clearTimers, finishLanding, registerTimer, setBusyState]);

  const handleTransLoadedData = useCallback(() => {
    const vid = transVideoRef.current;
    if (!vid) return;
    if (phaseRef.current === 'idle') {
      try {
        vid.currentTime = TRANS_START_TIME_SEC;
      } catch {
        // Ignore
      }
    }
    drawTransFrame();
    setTransReady(true);
  }, [drawTransFrame]);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry && entry.isIntersecting && !hasAutoTriggeredRef.current) {
          hasAutoTriggeredRef.current = true;
          playDiveSequence();
        }
      },
      { threshold: 0.22 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [playDiveSequence]);

  useEffect(() => {
    const handleScrollReset = () => {
      if (busyRef.current) return;
      if (window.scrollY < window.innerHeight * 0.18 && hasAutoTriggeredRef.current) {
        hasAutoTriggeredRef.current = false;
        resetLaptopScrollImmediate();
        const vid = transVideoRef.current;
        if (vid) {
          vid.pause();
          try {
            vid.currentTime = TRANS_START_TIME_SEC;
          } catch {
            // Ignore
          }
        }
        setPhase('idle');
      }
    };

    window.addEventListener('scroll', handleScrollReset, { passive: true });
    return () => window.removeEventListener('scroll', handleScrollReset);
  }, [resetLaptopScrollImmediate]);

  // Smooth inertial mouse-wheel & trackpad scrolling inside the embedded laptop site
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || phase !== 'active') return;

    const handleWheel = (event: WheelEvent) => {
      const el = drakoScrollRef.current;
      if (!el) return;
      const maxScroll = Math.max(0, el.scrollHeight - el.clientHeight);
      if (maxScroll <= 0) return;

      const delta = normalizeWheelDelta(event.deltaY, event.deltaMode, el.clientHeight);
      if (Math.abs(delta) < 0.01) return;

      const current = el.scrollTop;
      const target = targetScrollRef.current;

      if (delta > 0 && (target < maxScroll - 0.5 || current < maxScroll - 0.5)) {
        event.preventDefault();
        if (scrollRafRef.current === null) {
          currentScrollRef.current = current;
          targetScrollRef.current = current;
        }
        targetScrollRef.current = clampScroll(targetScrollRef.current + delta, maxScroll);
        startScrollAnimation();
        return;
      }

      if (delta < 0 && (target > 0.5 || current > 0.5)) {
        event.preventDefault();
        if (scrollRafRef.current === null) {
          currentScrollRef.current = current;
          targetScrollRef.current = current;
        }
        targetScrollRef.current = clampScroll(targetScrollRef.current + delta, maxScroll);
        startScrollAnimation();
      }
    };

    stage.addEventListener('wheel', handleWheel, { passive: false });
    return () => stage.removeEventListener('wheel', handleWheel);
  }, [phase, startScrollAnimation]);

  useEffect(() => {
    return () => {
      clearTimers();
      cancelDiveRaf();
      cancelScrollRaf();
    };
  }, [cancelDiveRaf, cancelScrollRaf, clearTimers]);

  const showTransVideo =
    !prefersReducedMotion && transReady && (phase === 'diving' || phase === 'idle');
  const showCasePlate = phase === 'active' || prefersReducedMotion || !transReady;

  return (
    <section
      id="laptop-showcase"
      ref={sectionRef}
      data-phase={phase}
      data-gl={glReady ? 'webgl' : 'svg'}
      aria-label="Interactive Silver Laptop Showcase"
      className="portfolio-bg-gradient relative h-[122vh] w-full text-[#2A0A0C] select-none"
    >
      <svg width="0" height="0" className="absolute pointer-events-none" aria-hidden="true">
        <defs>
          {!glReady && (
            <filter
              id="laptop-chroma-key"
              colorInterpolationFilters="sRGB"
              x="-10%"
              y="-10%"
              width="120%"
              height="120%"
            >
              <feColorMatrix
                in="SourceGraphic"
                type="matrix"
                values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  14 -28 14 0 1.62"
                result="matte"
              />
              <feColorMatrix in="SourceGraphic" type="saturate" values="0.04" result="neutral" />
              <feComponentTransfer in="neutral" result="silver">
                <feFuncR type="linear" slope="1.05" intercept="-0.005" />
                <feFuncG type="linear" slope="1.05" intercept="-0.005" />
                <feFuncB type="linear" slope="1.05" intercept="-0.005" />
              </feComponentTransfer>
              <feComposite in="silver" in2="matte" operator="in" result="cutout" />
              <feDropShadow
                in="cutout"
                dx="0"
                dy="20"
                stdDeviation="18"
                floodColor="#2A0A0C"
                floodOpacity="0.14"
              />
            </filter>
          )}
          <clipPath id="laptop-chassis-clip" clipPathUnits="userSpaceOnUse">
            <path d="M 253,106 Q 253,83 276,83 L 1164,83 Q 1187,83 1187,106 L 1187,727 L 1278,727 Q 1283,727 1282,736 L 1280,749 Q 1277,761 1252,761 L 188,761 Q 163,761 160,749 L 158,736 Q 157,727 162,727 L 253,727 Z" />
          </clipPath>
        </defs>
      </svg>

      <div
        ref={stageRef}
        className={`laptop-stage sticky top-0 h-screen w-full overflow-hidden ${
          phase === 'active' ? 'is-case' : ''
        }`}
      >
        <img
          src={MANDALA_ORNAMENT_SRC}
          alt=""
          aria-hidden="true"
          data-testid="laptop-mandala-left"
          decoding="async"
          style={{
            filter: 'url(#mandala-burgundy)',
            WebkitMaskImage:
              'radial-gradient(circle at center, rgba(0,0,0,0.96) 54%, rgba(0,0,0,0.55) 70%, transparent 80%)',
            maskImage:
              'radial-gradient(circle at center, rgba(0,0,0,0.96) 54%, rgba(0,0,0,0.55) 70%, transparent 80%)',
          }}
          className="mandala-spin-cw pointer-events-none select-none absolute top-1/2 -mt-[88px] sm:-mt-[98px] md:-mt-[105px] -left-[24px] sm:-left-[16px] md:-left-[10px] w-[175px] sm:w-[195px] md:w-[210px] aspect-square object-contain z-[1] opacity-[0.26]"
        />

        <img
          src={MANDALA_ORNAMENT_SRC}
          alt=""
          aria-hidden="true"
          data-testid="laptop-mandala-right"
          decoding="async"
          style={{
            filter: 'url(#mandala-burgundy)',
            WebkitMaskImage:
              'radial-gradient(circle at center, rgba(0,0,0,0.96) 54%, rgba(0,0,0,0.55) 70%, transparent 80%)',
            maskImage:
              'radial-gradient(circle at center, rgba(0,0,0,0.96) 54%, rgba(0,0,0,0.55) 70%, transparent 80%)',
          }}
          className="mandala-spin-ccw pointer-events-none select-none absolute top-1/2 -mt-[88px] sm:-mt-[98px] md:-mt-[105px] -right-[24px] sm:-right-[16px] md:-right-[10px] w-[175px] sm:w-[195px] md:w-[210px] aspect-square object-contain z-[1] opacity-[0.26]"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
        >
          <div className="relative flex items-center justify-center h-[340px] w-[340px] sm:h-[480px] sm:w-[480px] md:h-[740px] md:w-[740px]">
            <div className="absolute inset-0 rounded-full border border-white/85 opacity-75 shadow-[0_0_96px_rgba(255,255,255,0.9)]" />
            <div className="hidden md:block absolute h-[580px] w-[580px] rounded-full border border-[#992B2E]/[0.08]" />
          </div>
        </div>

        <div
          className="laptop-frame"
          style={{
            width: `${FRAME_WIDTH}px`,
            height: `${FRAME_HEIGHT}px`,
            transform: `translate3d(${pose.x}px, ${pose.y}px, 0) scale(${pose.scale})`,
            transformOrigin: '0 0',
          }}
        >
          <motion.div
            style={{
              width: `${FRAME_WIDTH}px`,
              height: `${FRAME_HEIGHT}px`,
              transformOrigin: '50% 58%',
              y: prefersReducedMotion ? 0 : scrollYOffset,
              scale: prefersReducedMotion ? 1 : scrollScale,
            }}
          >
            <div ref={diveShellRef} className="laptop-dive-shell">
              <div
                className="laptop-chassis-wrap"
                style={{ opacity: showCasePlate ? 1 : 0 }}
              >
                <div className="laptop-chassis-clipped">
                  <img
                    src={LAPTOP_ASSETS.casePlate}
                    alt="Silver laptop centered in studio showcase"
                    decoding="async"
                    className="laptop-plate"
                  />
                </div>
              </div>

              <canvas
                ref={glCanvasRef}
                width={1280}
                height={720}
                data-testid="laptop-dive-canvas"
                aria-hidden="true"
                className="laptop-trans-canvas"
                style={{ opacity: glReady && showTransVideo ? 1 : 0 }}
              />

              <video
                ref={transVideoRef}
                src={transSrc}
                muted
                playsInline
                preload="auto"
                crossOrigin="anonymous"
                onLoadedData={handleTransLoadedData}
                onSeeked={drawTransFrame}
                aria-hidden="true"
                data-testid="laptop-dive-video"
                className={glReady ? 'laptop-trans-source' : 'laptop-trans'}
                style={glReady ? undefined : { opacity: showTransVideo ? 1 : 0 }}
              />

              {/* Interactive scrollable Drako 3D Portfolio website rendered inside the silver MacBook */}
              <div
                ref={drakoScrollRef}
                onScroll={() => {
                  const el = drakoScrollRef.current;
                  if (!el || scrollRafRef.current !== null) return;
                  currentScrollRef.current = el.scrollTop;
                  targetScrollRef.current = el.scrollTop;
                }}
                className="laptop-screen"
                data-testid="laptop-clean-screen"
                style={{
                  opacity: phase === 'active' ? 1 : 0,
                  pointerEvents: phase === 'active' ? 'auto' : 'none',
                }}
              >
                <DrakoPortfolio
                  scrollContainerRef={drakoScrollRef}
                  onScrollToTarget={scrollLaptopTo}
                  onRequestContact={onRequestContact}
                />
              </div>

              <div
                aria-hidden="true"
                className="laptop-screen-glare"
                style={{ opacity: phase === 'active' ? 1 : 0 }}
              />
            </div>
          </motion.div>
        </div>

        <div className="showcase-ui">
          <div className="showcase-topbar">
            <button
              type="button"
              onClick={onBackToIntro}
              data-testid="back-to-intro"
              className="showcase-tag portfolio-glass-pill inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <ArrowUp className="h-3.5 w-3.5 text-[#992B2E]" aria-hidden="true" />
              <span>Back to Intro</span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (busy) return;
                resetLaptopScrollImmediate();
                hasAutoTriggeredRef.current = true;
                playDiveSequence();
              }}
              data-testid="replay-dive"
              className="showcase-tag portfolio-glass-pill inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5 text-[#992B2E]" aria-hidden="true" />
              <span>Replay Dive</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
