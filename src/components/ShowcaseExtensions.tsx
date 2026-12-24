import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import {
  DRAKO_ABOUT_SPRITE_URL,
  DRAKO_CORNER_PROPS,
  DRAKO_PROJECTS,
  type DrakoProjectItem,
} from '../data/drakoData';
import { RESUME_PROFILE } from '../config/resume';
import { computeSpriteCropStyle } from '../utils/smoothScroll';

interface ShowcaseTopSectionsProps {
  onSelectDesign: (project: DrakoProjectItem, designIndex: number) => void;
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
              {RESUME_PROFILE.introduction}
            </p>
          </motion.div>
        </div>
      </section>
    </>
  );
}
