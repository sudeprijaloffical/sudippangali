import { useEffect, useRef, useState } from 'react';
import {
  advanceTrailPoints,
  hexToRgba,
  lerpDt,
  PORTFOLIO_CURSOR_CONFIG,
  stepTrailSpringDt,
  type SpringState,
  type TrailPoint,
} from '../utils/cursorTrail';

const INTERACTIVE_SELECTOR =
  'a, button, input, textarea, select, [role="button"], [data-cursor="interactive"]';

export function CustomCursor() {
  const [enabled, setEnabled] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const pointerQuery = window.matchMedia('(pointer: fine) and (hover: hover)');

    const syncAvailability = () => {
      setEnabled(!motionQuery.matches && pointerQuery.matches);
    };
    syncAvailability();

    motionQuery.addEventListener('change', syncAvailability);
    pointerQuery.addEventListener('change', syncAvailability);
    return () => {
      motionQuery.removeEventListener('change', syncAvailability);
      pointerQuery.removeEventListener('change', syncAvailability);
    };
  }, []);

  useEffect(() => {
    if (!enabled) {
      document.documentElement.classList.remove('custom-cursor-active');
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    document.documentElement.classList.add('custom-cursor-active');
    const cfg = PORTFOLIO_CURSOR_CONFIG;
    let active = true;
    let rafId: number | null = null;
    let visible = false;
    let pressed = false;
    let viewportWidth = window.innerWidth;
    let viewportHeight = window.innerHeight;

    const target = { x: -100, y: -100 };
    let ball: SpringState = { x: -100, y: -100, vx: 0, vy: 0 };
    let points: TrailPoint[] = [];
    let lastTime = performance.now();

    let hitDirty = true;
    let cachedEl: HTMLElement | null = null;

    let radius = cfg.size / 2;
    let fillOpacity = 1;
    let strokeOpacity = 0;
    let lineOpacity = 0;
    let lineWidth = 0;
    let lineTargetWidth = 0;
    let lineProgress = 0;

    const resize = () => {
      const dpr = Math.max(1, window.devicePixelRatio || 1);
      viewportWidth = window.innerWidth;
      viewportHeight = window.innerHeight;
      canvas.style.width = `${viewportWidth}px`;
      canvas.style.height = `${viewportHeight}px`;
      canvas.width = Math.floor(viewportWidth * dpr);
      canvas.height = Math.floor(viewportHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      hitDirty = true;
    };

    resize();

    const clearCanvas = () => {
      ctx.clearRect(0, 0, viewportWidth, viewportHeight);
    };

    const scheduleFrame = () => {
      if (rafId === null && active) {
        lastTime = performance.now();
        rafId = window.requestAnimationFrame(animate);
      }
    };

    const animate = () => {
      rafId = null;
      if (!active) return;

      const now = performance.now();
      const dt = Math.max(1, Math.min(now - lastTime, 40));
      lastTime = now;

      clearCanvas();

      if (!visible) {
        points = [];
        return;
      }

      if (hitDirty) {
        cachedEl = document.elementFromPoint(target.x, target.y) as HTMLElement | null;
        hitDirty = false;
      }
      const el = cachedEl;

      if (
        el?.closest(
          '[data-cursor-trail="hide"], [aria-label~="trail{hide}"], [data-framer-name~="trail{hide}"]',
        )
      ) {
        points = [];
        return;
      }

      const linkEl = el?.closest(
        '[data-cursor="link"], [aria-label~="trail{link}"], [data-framer-name~="trail{link}"]',
      ) as HTMLElement | null;
      const isLink = !!linkEl;

      let springTargetX = target.x;
      let springTargetY = target.y;
      if (isLink && linkEl) {
        const rect = linkEl.getBoundingClientRect();
        springTargetX = rect.left + rect.width / 2;
        springTargetY = rect.bottom;
        lineTargetWidth = rect.width;
      } else {
        lineTargetWidth = 0;
      }

      ball = stepTrailSpringDt(ball, springTargetX, springTargetY, cfg.spring, cfg.friction, dt);

      const speed = Math.hypot(ball.vx, ball.vy);
      const dist = Math.hypot(springTargetX - ball.x, springTargetY - ball.y);
      const lastPt = points[points.length - 1];
      const movedFromLast = lastPt ? Math.hypot(ball.x - lastPt.x, ball.y - lastPt.y) : Infinity;
      const shouldPushPoint = movedFromLast >= 1.2 && (speed > 0.08 || dist > 0.15);

      points = advanceTrailPoints(
        points,
        dt,
        cfg.trailDuration,
        shouldPushPoint ? { x: ball.x, y: ball.y } : undefined,
      );

      const isInvert = !!el?.closest(
        '[data-cursor-tone="accent"], [data-cursor-surface="dark"], [aria-label~="trail{invert-color}"], [data-framer-name~="trail{invert-color}"]',
      );
      const currentColor = isInvert ? cfg.colorInverted : cfg.color;

      if (points.length > 2) {
        ctx.beginPath();
        ctx.moveTo(points[0].x, points[0].y);
        for (let i = 1; i < points.length - 1; i += 1) {
          const midX = (points[i].x + points[i + 1].x) * 0.5;
          const midY = (points[i].y + points[i + 1].y) * 0.5;
          ctx.quadraticCurveTo(points[i].x, points[i].y, midX, midY);
        }
        const tip = points[points.length - 1];
        ctx.lineTo(tip.x, tip.y);

        const oldest = points[0];
        const gradient = ctx.createLinearGradient(oldest.x, oldest.y, tip.x, tip.y);
        gradient.addColorStop(0, hexToRgba(currentColor, 0));
        gradient.addColorStop(0.6, hexToRgba(currentColor, 0.28));
        gradient.addColorStop(1, hexToRgba(currentColor, 0.78));
        ctx.strokeStyle = gradient;
        ctx.lineWidth = Math.max(2, cfg.size * 0.28);
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.stroke();
      }

      const isRing = !!el?.closest(INTERACTIVE_SELECTOR);
      const isWorkCard = !!el?.closest(
        '[data-cursor="work-card"], [aria-label~="work-card"]',
      );

      const baseTargetRadius = isWorkCard || (!isRing && !isLink) ? cfg.size / 2 : cfg.hoverSize / 2;
      const targetRadius = pressed ? Math.max(3, baseTargetRadius * 0.84) : baseTargetRadius;
      const targetFillOpacity = isWorkCard ? 1 : isRing || isLink ? 0 : 1;
      const targetStrokeOpacity = isWorkCard ? 0 : isRing ? 1 : 0;
      const targetLineOpacity = isWorkCard ? 0 : isLink ? 1 : 0;

      radius = lerpDt(radius, targetRadius, cfg.transitionSpeed, dt);
      fillOpacity = lerpDt(fillOpacity, targetFillOpacity, cfg.transitionSpeed, dt);
      strokeOpacity = lerpDt(strokeOpacity, targetStrokeOpacity, cfg.transitionSpeed, dt);
      lineOpacity = lerpDt(lineOpacity, targetLineOpacity, cfg.transitionSpeed, dt);

      lineProgress = lerpDt(lineProgress, isLink ? 1 : 0, 0.2, dt);
      lineWidth = lerpDt(lineWidth, lineTargetWidth * lineProgress, cfg.transitionSpeed, dt);

      if (isLink && lineOpacity > 0.01 && linkEl) {
        const linkRect = linkEl.getBoundingClientRect();
        const y = linkRect.bottom + 1;
        const startX = linkRect.left + (linkRect.width - lineWidth) / 2;
        ctx.beginPath();
        ctx.moveTo(startX, y);
        ctx.lineTo(startX + lineWidth, y);
        ctx.strokeStyle = hexToRgba(currentColor, lineOpacity);
        ctx.lineWidth = Math.max(1, cfg.borderWidth - 0.75);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(ball.x, ball.y, radius, 0, Math.PI * 2);
        if (strokeOpacity > 0.01) {
          ctx.strokeStyle = hexToRgba(currentColor, strokeOpacity);
          ctx.lineWidth = cfg.borderWidth;
          ctx.stroke();
        }
        if (fillOpacity > 0.01) {
          ctx.fillStyle = hexToRgba(currentColor, fillOpacity);
          ctx.fill();
        }
      }

      const settled =
        points.length <= 2 &&
        dist < 0.2 &&
        speed < 0.15 &&
        Math.abs(radius - targetRadius) < 0.06 &&
        Math.abs(fillOpacity - targetFillOpacity) < 0.015 &&
        Math.abs(strokeOpacity - targetStrokeOpacity) < 0.015;

      if (!settled) {
        rafId = window.requestAnimationFrame(animate);
      }
    };

    const handleMouseMove = (event: MouseEvent) => {
      const jumpDist = Math.hypot(event.clientX - target.x, event.clientY - target.y);
      target.x = event.clientX;
      target.y = event.clientY;
      hitDirty = true;

      if (!visible || jumpDist > 520) {
        visible = true;
        ball = { x: event.clientX, y: event.clientY, vx: 0, vy: 0 };
        points = [{ x: event.clientX, y: event.clientY, age: 0 }];
      }
      scheduleFrame();
    };

    const handleMouseDown = () => {
      pressed = true;
      hitDirty = true;
      scheduleFrame();
    };

    const handleMouseUp = () => {
      pressed = false;
      hitDirty = true;
      scheduleFrame();
    };

    const handleScroll = () => {
      if (visible) {
        hitDirty = true;
        scheduleFrame();
      }
    };

    const handleHide = () => {
      visible = false;
      pressed = false;
      points = [];
      clearCanvas();
    };

    const handleMouseOut = (event: MouseEvent) => {
      if (!event.relatedTarget) {
        handleHide();
      }
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('mousedown', handleMouseDown, { passive: true });
    window.addEventListener('mouseup', handleMouseUp, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', resize);
    window.addEventListener('blur', handleHide);
    window.addEventListener('mouseout', handleMouseOut);
    document.addEventListener('mouseleave', handleHide);

    return () => {
      active = false;
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      document.documentElement.classList.remove('custom-cursor-active');
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', resize);
      window.removeEventListener('blur', handleHide);
      window.removeEventListener('mouseout', handleMouseOut);
      document.removeEventListener('mouseleave', handleHide);
    };
  }, [enabled]);

  if (!enabled) {
    return null;
  }

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      data-testid="custom-cursor"
      className="pointer-events-none fixed inset-0 z-[70] block h-screen w-screen"
    />
  );
}
