import { useEffect } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react';
import { HERO_IDLE_PORTRAIT_SRC } from '../config/portfolio';

export function BackgroundVideo() {
  const prefersReducedMotion = useReducedMotion();

  const rawParallaxX = useMotionValue(0);
  const rawParallaxY = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const rawRotateX = useMotionValue(0);

  const parallaxX = useSpring(rawParallaxX, { stiffness: 75, damping: 24, mass: 0.8 });
  const parallaxY = useSpring(rawParallaxY, { stiffness: 75, damping: 24, mass: 0.8 });
  const rotateY = useSpring(rawRotateY, { stiffness: 90, damping: 24, mass: 0.7 });
  const rotateX = useSpring(rawRotateX, { stiffness: 90, damping: 24, mass: 0.7 });

  useEffect(() => {
    if (prefersReducedMotion) return;

    const handleMouseMove = (event: MouseEvent) => {
      const normX = window.innerWidth > 0 ? event.clientX / window.innerWidth - 0.5 : 0;
      const normY = window.innerHeight > 0 ? event.clientY / window.innerHeight - 0.5 : 0;
      rawParallaxX.set(normX * -10);
      rawParallaxY.set(normY * -6);
      rawRotateY.set(normX * 5);
      rawRotateX.set(normY * -3.5);
    };

    const resetTilt = () => {
      rawParallaxX.set(0);
      rawParallaxY.set(0);
      rawRotateY.set(0);
      rawRotateX.set(0);
    };

    const handleMouseOut = (event: MouseEvent) => {
      if (!event.relatedTarget) {
        resetTilt();
      }
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('blur', resetTilt);
    window.addEventListener('mouseout', handleMouseOut);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('blur', resetTilt);
      window.removeEventListener('mouseout', handleMouseOut);
    };
  }, [prefersReducedMotion, rawParallaxX, rawParallaxY, rawRotateX, rawRotateY]);

  return (
    <motion.div
      aria-hidden="true"
      initial={{ opacity: 0, scale: 0.985 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: 0.08 }}
      style={{ perspective: '1200px' }}
      className="relative mt-auto lg:mt-0 mx-auto w-full max-w-[360px] sm:max-w-[430px] md:max-w-[480px] lg:max-w-none lg:mx-0 lg:w-[460px] xl:w-[590px] 2xl:w-[650px] h-[310px] sm:h-[395px] md:h-[430px] lg:absolute lg:inset-y-0 lg:right-[0%] xl:right-[1%] 2xl:right-[2.5%] lg:h-full overflow-hidden lg:overflow-visible pointer-events-none select-none z-10 flex items-end justify-center"
    >
      {/* Mobile & tablet circular burgundy stage behind the character's head */}
      <div className="lg:hidden absolute left-1/2 top-[41%] -translate-x-1/2 -translate-y-1/2 flex items-center justify-center w-[295px] h-[295px] sm:w-[340px] sm:h-[340px] md:w-[380px] md:h-[380px]">
        <div className="absolute inset-0 rounded-full border border-[#8B0D18]/[0.08]" />
        <div className="absolute w-[82%] h-[82%] rounded-full border border-[#8B0D18]/[0.1]" />
        <div className="w-[63%] h-[63%] rounded-full bg-gradient-to-b from-[#96111D] to-[#7D0914] shadow-[0_20px_48px_-16px_rgba(125,9,20,0.36)]" />
      </div>

      <motion.div
        style={{
          x: parallaxX,
          y: parallaxY,
          rotateX: prefersReducedMotion ? 0 : rotateX,
          rotateY: prefersReducedMotion ? 0 : rotateY,
        }}
        className="relative w-full h-full preserve-3d flex items-end justify-center"
      >
        <img
          src={HERO_IDLE_PORTRAIT_SRC}
          alt=""
          aria-hidden="true"
          data-testid="hero-idle-portrait"
          decoding="async"
          className="hero-portrait-bottom-fade absolute bottom-0 left-1/2 -translate-x-[50.8%] h-full lg:h-[94%] xl:h-[97%] 2xl:h-[98%] w-auto max-w-none object-contain object-bottom select-none z-10"
        />
      </motion.div>
    </motion.div>
  );
}
