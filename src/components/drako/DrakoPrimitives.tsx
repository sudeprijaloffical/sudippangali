import { useEffect, useMemo, useRef, type ReactNode, type RefObject } from 'react';
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'motion/react';
import { computeSpriteCropStyle } from '../../utils/smoothScroll';

interface FadeInProps {
  children: ReactNode;
  delay?: number;
  duration?: number;
  x?: number;
  y?: number;
  className?: string;
  scrollContainerRef?: RefObject<HTMLElement | null>;
}

export function FadeIn({
  children,
  delay = 0,
  duration = 0.7,
  x = 0,
  y = 30,
  className = '',
  scrollContainerRef,
}: FadeInProps) {
  return (
    <motion.div
      initial={{ opacity: 0, x, y }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{
        once: true,
        root: scrollContainerRef as RefObject<Element | null> | undefined,
        margin: '50px',
        amount: 0,
      }}
      transition={{ duration, delay, ease: [0.25, 0.1, 0.25, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface MagnetProps {
  children: ReactNode;
  padding?: number;
  strength?: number;
  activeTransition?: string;
  inactiveTransition?: string;
  className?: string;
}

export function Magnet({
  children,
  padding = 150,
  strength = 3,
  activeTransition = 'transform 0.3s ease-out',
  inactiveTransition = 'transform 0.6s ease-in-out',
  className = '',
}: MagnetProps) {
  const prefersReducedMotion = useReducedMotion();
  const outerRef = useRef<HTMLDivElement | null>(null);
  const innerRef = useRef<HTMLDivElement | null>(null);
  const activeRef = useRef<boolean>(false);

  useEffect(() => {
    if (prefersReducedMotion) return;

    let rafId: number | null = null;
    let pointerX = 0;
    let pointerY = 0;

    const applyMagnet = () => {
      rafId = null;
      const outer = outerRef.current;
      const inner = innerRef.current;
      if (!outer || !inner) return;

      const rect = outer.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const scale = rect.width / Math.max(1, outer.offsetWidth);
      const scaledPadding = padding * scale;
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;

      const withinX = Math.abs(pointerX - centerX) < rect.width / 2 + scaledPadding;
      const withinY = Math.abs(pointerY - centerY) < rect.height / 2 + scaledPadding;

      if (withinX && withinY) {
        if (!activeRef.current) {
          activeRef.current = true;
          inner.style.transition = activeTransition;
        }
        const offsetX = (pointerX - centerX) / (strength * scale);
        const offsetY = (pointerY - centerY) / (strength * scale);
        inner.style.transform = `translate3d(${offsetX.toFixed(2)}px, ${offsetY.toFixed(2)}px, 0)`;
      } else if (activeRef.current) {
        activeRef.current = false;
        inner.style.transition = inactiveTransition;
        inner.style.transform = 'translate3d(0px, 0px, 0)';
      }
    };

    const handleMouseMove = (event: MouseEvent) => {
      pointerX = event.clientX;
      pointerY = event.clientY;
      if (rafId === null) {
        rafId = window.requestAnimationFrame(applyMagnet);
      }
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, [activeTransition, inactiveTransition, padding, prefersReducedMotion, strength]);

  return (
    <div ref={outerRef} className={className}>
      <div
        ref={innerRef}
        style={{
          willChange: 'transform',
          transition: inactiveTransition,
          transform: 'translate3d(0px, 0px, 0)',
        }}
      >
        {children}
      </div>
    </div>
  );
}

interface AnimatedCharProps {
  char: string;
  progress: MotionValue<number>;
  range: [number, number];
}

function AnimatedChar({ char, progress, range }: AnimatedCharProps) {
  const opacity = useTransform(progress, range, [0.2, 1]);
  return (
    <span className="relative inline-block">
      <span className="opacity-20">{char === ' ' ? '\u00A0' : char}</span>
      <motion.span style={{ opacity }} className="absolute inset-0">
        {char === ' ' ? '\u00A0' : char}
      </motion.span>
    </span>
  );
}

interface AnimatedTextProps {
  text: string;
  scrollContainerRef: RefObject<HTMLElement | null>;
  className?: string;
}

export function AnimatedText({ text, scrollContainerRef, className = '' }: AnimatedTextProps) {
  const targetRef = useRef<HTMLParagraphElement | null>(null);
  const { scrollYProgress } = useScroll({
    container: scrollContainerRef,
    target: targetRef,
    offset: ['start 0.85', 'end 0.25'],
  });

  const words = useMemo(() => {
    const tokens = text.split(' ');
    let runningIndex = 0;
    const totalChars = Math.max(1, text.length);

    return tokens.map((word, wIdx) => {
      const chars = word.split('').map((char) => {
        const idx = runningIndex++;
        const start = Math.max(0, idx / totalChars - 0.1);
        const end = Math.min(1, idx / totalChars + 0.05);
        return { char, range: [start, Math.max(start + 0.01, end)] as [number, number] };
      });
      if (wIdx < tokens.length - 1) {
        runningIndex += 1;
      }
      return { word, chars };
    });
  }, [text]);

  return (
    <p ref={targetRef} className={className}>
      {words.map((token, wIdx) => (
        <span key={`${token.word}-${wIdx}`} className="inline-block whitespace-nowrap mr-[0.26em]">
          {token.chars.map((item, cIdx) => (
            <AnimatedChar
              key={`${wIdx}-${cIdx}`}
              char={item.char}
              progress={scrollYProgress}
              range={item.range}
            />
          ))}
        </span>
      ))}
    </p>
  );
}

interface DrakoButtonProps {
  onClick?: () => void;
  className?: string;
}

export function ContactButton({ onClick, className = '' }: DrakoButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      data-cursor-tone="accent"
      style={{
        background: 'linear-gradient(123deg, #2A0004 7%, #B01721 37%, #E8221C 72%, #FD4B16 100%)',
        boxShadow: '0px 4px 4px rgba(176, 23, 33, 0.25), inset 4px 4px 12px #7A0A12',
        outline: '2px solid #E3E3E3',
        outlineOffset: '-3px',
      }}
      className={`rounded-full text-white font-medium uppercase tracking-widest px-8 py-3 text-xs transition-transform duration-200 hover:scale-[1.03] active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer ${className}`}
    >
      Contact Me
    </button>
  );
}

export function LiveProjectButton({ onClick, className = '' }: DrakoButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full border-2 border-[#2A0A0C] text-[#2A0A0C] font-medium uppercase tracking-widest px-6 py-2 text-xs transition-colors duration-200 hover:bg-[#2A0A0C]/10 whitespace-nowrap shrink-0 cursor-pointer ${className}`}
    >
      Live Project
    </button>
  );
}

interface SpritePropProps {
  sheetUrl: string;
  label: string;
  boxWidth: number;
  boxHeight: number;
  boxX: number;
  boxY: number;
}

export function SpriteProp({
  sheetUrl,
  label,
  boxWidth,
  boxHeight,
  boxX,
  boxY,
}: SpritePropProps) {
  const crop = computeSpriteCropStyle({
    sheetWidth: 2048,
    sheetHeight: 2048,
    boxWidth,
    boxHeight,
    boxX,
    boxY,
  });

  return (
    <div
      className="relative w-full overflow-hidden select-none pointer-events-none"
      style={{ aspectRatio: crop.aspectRatio }}
    >
      <img
        src={sheetUrl}
        alt={label}
        loading="lazy"
        decoding="async"
        className="absolute max-w-none pointer-events-none"
        style={{
          width: crop.imgWidthPercent,
          height: crop.imgHeightPercent,
          left: crop.imgLeftPercent,
          top: crop.imgTopPercent,
        }}
      />
    </div>
  );
}
