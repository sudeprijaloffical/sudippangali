import { useEffect } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react';
import { ArrowDown, ArrowRight, ArrowUpRight, Mail } from 'lucide-react';
import { BackgroundGlow } from './BackgroundGlow';
import { BackgroundVideo } from './BackgroundVideo';
import { type ActivePanel } from './HeroModal';
import {
  formatContactActionLabel,
  MANDALA_ORNAMENT_SRC,
  PORTFOLIO_CONTACT_UI,
} from '../config/portfolio';

const easeCurve = [0.16, 1, 0.3, 1] as const;

interface HeroProps {
  onOpenPanel: (panel: Exclude<ActivePanel, null>) => void;
  onScrollToShowcase: () => void;
}

export function Hero({ onOpenPanel, onScrollToShowcase }: HeroProps) {
  const prefersReducedMotion = useReducedMotion();

  const rawTiltX = useMotionValue(0);
  const rawTiltY = useMotionValue(0);
  const cardRotateX = useSpring(rawTiltX, { stiffness: 120, damping: 26, mass: 0.7 });
  const cardRotateY = useSpring(rawTiltY, { stiffness: 120, damping: 26, mass: 0.7 });

  useEffect(() => {
    if (prefersReducedMotion) return;

    const handleMouseMove = (event: MouseEvent) => {
      const nx = window.innerWidth > 0 ? event.clientX / window.innerWidth - 0.5 : 0;
      const ny = window.innerHeight > 0 ? event.clientY / window.innerHeight - 0.5 : 0;
      rawTiltY.set(nx * 5.5);
      rawTiltX.set(ny * -4.5);
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [prefersReducedMotion, rawTiltX, rawTiltY]);

  const contactLabel = formatContactActionLabel(PORTFOLIO_CONTACT_UI);

  return (
    <section
      id="hero"
        aria-label="Sudip Pangali Landing Hero"
        className="portfolio-bg-gradient relative min-h-screen w-full flex flex-col justify-center overflow-hidden"
      >
        <img
          src={MANDALA_ORNAMENT_SRC}
          alt=""
          aria-hidden="true"
          decoding="async"
          style={{
            filter: 'url(#mandala-burgundy)',
            WebkitMaskImage:
              'radial-gradient(circle at center, rgba(0,0,0,0.95) 45%, rgba(0,0,0,0.55) 64%, transparent 78%)',
            maskImage:
              'radial-gradient(circle at center, rgba(0,0,0,0.95) 45%, rgba(0,0,0,0.55) 64%, transparent 78%)',
          }}
          className="mandala-spin-cw pointer-events-none select-none absolute right-[3%] top-[8%] w-[180px] md:w-[230px] aspect-square object-contain z-[1] opacity-[0.22]"
        />
        <BackgroundGlow />
        <div
          style={{ perspective: '1200px' }}
          className="relative z-20 w-full flex flex-col md:flex-row md:items-center md:justify-start md:min-h-[680px] lg:min-h-[760px] px-4 sm:px-7 md:px-10 lg:px-12 xl:px-14 pt-5 pb-3 md:pt-10 md:pb-14 gap-3 md:gap-0"
        >
          <motion.section
            aria-label="Portfolio Introduction"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: easeCurve }}
            style={{
              rotateX: prefersReducedMotion ? 0 : cardRotateX,
              rotateY: prefersReducedMotion ? 0 : cardRotateY,
            }}
            className="portfolio-glass-panel preserve-3d relative z-20 w-full md:w-[54%] lg:w-[49%] max-w-[624px] rounded-[24px] sm:rounded-[28px] p-5 sm:p-9 lg:p-11 text-left md:self-center"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.55, delay: 0.08, ease: easeCurve }}
            >
              <p className="text-[19px] sm:text-[21px] font-bold tracking-[-0.015em] text-[#2A0A0C]">
                Hey, I&apos;m Sudip Pangali.
              </p>

              <p className="mt-2 text-[14px] sm:text-[15px] font-medium tracking-[0.01em] text-[#684446]">
                IT Student &nbsp;•&nbsp; Designer &nbsp;•&nbsp; Cybersecurity Enthusiast
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.18, ease: easeCurve }}
              className="mt-7 sm:mt-8"
            >
              <p className="text-[16px] sm:text-[17px] leading-[1.6] text-[#684446]">
                Glad you stopped in. Good taste tends to find us.
              </p>

              <h1
                className="mt-3 text-[clamp(2.2rem,4.1vw,3.45rem)] font-extrabold leading-[1.04] tracking-[-0.02em] text-[#2A0A0C]"
                style={{ textWrap: 'balance' }}
              >
                Let&apos;s build something{' '}
                <span className="text-[#992B2E]">great.</span>
              </h1>
            </motion.div>

            <motion.div
              initial="hidden"
              animate="visible"
              variants={{
                hidden: {},
                visible: {
                  transition: {
                    staggerChildren: 0.08,
                    delayChildren: 0.3,
                  },
                },
              }}
              className="mt-8 sm:mt-9 flex flex-wrap items-center gap-2.5"
            >
              <motion.button
                type="button"
                variants={{
                  hidden: { opacity: 0, y: 10 },
                  visible: {
                    opacity: 1,
                    y: 0,
                    transition: { duration: 0.45, ease: easeCurve },
                  },
                }}
                whileHover={{ y: -1.5 }}
                whileTap={{ scale: 0.985 }}
                onClick={() => onOpenPanel('work')}
                data-cursor-tone="accent"
                className="group inline-flex items-center justify-center gap-1.5 rounded-full bg-[#992B2E] px-5 py-2.5 text-[13.5px] font-semibold text-white border border-[#992B2E] shadow-[0_10px_24px_-8px_rgba(153,43,46,0.5)] transition-colors duration-200 hover:bg-[#7F2225] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#992B2E] focus-visible:ring-offset-2 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Explore My Work</span>
                <ArrowUpRight
                  aria-hidden="true"
                  className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </motion.button>

              <motion.button
                type="button"
                variants={{
                  hidden: { opacity: 0, y: 10 },
                  visible: {
                    opacity: 1,
                    y: 0,
                    transition: { duration: 0.45, ease: easeCurve },
                  },
                }}
                whileHover={{ y: -1.5 }}
                whileTap={{ scale: 0.985 }}
                onClick={() => onOpenPanel('cybersecurity')}
                className="portfolio-glass-pill group inline-flex items-center justify-center gap-1.5 rounded-full px-4 sm:px-5 py-2.5 text-[13.5px] font-medium text-[#2A0A0C] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2A0A0C]/30 focus-visible:ring-offset-2 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Cybersecurity Journey</span>
                <ArrowRight
                  aria-hidden="true"
                  className="h-3.5 w-3.5 text-[#684446] transition-transform duration-200 group-hover:translate-x-0.5"
                />
              </motion.button>

              <motion.button
                type="button"
                variants={{
                  hidden: { opacity: 0, y: 10 },
                  visible: {
                    opacity: 1,
                    y: 0,
                    transition: { duration: 0.45, ease: easeCurve },
                  },
                }}
                whileHover={{ y: -1.5 }}
                whileTap={{ scale: 0.985 }}
                onClick={() => onOpenPanel('contact')}
                className="portfolio-glass-pill group inline-flex items-center justify-center gap-1.5 rounded-full px-4 sm:px-5 py-2.5 text-[13.5px] font-medium text-[#2A0A0C] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2A0A0C]/30 focus-visible:ring-offset-2 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Say Hello</span>
                <ArrowUpRight
                  aria-hidden="true"
                  className="h-3.5 w-3.5 text-[#684446] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </motion.button>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.52, ease: easeCurve }}
              className="mt-6 pt-5 border-t border-[#2A0A0C]/[0.08]"
            >
              <button
                type="button"
                onClick={() => onOpenPanel('contact')}
                data-testid="contact-pill"
                aria-label={PORTFOLIO_CONTACT_UI.pillAriaLabel}
                className="portfolio-glass-pill group inline-flex items-center gap-2.5 rounded-full px-4 py-2 text-[13.5px] font-medium text-[#684446] transition-all duration-200 hover:text-[#2A0A0C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2A0A0C]/30 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Mail aria-hidden="true" className="h-3.5 w-3.5 text-[#992B2E]" />
                <span>{contactLabel}</span>
                <ArrowUpRight
                  aria-hidden="true"
                  className="h-3.5 w-3.5 opacity-65 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </button>
            </motion.div>
          </motion.section>
        </div>

        <BackgroundVideo />

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.55, ease: easeCurve }}
          className="relative md:absolute bottom-3 md:bottom-7 left-0 right-0 z-30 flex justify-center pb-3 md:pb-0 pointer-events-none"
        >
          <button
            type="button"
            onClick={onScrollToShowcase}
            data-testid="scroll-to-showcase"
            className="pointer-events-auto portfolio-glass-pill group inline-flex items-center gap-2 rounded-full px-4 py-2 text-[12.5px] font-medium text-[#2A0A0C] transition-all duration-200 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#992B2E]/40 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Scroll to explore running showcase</span>
            <motion.span
              aria-hidden="true"
              animate={prefersReducedMotion ? undefined : { y: [0, 2.5, 0] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
              className="inline-flex"
            >
              <ArrowDown className="h-3.5 w-3.5 text-[#992B2E]" />
            </motion.span>
          </button>
        </motion.div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#2A0A0C]/[0.08] to-transparent"
        />
    </section>
  );
}
