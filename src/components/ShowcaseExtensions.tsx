import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { ArrowUp, ArrowUpRight, Shield } from 'lucide-react';
import {
  DRAKO_ABOUT_SPRITE_URL,
  DRAKO_CORNER_PROPS,
  DRAKO_PROJECTS,
  DRAKO_SERVICES,
  type DrakoProjectItem,
} from '../data/drakoData';
import { PORTFOLIO_SOCIAL_LINKS } from '../config/portfolio';
import { computeSpriteCropStyle } from '../utils/smoothScroll';
import { GitHubLogo, LinkedInLogo } from './SocialLogos';

interface ShowcaseTopSectionsProps {
  onSelectDesign: (project: DrakoProjectItem, designIndex: number) => void;
  onRequestContact: () => void;
}

interface ShowcaseFooterProps {
  onBackToIntro: () => void;
  onOpenSkills: () => void;
}

interface MarqueeTile {
  src: string;
  title: string;
  project: DrakoProjectItem;
  designIndex: number;
}

const ALL_MARQUEE_TILES: MarqueeTile[] = DRAKO_PROJECTS.flatMap((project) =>
  project.designs.map((design, designIndex) => ({
    src: design.src,
    title: design.title,
    project,
    designIndex,
  })),
);

const ROW_ONE_TILES = ALL_MARQUEE_TILES.filter((_, idx) => idx % 2 === 0);
const ROW_TWO_TILES = ALL_MARQUEE_TILES.filter((_, idx) => idx % 2 === 1);

const CORNER_RESPONSIVE_POSITION: Record<string, string> = {
  egg: 'top-2 left-3 sm:top-0 sm:left-6 lg:top-0 lg:left-8 w-[54px] sm:w-[88px] lg:w-[118px]',
  flame: 'top-2 right-3 sm:top-0 sm:right-6 lg:top-0 lg:right-8 w-[56px] sm:w-[90px] lg:w-[122px]',
  scale: 'bottom-2 left-4 sm:bottom-0 sm:left-10 lg:bottom-0 lg:left-14 w-[52px] sm:w-[84px] lg:w-[110px]',
  arrow: 'bottom-2 right-3 sm:bottom-0 sm:right-8 lg:bottom-0 lg:right-12 w-[56px] sm:w-[92px] lg:w-[124px]',
};

function MarqueePosterStrip({
  tiles,
  xShift,
  onSelectDesign,
}: {
  tiles: MarqueeTile[];
  xShift: ReturnType<typeof useTransform<number, string>> | string;
  onSelectDesign: (project: DrakoProjectItem, designIndex: number) => void;
}) {
  const repeated = [...tiles, ...tiles];

  return (
    <motion.div style={{ x: xShift }} className="flex w-max items-center gap-3 sm:gap-4 lg:gap-5 px-2">
      {repeated.map((tile, idx) => (
        <button
          key={`${tile.src}-${idx}`}
          type="button"
          onClick={() => onSelectDesign(tile.project, tile.designIndex)}
          aria-label={`View ${tile.title}`}
          className="group relative h-[155px] w-[140px] sm:h-[210px] sm:w-[190px] lg:h-[250px] lg:w-[228px] shrink-0 overflow-hidden rounded-[16px] sm:rounded-[22px] border border-[#2A0A0C]/12 bg-[#EFE0DB] shadow-[0_10px_26px_-16px_rgba(42,10,12,0.2)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B0D18]"
        >
          <img
            src={tile.src}
            alt={tile.title}
            loading="eager"
            decoding="async"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
          />
        </button>
      ))}
    </motion.div>
  );
}

