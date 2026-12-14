import { useEffect, useRef, useState, type RefObject } from 'react';
import { motion, useScroll, useTransform, type MotionValue } from 'motion/react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import {
  DRAKO_ABOUT_SPRITE_URL,
  DRAKO_CORNER_PROPS,
  DRAKO_HERO_PORTRAIT_URL,
  DRAKO_PROJECTS,
  DRAKO_SERVICES,
  type DrakoProjectItem,
} from '../../data/drakoData';
import { computeMarqueeOffset, computeStickyCardTargetScale } from '../../utils/smoothScroll';
import {
  AnimatedText,
  ContactButton,
  FadeIn,
  LiveProjectButton,
  Magnet,
  SpriteProp,
} from './DrakoPrimitives';

interface DrakoPortfolioProps {
  scrollContainerRef: RefObject<HTMLDivElement | null>;
  onScrollToTarget: (targetY: number) => void;
  onRequestContact: () => void;
}

const VERIFIED_SHOWCASE_TILES = DRAKO_PROJECTS.flatMap((project) =>
  project.designs.map((design) => design.src),
);
const ROW_1_TILES = [...VERIFIED_SHOWCASE_TILES.slice(0, 9), ...VERIFIED_SHOWCASE_TILES.slice(0, 9)];
const ROW_2_TILES = [...VERIFIED_SHOWCASE_TILES.slice(9), ...VERIFIED_SHOWCASE_TILES.slice(9)];

interface PreviewState {
  project: DrakoProjectItem;
  designIndex: number;
}

function DesignTileButton({
  src,
  title,
  aspectClass,
  roundedClass,
  onClick,
}: {
  src: string;
  title: string;
  aspectClass: string;
  roundedClass: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`View ${title}`}
      className={`group relative ${aspectClass} w-full overflow-hidden ${roundedClass} border border-[#2A0A0C]/15 bg-[#EFE0DB] text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B01721]`}
    >
      <img
        src={src}
        alt={title}
        loading="lazy"
        decoding="async"
        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
      />
    </button>
  );
}

