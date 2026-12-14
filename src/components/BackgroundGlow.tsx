import { useEffect } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react';

export function BackgroundGlow() {
  const prefersReducedMotion = useReducedMotion();
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const tiltX = useSpring(rawY, { stiffness: 60, damping: 20 });
  const tiltY = useSpring(rawX, { stiffness: 60, damping: 20 });

  useEffect(() => {
    if (prefersReducedMotion) return;

    const handleMouseMove = (event: MouseEvent) => {
      const nx = window.innerWidth > 0 ? event.clientX / window.innerWidth - 0.5 : 0;
      const ny = window.innerHeight > 0 ? event.clientY / window.innerHeight - 0.5 : 0;
      rawX.set(nx * 14);
      rawY.set(ny * -10);
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [prefersReducedMotion, rawX, rawY]);

  return (
    <div
      aria-hidden="true"
      data-testid="spatial-3d-stage"
      className="pointer-events-none absolute inset-0 z-[12] overflow-hidden"
      style={{ perspective: '1200px' }}
    >
      <motion.div
        style={{
          rotateX: prefersReducedMotion ? 0 : tiltX,
          rotateY: prefersReducedMotion ? 0 : tiltY,
        }}
        className="relative h-full w-full preserve-3d"
      >
        {/* 3D Orbital Rings framed around the right character stage */}
        <div
          className="hidden md:flex items-center justify-center absolute right-[1%] lg:right-[4%] top-1/2 -translate-y-1/2 w-[680px] h-[680px] preserve-3d"
          style={{
            WebkitMaskImage:
              'radial-gradient(circle at 52% 48%, transparent 24%, rgba(0,0,0,0.45) 36%, black 52%)',
            maskImage:
              'radial-gradient(circle at 52% 48%, transparent 24%, rgba(0,0,0,0.45) 36%, black 52%)',
          }}
        >
          <motion.div
            animate={prefersReducedMotion ? undefined : { rotateZ: 360 }}
            transition={{ duration: 28, repeat: Infinity, ease: 'linear' }}
            style={{ transform: 'rotateX(68deg) rotateY(-18deg)' }}
            className="absolute w-[540px] h-[540px] rounded-full border border-[#2A0A0C]/[0.09] preserve-3d"
          >
            <span className="absolute -top-1.5 left-1/2 -translate-x-1/2 h-3 w-3 rounded-full bg-[#992B2E]/75 shadow-[0_0_12px_rgba(153,43,46,0.35)]" />
          </motion.div>

          <motion.div
            animate={prefersReducedMotion ? undefined : { rotateZ: -360 }}
            transition={{ duration: 22, repeat: Infinity, ease: 'linear' }}
            style={{ transform: 'rotateX(74deg) rotateY(24deg)' }}
            className="absolute w-[430px] h-[430px] rounded-full border border-dashed border-[#992B2E]/[0.24] preserve-3d"
          >
            <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 h-2 w-2 rounded-full bg-[#2A0A0C]/45" />
          </motion.div>

          <motion.div
            animate={
              prefersReducedMotion
                ? undefined
                : { rotateX: [52, 62, 52], rotateY: [-28, -14, -28], rotateZ: 360 }
            }
            transition={{
              rotateZ: { duration: 34, repeat: Infinity, ease: 'linear' },
              rotateX: { duration: 10, repeat: Infinity, ease: 'easeInOut' },
              rotateY: { duration: 10, repeat: Infinity, ease: 'easeInOut' },
            }}
            className="absolute w-[600px] h-[600px] rounded-full border border-[#2A0A0C]/[0.06]"
          />
        </div>

        {/* Subtle 3D floating wireframe cube in clear upper spatial depth */}
        <motion.div
          animate={
            prefersReducedMotion
              ? undefined
              : {
                  rotateX: [18, 378],
                  rotateY: [24, 384],
                  y: [0, -10, 0],
                }
          }
          transition={{
            rotateX: { duration: 24, repeat: Infinity, ease: 'linear' },
            rotateY: { duration: 30, repeat: Infinity, ease: 'linear' },
            y: { duration: 6, repeat: Infinity, ease: 'easeInOut' },
          }}
          className="hidden lg:block absolute left-[46%] top-[10%] w-14 h-14 preserve-3d opacity-50"
        >
          <div
            className="absolute inset-0 border border-[#2A0A0C]/15 rounded-lg"
            style={{ transform: 'translateZ(32px)' }}
          />
          <div
            className="absolute inset-0 border border-[#992B2E]/25 rounded-lg"
            style={{ transform: 'rotateY(180deg) translateZ(32px)' }}
          />
          <div
            className="absolute inset-0 border border-[#2A0A0C]/12 rounded-lg"
            style={{ transform: 'rotateY(90deg) translateZ(32px)' }}
          />
          <div
            className="absolute inset-0 border border-[#2A0A0C]/12 rounded-lg"
            style={{ transform: 'rotateY(-90deg) translateZ(32px)' }}
          />
          <div
            className="absolute inset-0 border border-[#2A0A0C]/12 rounded-lg"
            style={{ transform: 'rotateX(90deg) translateZ(32px)' }}
          />
          <div
            className="absolute inset-0 border border-[#2A0A0C]/12 rounded-lg"
            style={{ transform: 'rotateX(-90deg) translateZ(32px)' }}
          />
        </motion.div>
      </motion.div>
    </div>
  );
}
