import { useEffect } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react';

export function BackgroundGlow() {
  const prefersReducedMotion = useReducedMotion();
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const shiftX = useSpring(rawX, { stiffness: 70, damping: 24 });
  const shiftY = useSpring(rawY, { stiffness: 70, damping: 24 });

  useEffect(() => {
    if (prefersReducedMotion) return;

    const handleMouseMove = (event: MouseEvent) => {
      const nx = window.innerWidth > 0 ? event.clientX / window.innerWidth - 0.5 : 0;
      const ny = window.innerHeight > 0 ? event.clientY / window.innerHeight - 0.5 : 0;
      rawX.set(nx * -10);
      rawY.set(ny * -8);
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [prefersReducedMotion, rawX, rawY]);

  return (
    <div
      aria-hidden="true"
      data-testid="spatial-3d-stage"
      className="pointer-events-none absolute inset-0 z-[2] overflow-hidden"
    >
      {/* Top-left soft blush quarter-circle accent */}
      <div className="absolute -left-[110px] -top-[130px] h-[270px] w-[270px] sm:h-[360px] sm:w-[360px] lg:h-[460px] lg:w-[460px] rounded-full bg-[#EFE0DF]/65" />

      {/* Bottom-left bold burgundy curved quarter-circle */}
      <div className="hidden lg:block absolute -left-[95px] -bottom-[110px] h-[220px] w-[220px] xl:h-[260px] xl:w-[260px] rounded-full bg-[#8B0D18]" />

      {/* Bottom-right layered translucent blush and deep burgundy curved arcs */}
      <div className="hidden lg:block absolute -right-[90px] -bottom-[135px] h-[300px] w-[300px] xl:h-[390px] xl:w-[390px] rounded-full bg-[#8B0D18]/[0.12] border border-[#8B0D18]/[0.06]" />
      <div className="hidden lg:block absolute -right-[65px] -bottom-[115px] h-[215px] w-[215px] xl:h-[275px] xl:w-[275px] rounded-full bg-[#8B0D18]" />

      {/* Desktop right-side character stage locked to the same max-w-[1380px] stage as BackgroundVideo */}
      <div className="pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-full max-w-[1380px]">
        <motion.div
          style={{
            x: prefersReducedMotion ? 0 : shiftX,
            y: prefersReducedMotion ? 0 : shiftY,
          }}
          className="hidden lg:flex items-center justify-center absolute right-[0%] xl:right-[1%] 2xl:right-[2.5%] top-[44%] -translate-y-1/2 w-[460px] xl:w-[590px] 2xl:w-[650px] aspect-square"
        >
          <div className="absolute inset-0 rounded-full border border-[#8B0D18]/[0.07]" />
          <div className="absolute w-[80%] h-[80%] rounded-full border border-[#8B0D18]/[0.1]" />
          <div className="relative w-[60%] h-[60%] rounded-full bg-gradient-to-b from-[#96111D] to-[#7D0914] shadow-[0_26px_64px_-22px_rgba(125,9,20,0.42)]" />
        </motion.div>
      </div>
    </div>
  );
}