function ProjectStackCard({
  project,
  index,
  totalCards,
  progress,
  onSelectDesign,
}: {
  project: DrakoProjectItem;
  index: number;
  totalCards: number;
  progress: MotionValue<number>;
  onSelectDesign: (project: DrakoProjectItem, designIndex: number) => void;
}) {
  const targetScale = computeStickyCardTargetScale(index, totalCards);
  const startRange = index / totalCards;
  const scale = useTransform(progress, [startRange, 1], [1, targetScale]);
  const isLastCard = index === totalCards - 1;

  return (
    <div className={`${isLastCard ? 'pb-4' : 'h-[470px]'} flex items-start justify-center`}>
      <motion.article
        style={{
          scale,
          top: `${10 + index * 14}px`,
          transformOrigin: 'top center',
        }}
        className="sticky w-full rounded-[34px] border-2 border-[#2A0A0C] bg-[#F9EBE7] p-4 shadow-[0_12px_32px_-18px_rgba(42,10,12,0.18)]"
      >
        <div className="flex items-center justify-between gap-4 pb-3">
          <div className="flex items-center gap-3.5 min-w-0">
            <span className="text-[40px] font-black leading-none tracking-tight text-[#2A0A0C]">
              {project.number}
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-medium uppercase tracking-widest text-[#2A0A0C]/65">
                {project.category}
              </p>
              <h3 className="text-[19px] font-bold uppercase tracking-tight text-[#2A0A0C] truncate">
                {project.title}
              </h3>
            </div>
          </div>
          <LiveProjectButton onClick={() => onSelectDesign(project, 0)} />
        </div>

        {(project.layout === 'posters-3' || project.layout === 'posters-4') && (
          <div
            className={
              project.layout === 'posters-4'
                ? 'grid grid-cols-4 gap-2.5 py-3'
                : 'grid grid-cols-3 gap-3'
            }
          >
            {project.designs.map((design, idx) => (
              <DesignTileButton
                key={design.src}
                src={design.src}
                title={design.title}
                aspectClass="aspect-[4/5]"
                roundedClass={project.layout === 'posters-4' ? 'rounded-[20px]' : 'rounded-[22px]'}
                onClick={() => onSelectDesign(project, idx)}
              />
            ))}
          </div>
        )}

        {project.layout === 'thumbnails-5' && (
          <div className="flex flex-col gap-2.5">
            <div className="grid grid-cols-2 gap-2.5">
              {project.designs.slice(0, 2).map((design, idx) => (
                <DesignTileButton
                  key={design.src}
                  src={design.src}
                  title={design.title}
                  aspectClass="aspect-video"
                  roundedClass="rounded-[18px]"
                  onClick={() => onSelectDesign(project, idx)}
                />
              ))}
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              {project.designs.slice(2, 5).map((design, idx) => (
                <DesignTileButton
                  key={design.src}
                  src={design.src}
                  title={design.title}
                  aspectClass="aspect-video"
                  roundedClass="rounded-[16px]"
                  onClick={() => onSelectDesign(project, idx + 2)}
                />
              ))}
            </div>
          </div>
        )}
      </motion.article>
    </div>
  );
}

export function DrakoPortfolio({
  scrollContainerRef,
  onScrollToTarget,
  onRequestContact,
}: DrakoPortfolioProps) {
  const marqueeSectionRef = useRef<HTMLElement | null>(null);
  const row1Ref = useRef<HTMLDivElement | null>(null);
  const row2Ref = useRef<HTMLDivElement | null>(null);
  const aboutRef = useRef<HTMLElement | null>(null);
  const servicesRef = useRef<HTMLElement | null>(null);
  const projectsRef = useRef<HTMLElement | null>(null);
  const [previewState, setPreviewState] = useState<PreviewState | null>(null);

  const { scrollYProgress: projectsProgress } = useScroll({
    container: scrollContainerRef,
    target: projectsRef,
    offset: ['start start', 'end end'],
  });

  // Coalesced DOM-transform marquee updates driven by laptop screen scrollTop
  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    let rafId: number | null = null;
    const updateMarquee = () => {
      rafId = null;
      const section = marqueeSectionRef.current;
      if (!section) return;
      const offset = computeMarqueeOffset(
        container.scrollTop,
        section.offsetTop,
        container.clientHeight,
      );
      if (row1Ref.current) {
        row1Ref.current.style.transform = `translate3d(${(offset - 200).toFixed(2)}px, 0, 0)`;
      }
      if (row2Ref.current) {
        row2Ref.current.style.transform = `translate3d(${(-(offset - 200)).toFixed(2)}px, 0, 0)`;
      }
    };

    const onScroll = () => {
      if (rafId === null) {
        rafId = requestAnimationFrame(updateMarquee);
      }
    };

    updateMarquee();
    container.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      container.removeEventListener('scroll', onScroll);
    };
  }, [scrollContainerRef]);

  const scrollSectionIntoLaptop = (ref: RefObject<HTMLElement | null>) => {
    const target = ref.current;
    if (target) {
      onScrollToTarget(target.offsetTop);
    }
  };

  useEffect(() => {
    if (!previewState) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setPreviewState(null);
      } else if (event.key === 'ArrowLeft') {
        setPreviewState((prev) =>
          prev
            ? {
                project: prev.project,
                designIndex:
                  (prev.designIndex - 1 + prev.project.designs.length) % prev.project.designs.length,
              }
            : null,
        );
      } else if (event.key === 'ArrowRight') {
        setPreviewState((prev) =>
          prev
            ? {
                project: prev.project,
                designIndex: (prev.designIndex + 1) % prev.project.designs.length,
              }
            : null,
        );
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [previewState]);

  return (
    <div
      data-testid="drako-portfolio"
      className="drako-root relative w-full min-h-full bg-[#F9EBE7] text-[#2A0A0C] overflow-x-clip"
    >
      {/* 1. HERO SECTION */}
      <section
        id="drako-hero"
        aria-label="Sudip Creative Hero"
        className="relative h-[605px] w-full flex flex-col justify-between overflow-x-clip"
      >
        <FadeIn delay={0} y={-20} duration={0.65} scrollContainerRef={scrollContainerRef}>
          <nav
            aria-label="Sudip Portfolio Navigation"
            className="flex items-center justify-between px-8 pt-6 relative z-20"
          >
            <button
              type="button"
              onClick={() => scrollSectionIntoLaptop(aboutRef)}
              className="text-base font-medium uppercase tracking-wider text-[#2A0A0C] transition-opacity duration-200 hover:opacity-70 cursor-pointer"
            >
              About
            </button>
            <button
              type="button"
              onClick={() => scrollSectionIntoLaptop(servicesRef)}
              className="text-base font-medium uppercase tracking-wider text-[#2A0A0C] transition-opacity duration-200 hover:opacity-70 cursor-pointer"
            >
              Price
            </button>
            <button
              type="button"
              onClick={() => scrollSectionIntoLaptop(projectsRef)}
              className="text-base font-medium uppercase tracking-wider text-[#2A0A0C] transition-opacity duration-200 hover:opacity-70 cursor-pointer"
            >
              Projects
            </button>
            <button
              type="button"
              onClick={onRequestContact}
              className="text-base font-medium uppercase tracking-wider text-[#2A0A0C] transition-opacity duration-200 hover:opacity-70 cursor-pointer"
            >
              Contact
            </button>
          </nav>
        </FadeIn>

        <div className="px-5 overflow-hidden -mt-2 relative z-0">
          <FadeIn delay={0.15} y={40} scrollContainerRef={scrollContainerRef}>
            <h1 className="hero-heading font-black uppercase tracking-[-0.02em] leading-[0.85] whitespace-nowrap w-full text-[12.6cqw] text-center">
              Hi, i&apos;m sudip
            </h1>
          </FadeIn>
        </div>

        <div className="flex justify-between items-end px-8 pb-8 relative z-20 mt-auto">
          <FadeIn delay={0.35} y={20} scrollContainerRef={scrollContainerRef}>
            <p className="max-w-[205px] text-[13px] font-light uppercase tracking-wide leading-snug text-[#2A0A0C]">
              a 3d creator forging legendary worlds out of fire
            </p>
          </FadeIn>

          <FadeIn delay={0.5} y={20} scrollContainerRef={scrollContainerRef}>
            <ContactButton onClick={onRequestContact} />
          </FadeIn>
        </div>

        <div className="absolute left-1/2 bottom-8 -translate-x-1/2 z-10 w-[395px] pointer-events-auto">
          <FadeIn delay={0.6} y={30} scrollContainerRef={scrollContainerRef}>
            <Magnet
              padding={150}
              strength={3}
              activeTransition="transform 0.3s ease-out"
              inactiveTransition="transform 0.6s ease-in-out"
            >
              <img
                src={DRAKO_HERO_PORTRAIT_URL}
                alt="Sudip stylized 3D portrait"
                decoding="async"
                className="w-full h-auto block select-none pointer-events-none drop-shadow-[0_18px_28px_rgba(42,10,12,0.2)]"
              />
            </Magnet>
          </FadeIn>
        </div>
      </section>

      {/* 2. MARQUEE SECTION */}
      <section
        ref={marqueeSectionRef}
        aria-label="Showcase Motion Gallery"
        className="bg-[#F9EBE7] pt-24 pb-10 overflow-hidden"
      >
        <div className="flex flex-col gap-3">
          <div
            ref={row1Ref}
            style={{ willChange: 'transform' }}
            className="flex items-center gap-3 -ml-[620px]"
          >
            {ROW_1_TILES.map((src, idx) => (
              <img
                key={`r1-${idx}`}
                src={src}
                alt={`Portfolio motion preview ${idx + 1}`}
                loading="lazy"
                decoding="async"
                className="h-[178px] w-[276px] shrink-0 rounded-2xl object-cover bg-[#EFE0DB]"
              />
            ))}
          </div>

          <div
            ref={row2Ref}
            style={{ willChange: 'transform' }}
            className="flex items-center gap-3 -ml-[260px]"
          >
            {ROW_2_TILES.map((src, idx) => (
              <img
                key={`r2-${idx}`}
                src={src}
                alt={`Portfolio craft preview ${idx + 1}`}
                loading="lazy"
                decoding="async"
                className="h-[178px] w-[276px] shrink-0 rounded-2xl object-cover bg-[#EFE0DB]"
              />
            ))}
          </div>
        </div>
      </section>

      {/* 3. ABOUT SECTION */}
      <section
        id="drako-about"
        ref={aboutRef}
        aria-label="About Sudip"
        className="relative min-h-[605px] px-8 py-20 flex flex-col items-center justify-center overflow-hidden"
      >
        {DRAKO_CORNER_PROPS.map((prop) => (
          <div
            key={prop.id}
            className={`absolute pointer-events-none ${prop.positionClass}`}
          >
            <FadeIn
              delay={prop.delay}
              x={prop.offsetX}
              y={0}
              duration={0.9}
              scrollContainerRef={scrollContainerRef}
            >
              <SpriteProp
                sheetUrl={DRAKO_ABOUT_SPRITE_URL}
                label={prop.label}
                boxWidth={prop.boxWidth}
                boxHeight={prop.boxHeight}
                boxX={prop.boxX}
                boxY={prop.boxY}
              />
            </FadeIn>
          </div>
        ))}

        <div className="relative z-10 flex flex-col items-center text-center gap-10">
          <FadeIn delay={0} y={40} scrollContainerRef={scrollContainerRef}>
            <h2 className="hero-heading font-black uppercase leading-none tracking-tight text-[86px]">
              About me
            </h2>
          </FadeIn>

          <AnimatedText
            text="With more than five years of experience in design, i focus on branding, web design, and user experience, i truly enjoy working with businesses that aim to stand out and present their best image. Let's build something incredible together!"
            scrollContainerRef={scrollContainerRef}
            className="text-[#2A0A0C] font-medium text-center leading-relaxed max-w-[460px] text-[15px]"
          />

          <div className="pt-4">
            <ContactButton onClick={onRequestContact} />
          </div>
        </div>
      </section>

      {/* 4. SERVICES SECTION */}
      <section
        id="drako-services"
        ref={servicesRef}
        data-cursor-surface="dark"
        aria-label="Services and Craft"
        className="bg-[#2A0A0C] text-[#F9EBE7] rounded-t-[40px] px-8 py-20"
      >
        <FadeIn y={35} scrollContainerRef={scrollContainerRef}>
          <h2 className="text-center font-black uppercase leading-none tracking-tight text-[88px] text-[#F9EBE7] mb-14">
            Services
          </h2>
        </FadeIn>

        <div className="max-w-4xl mx-auto">
          {DRAKO_SERVICES.map((service, index) => (
            <FadeIn
              key={service.number}
              delay={index * 0.1}
              y={24}
              scrollContainerRef={scrollContainerRef}
            >
              <div
                className={`flex items-start justify-between gap-8 py-8 ${
                  index < DRAKO_SERVICES.length - 1 ? 'border-b border-[#F9EBE7]/15' : ''
                }`}
              >
                <span className="font-black leading-none text-[72px] text-[#F9EBE7] shrink-0">
                  {service.number}
                </span>
                <div className="flex-1 pt-1">
                  <h3 className="font-medium uppercase text-[20px] tracking-wide text-[#F9EBE7]">
                    {service.title}
                  </h3>
                  <p className="mt-2 font-light leading-relaxed max-w-xl text-[13.5px] text-[#F9EBE7]/60">
                    {service.description}
                  </p>
                </div>
              </div>
            </FadeIn>
          ))}
        </div>
      </section>

      {/* 5. PROJECTS SECTION */}
      <section
        id="drako-projects"
        ref={projectsRef}
        aria-label="Featured Projects"
        className="relative z-10 bg-[#F9EBE7] rounded-t-[40px] -mt-10 px-8 pt-16 pb-16"
      >
        <FadeIn y={35} scrollContainerRef={scrollContainerRef}>
          <h2 className="hero-heading text-center font-black uppercase leading-none tracking-tight text-[88px] mb-10">
            Project
          </h2>
        </FadeIn>

        <div className="max-w-4xl mx-auto">
          {DRAKO_PROJECTS.map((project, index) => (
            <ProjectStackCard
              key={project.number}
              project={project}
              index={index}
              totalCards={DRAKO_PROJECTS.length}
              progress={projectsProgress}
              onSelectDesign={(selectedProject, designIndex) =>
                setPreviewState({ project: selectedProject, designIndex })
              }
            />
          ))}
        </div>
      </section>

      {previewState && (() => {
        const { project, designIndex } = previewState;
        const designs = project.designs;
        const activeDesign = designs[designIndex] ?? designs[0];
        const stepDesign = (delta: number) => {
          const nextIndex = (designIndex + delta + designs.length) % designs.length;
          setPreviewState({ project, designIndex: nextIndex });
        };

        return (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`${activeDesign.title} design preview`}
            className="sticky bottom-3 mx-auto z-40 w-[94%] max-w-[760px] rounded-[26px] border-2 border-[#2A0A0C] bg-[#F9EBE7]/96 backdrop-blur-md p-4 shadow-2xl"
          >
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#2A0A0C]/10">
              <div className="min-w-0">
                <span className="text-[10px] font-semibold uppercase tracking-widest text-[#B01721]">
                  {project.number} · {project.category} · {designIndex + 1} / {designs.length}
                </span>
                <h4 className="text-base font-bold uppercase text-[#2A0A0C] truncate">
                  {activeDesign.title}
                </h4>
                <p className="text-[11px] font-light text-[#2A0A0C]/70 truncate">
                  {activeDesign.subtitle}
                </p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => stepDesign(-1)}
                  aria-label="Previous design in series"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#2A0A0C]/20 text-[#2A0A0C] hover:bg-[#2A0A0C]/10 cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => stepDesign(1)}
                  aria-label="Next design in series"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#2A0A0C]/20 text-[#2A0A0C] hover:bg-[#2A0A0C]/10 cursor-pointer"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
                <ContactButton
                  onClick={() => {
                    setPreviewState(null);
                    onRequestContact();
                  }}
                  className="!px-4 !py-1.5 !text-[10px]"
                />
                <button
                  type="button"
                  onClick={() => setPreviewState(null)}
                  aria-label="Close project preview"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#2A0A0C]/20 text-[#2A0A0C] hover:bg-[#2A0A0C]/10 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="mt-3 flex items-center justify-center rounded-2xl bg-[#EFE0DB]/75 p-2.5 border border-[#2A0A0C]/10">
              <img
                src={activeDesign.src}
                alt={activeDesign.title}
                className="max-h-[380px] w-auto max-w-full rounded-xl object-contain shadow-sm"
              />
            </div>
          </div>
        );
      })()}
    </div>
  );
}