export function ShowcaseTopSections({
  onSelectDesign,
  onRequestContact,
}: ShowcaseTopSectionsProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const marqueeRef = useRef<HTMLElement | null>(null);

  const { scrollYProgress } = useScroll({
    target: marqueeRef,
    offset: ['start end', 'end start'],
  });

  const rowOneX = useTransform(scrollYProgress, [0, 1], ['0%', '-18%']);
  const rowTwoX = useTransform(scrollYProgress, [0, 1], ['-18%', '0%']);

  return (
    <>
      {/* 1. Dual Horizontal Poster Marquee Wall (matches 00:02 - 00:03 showcase strip) */}
      <section
        id="work-marquee"
        ref={marqueeRef}
        aria-label="Design Work Showcase Strip"
        className="relative z-10 w-full overflow-hidden bg-[#FBF5F4] border-t border-[#2A0A0C]/[0.06] pt-8 sm:pt-12 pb-6 sm:pb-10"
      >
        <div className="space-y-3 sm:space-y-4 lg:space-y-5">
          <MarqueePosterStrip
            tiles={ROW_ONE_TILES}
            xShift={prefersReducedMotion ? '0%' : rowOneX}
            onSelectDesign={onSelectDesign}
          />
          <MarqueePosterStrip
            tiles={ROW_TWO_TILES}
            xShift={prefersReducedMotion ? '-8%' : rowTwoX}
            onSelectDesign={onSelectDesign}
          />
        </div>
      </section>

      {/* 2. ABOUT ME Section with 4 Floating 3D Corner Props (matches 00:03 - 00:04) */}
      <section
        id="about-showcase"
        aria-label="About Me"
        className="relative z-10 w-full overflow-hidden bg-[#FBF5F4] text-[#2A0A0C] px-4 sm:px-8 lg:px-12 py-16 sm:py-24 lg:py-28"
      >
        <div className="relative max-w-[1160px] mx-auto min-h-[290px] sm:min-h-[400px] lg:min-h-[440px] flex items-center justify-center py-10 sm:py-16 px-10 sm:px-24 lg:px-36">
          {DRAKO_CORNER_PROPS.map((prop) => {
            const crop = computeSpriteCropStyle({
              sheetWidth: 2048,
              sheetHeight: 2048,
              boxWidth: prop.boxWidth,
              boxHeight: prop.boxHeight,
              boxX: prop.boxX,
              boxY: prop.boxY,
            });
            const posClass = CORNER_RESPONSIVE_POSITION[prop.id] ?? prop.positionClass;

            return (
              <motion.div
                key={prop.id}
                aria-hidden="true"
                initial={
                  prefersReducedMotion ? undefined : { opacity: 0, x: prop.offsetX * 0.45, scale: 0.9 }
                }
                whileInView={prefersReducedMotion ? undefined : { opacity: 1, x: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.75, delay: prop.delay, ease: [0.16, 1, 0.3, 1] }}
                style={{ aspectRatio: crop.aspectRatio }}
                className={`pointer-events-none absolute ${posClass} overflow-hidden select-none`}
              >
                <img
                  src={DRAKO_ABOUT_SPRITE_URL}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  style={{
                    width: crop.imgWidthPercent,
                    height: crop.imgHeightPercent,
                    left: crop.imgLeftPercent,
                    top: crop.imgTopPercent,
                  }}
                  className="absolute max-w-none mix-blend-multiply"
                />
              </motion.div>
            );
          })}

          <motion.div
            initial={prefersReducedMotion ? undefined : { opacity: 0, y: 18 }}
            whileInView={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 text-center max-w-[580px] mx-auto"
          >
            <h2 className="hero-heading font-black uppercase leading-[0.95] tracking-tight text-[clamp(2.5rem,7.2vw,4.75rem)]">
              About Me
            </h2>

            <p className="mt-5 sm:mt-6 text-[14.5px] sm:text-[16.5px] font-normal leading-[1.65] text-[#2A0A0C]/85">
              With more than five years of experience in design, I focus on branding, web design,
              and user experience. I truly enjoy working with businesses that aim to stand out and
              present their best image. Let&apos;s build something incredible together!
            </p>

            <div className="mt-7 sm:mt-9 flex justify-center">
              <button
                type="button"
                onClick={onRequestContact}
                data-testid="about-contact-cta"
                data-cursor-tone="accent"
                className="inline-flex items-center justify-center rounded-full bg-gradient-to-b from-[#9B1622] to-[#7D0A14] px-7 sm:px-9 py-3 sm:py-3.5 min-h-[46px] text-[12px] sm:text-[13px] font-bold uppercase tracking-[0.14em] text-white shadow-[0_12px_26px_-8px_rgba(139,13,24,0.5)] transition-all duration-200 hover:brightness-110 hover:-translate-y-0.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B0D18] focus-visible:ring-offset-2 whitespace-nowrap"
              >
                Contact Me
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 3. Dark Espresso Rounded SERVICES Section (matches 00:05 - 00:08) */}
      <section
        id="services-showcase"
        aria-label="Services"
        className="relative z-10 w-full bg-[#2A0A0C] text-[#FBF5F4] rounded-[28px] sm:rounded-[44px] lg:rounded-[54px] px-4 sm:px-8 lg:px-14 pt-14 sm:pt-20 pb-14 sm:pb-24"
      >
        <div className="max-w-[1040px] mx-auto">
          <motion.div
            initial={prefersReducedMotion ? undefined : { opacity: 0, y: 20 }}
            whileInView={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="text-center mb-10 sm:mb-14"
          >
            <h2 className="font-black uppercase leading-none tracking-tight text-white text-[clamp(2.75rem,7.5vw,4.75rem)]">
              Services
            </h2>
          </motion.div>

          <div className="divide-y divide-white/15 border-t border-b border-white/15">
            {DRAKO_SERVICES.map((service) => (
              <button
                key={service.number}
                type="button"
                onClick={onRequestContact}
                data-testid={`service-card-${service.number}`}
                aria-label={`Inquire about ${service.title}`}
                className="group w-full text-left py-6 sm:py-9 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-10 transition-colors hover:bg-white/[0.03] px-2 sm:px-4 rounded-xl cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
              >
                <div className="flex items-center gap-4 sm:gap-7 sm:w-[310px] lg:w-[370px] shrink-0">
                  <span className="text-[42px] sm:text-[58px] lg:text-[68px] font-black leading-none tracking-tight text-[#DF867B] tabular-nums shrink-0 transition-transform duration-200 group-hover:scale-105">
                    {service.number}
                  </span>
                  <h3 className="text-[18px] sm:text-[21px] lg:text-[22px] font-extrabold uppercase tracking-tight text-white">
                    {service.title}
                  </h3>
                </div>

                <div className="flex-1 flex items-center justify-between gap-4">
                  <p className="text-[14px] sm:text-[15.5px] font-light leading-[1.6] text-white/80">
                    {service.description}
                  </p>
                  <ArrowUpRight
                    aria-hidden="true"
                    className="hidden sm:block h-5 w-5 shrink-0 text-[#DF867B] opacity-0 -translate-x-1 transition-all duration-200 group-hover:opacity-100 group-hover:translate-x-0"
                  />
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

export function ShowcaseFooter({ onBackToIntro, onOpenSkills }: ShowcaseFooterProps) {
  return (
    <footer
      aria-label="Sudip Social Links"
      className="relative z-10 w-full bg-[#FBF5F4] text-[#2A0A0C] px-4 sm:px-7 lg:px-10 pb-12 sm:pb-16"
    >
      <div className="max-w-[920px] mx-auto pt-6 border-t border-[#2A0A0C]/15 flex flex-wrap items-center justify-between gap-4">
        <p className="text-xs font-medium uppercase tracking-widest text-[#2A0A0C]/65">
          Sudip Pangali · Connect
        </p>

        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
          {PORTFOLIO_SOCIAL_LINKS.map((social) => (
            <a
              key={`footer-${social.id}`}
              href={social.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={social.ariaLabel}
              className="inline-flex items-center gap-2 rounded-full border border-[#2A0A0C]/20 bg-white/85 px-4 py-2 min-h-[40px] text-xs font-semibold text-[#2A0A0C] transition-colors hover:bg-white whitespace-nowrap shrink-0 cursor-pointer"
            >
              {social.id === 'github' ? (
                <GitHubLogo className="h-3.5 w-3.5 text-[#8B0D18] shrink-0" />
              ) : (
                <LinkedInLogo className="h-3.5 w-3.5 text-[#8B0D18] shrink-0" />
              )}
              <span>{social.label}</span>
              <ArrowUpRight className="h-3.5 w-3.5 opacity-60" aria-hidden="true" />
            </a>
          ))}

          <button
            type="button"
            onClick={onOpenSkills}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#2A0A0C]/20 bg-white/85 px-4 py-2 min-h-[40px] text-xs font-semibold text-[#2A0A0C] transition-colors hover:bg-white hover:text-[#8B0D18] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Shield className="h-3.5 w-3.5 text-[#8B0D18]" aria-hidden="true" />
            <span>Skills &amp; Labs</span>
          </button>

          <button
            type="button"
            onClick={onBackToIntro}
            data-testid="back-to-intro"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#2A0A0C]/20 bg-white/85 px-4 py-2 min-h-[40px] text-xs font-semibold text-[#2A0A0C] transition-colors hover:bg-white hover:text-[#8B0D18] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowUp className="h-3.5 w-3.5 text-[#8B0D18]" aria-hidden="true" />
            <span>Back to Top</span>
          </button>
        </div>
      </div>
    </footer>
  );
}
