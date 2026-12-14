import { useEffect, useRef, useState } from 'react';

const INTERACTIVE_SELECTOR =
  'a, button, input, textarea, select, [role="button"], [data-cursor="interactive"]';

type HoverTone = 'none' | 'light' | 'accent';
type SurfaceTone = 'light' | 'dark';

export function CustomCursor() {
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [hoverTone, setHoverTone] = useState<HoverTone>('none');
  const [surfaceTone, setSurfaceTone] = useState<SurfaceTone>('light');
  const [pressed, setPressed] = useState(false);

  const ringRef = useRef<HTMLDivElement | null>(null);
  const dotRef = useRef<HTMLDivElement | null>(null);
  const hoverToneRef = useRef<HoverTone>('none');
  const surfaceToneRef = useRef<SurfaceTone>('light');
  const visibleRef = useRef<boolean>(false);

  const targetXRef = useRef(-100);
  const targetYRef = useRef(-100);
  const dotXRef = useRef(-100);
  const dotYRef = useRef(-100);
  const ringXRef = useRef(-100);
  const ringYRef = useRef(-100);
  const rafRef = useRef<number | null>(null);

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

    document.documentElement.classList.add('custom-cursor-active');
    let active = true;

    // On-demand GPU transform rAF loop: stops automatically once ring and dot reach pointer coordinates
    const step = () => {
      rafRef.current = null;
      if (!active) return;

      const tx = targetXRef.current;
      const ty = targetYRef.current;

      dotXRef.current += (tx - dotXRef.current) * 0.56;
      dotYRef.current += (ty - dotYRef.current) * 0.56;
      ringXRef.current += (tx - ringXRef.current) * 0.24;
      ringYRef.current += (ty - ringYRef.current) * 0.24;

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${dotXRef.current}px, ${dotYRef.current}px, 0) translate(-50%, -50%)`;
      }
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringXRef.current}px, ${ringYRef.current}px, 0) translate(-50%, -50%)`;
      }

      const deltaMax = Math.max(
        Math.abs(tx - dotXRef.current),
        Math.abs(ty - dotYRef.current),
        Math.abs(tx - ringXRef.current),
        Math.abs(ty - ringYRef.current),
      );

      if (deltaMax > 0.15) {
        rafRef.current = window.requestAnimationFrame(step);
      } else {
        dotXRef.current = tx;
        dotYRef.current = ty;
        ringXRef.current = tx;
        ringYRef.current = ty;
        if (dotRef.current) {
          dotRef.current.style.transform = `translate3d(${tx}px, ${ty}px, 0) translate(-50%, -50%)`;
        }
        if (ringRef.current) {
          ringRef.current.style.transform = `translate3d(${tx}px, ${ty}px, 0) translate(-50%, -50%)`;
        }
      }
    };

    const scheduleStep = () => {
      if (rafRef.current === null && active) {
        rafRef.current = window.requestAnimationFrame(step);
      }
    };

    const updateHitTarget = (clientX: number, clientY: number) => {
      const target = document.elementFromPoint(clientX, clientY) as HTMLElement | null;
      const nextSurface: SurfaceTone = target?.closest('[data-cursor-surface="dark"]')
        ? 'dark'
        : 'light';
      if (nextSurface !== surfaceToneRef.current) {
        surfaceToneRef.current = nextSurface;
        setSurfaceTone(nextSurface);
      }

      const interactiveEl = target?.closest(INTERACTIVE_SELECTOR) as HTMLElement | null;
      const nextHover: HoverTone = !interactiveEl
        ? 'none'
        : interactiveEl.dataset.cursorTone === 'accent'
          ? 'accent'
          : 'light';

      if (nextHover !== hoverToneRef.current) {
        hoverToneRef.current = nextHover;
        setHoverTone(nextHover);
      }
    };

    const handleMouseMove = (event: MouseEvent) => {
      targetXRef.current = event.clientX;
      targetYRef.current = event.clientY;
      if (!visibleRef.current) {
        visibleRef.current = true;
        dotXRef.current = event.clientX;
        dotYRef.current = event.clientY;
        ringXRef.current = event.clientX;
        ringYRef.current = event.clientY;
        setVisible(true);
      }
      scheduleStep();
      updateHitTarget(event.clientX, event.clientY);
    };

    const handleScroll = () => {
      if (targetXRef.current >= 0 && targetYRef.current >= 0) {
        updateHitTarget(targetXRef.current, targetYRef.current);
      }
    };

    const handleMouseDown = () => setPressed(true);
    const handleMouseUp = () => setPressed(false);
    const handleMouseLeave = () => {
      visibleRef.current = false;
      setVisible(false);
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('mousedown', handleMouseDown, { passive: true });
    window.addEventListener('mouseup', handleMouseUp, { passive: true });
    document.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      active = false;
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      document.documentElement.classList.remove('custom-cursor-active');
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup', handleMouseUp);
      document.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [enabled]);

  if (!enabled) {
    return null;
  }

  const isHovering = hoverTone !== 'none';
  const isDark = surfaceTone === 'dark';

  const ringColor =
    hoverTone === 'accent'
      ? 'rgba(255, 255, 255, 0.92)'
      : isDark
        ? hoverTone === 'light'
          ? 'rgba(249, 235, 231, 0.95)'
          : 'rgba(249, 235, 231, 0.45)'
        : hoverTone === 'light'
          ? 'rgba(153, 43, 46, 0.72)'
          : 'rgba(42, 10, 12, 0.3)';

  const dotColor =
    hoverTone === 'accent'
      ? '#FFFFFF'
      : isDark
        ? hoverTone === 'light' || pressed
          ? '#F9EBE7'
          : '#FFFFFF'
        : hoverTone === 'light' || pressed
          ? '#992B2E'
          : '#2A0A0C';

  return (
    <div
      aria-hidden="true"
      data-testid="custom-cursor"
      className="pointer-events-none fixed inset-0 z-[70] overflow-hidden"
    >
      <div
        ref={ringRef}
        className="fixed top-0 left-0 rounded-full transition-[width,height,border-color,opacity] duration-150 will-change-transform"
        style={{
          transform: 'translate3d(-100px, -100px, 0) translate(-50%, -50%)',
          width: isHovering ? (pressed ? 32 : 38) : pressed ? 22 : 26,
          height: isHovering ? (pressed ? 32 : 38) : pressed ? 22 : 26,
          borderWidth: '1.5px',
          borderStyle: 'solid',
          borderColor: ringColor,
          backgroundColor: 'transparent',
          opacity: visible ? 1 : 0,
          boxShadow:
            hoverTone === 'accent' || isDark
              ? '0 0 0 1px rgba(0, 0, 0, 0.2)'
              : '0 0 0 1px rgba(255, 255, 255, 0.45)',
        }}
      />

      <div
        ref={dotRef}
        className="fixed top-0 left-0 rounded-full transition-[background-color,opacity,width,height] duration-100 will-change-transform"
        style={{
          transform: 'translate3d(-100px, -100px, 0) translate(-50%, -50%)',
          width: pressed ? 4 : isHovering ? 5 : 6,
          height: pressed ? 4 : isHovering ? 5 : 6,
          backgroundColor: dotColor,
          opacity: visible ? 1 : 0,
        }}
      />
    </div>
  );
}
