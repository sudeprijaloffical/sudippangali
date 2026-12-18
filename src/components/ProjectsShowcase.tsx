import { useEffect, useRef, useState, type Dispatch, type SetStateAction } from 'react';
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'motion/react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { DRAKO_PROJECTS, type DrakoProjectItem } from '../data/drakoData';
import { computeStickyCardTargetScale } from '../utils/smoothScroll';

export interface ProjectPreviewState {
  project: DrakoProjectItem;
  designIndex: number;
}

interface ProjectsShowcaseProps {
  onRequestContact: () => void;
  previewState?: ProjectPreviewState | null;
  onPreviewChange?: Dispatch<SetStateAction<ProjectPreviewState | null>>;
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
      className={`group relative ${aspectClass} w-full overflow-hidden ${roundedClass} border border-[#2A0A0C]/15 bg-[#EFE0DB] text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B0D18]`}
    >
      <img
        src={src}
        alt={title}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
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
  prefersReducedMotion,
  onSelectDesign,
}: {
  project: DrakoProjectItem;
  index: number;
  totalCards: number;
  progress: MotionValue<number>;
  prefersReducedMotion: boolean;
  onSelectDesign: (project: DrakoProjectItem, designIndex: number) => void;
}) {
  const targetScale = prefersReducedMotion ? 1 : computeStickyCardTargetScale(index, totalCards);
  const startRange = index / totalCards;
  const scale = useTransform(progress, [startRange, 1], [1, targetScale]);
  const isLastCard = index === totalCards - 1;

  const travelHeightClass =
    project.layout === 'posters-4'
      ? 'md:h-[380px] lg:h-[420px]'
      : 'md:h-[465px] lg:h-[520px]';

  return (
    <div
      className={`${
        isLastCard ? 'pb-2 sm:pb-4' : `mb-6 md:mb-0 ${travelHeightClass}`
      } flex items-start justify-center`}
    >
      <motion.article
        data-testid={`project-card-${project.number}`}
        style={{
          scale: prefersReducedMotion ? 1 : scale,
          top: `${20 + index * 16}px`,
          transformOrigin: 'top center',
        }}
        className="md:sticky w-full rounded-[26px] sm:rounded-[34px] border-2 border-[#2A0A0C] bg-[#F9EBE7] p-3.5 sm:p-5 shadow-[0_14px_36px_-18px_rgba(42,10,12,0.2)]"
      >
        <div className="flex items-center justify-between gap-2.5 sm:gap-4 pb-3 sm:pb-3.5">
          <div className="flex items-center gap-2.5 sm:gap-4 min-w-0">
            <span className="text-[28px] sm:text-[42px] font-black leading-none tracking-tight text-[#2A0A0C] shrink-0">
              {project.number}
            </span>
            <div className="min-w-0">
              <p className="text-[10px] sm:text-[11px] font-medium uppercase tracking-widest text-[#2A0A0C]/65 truncate">
                {project.category}
              </p>
              <h3 className="text-[14px] sm:text-[20px] font-bold uppercase leading-[1.15] tracking-tight text-[#2A0A0C]">
                {project.title}
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onSelectDesign(project, 0)}
            className="rounded-full border-2 border-[#2A0A0C] text-[#2A0A0C] font-medium uppercase tracking-widest px-3 sm:px-6 py-1.5 sm:py-2 text-[10px] sm:text-xs transition-colors duration-200 hover:bg-[#2A0A0C]/10 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B0D18]"
          >
            Live Project
          </button>
        </div>

        {(project.layout === 'posters-3' || project.layout === 'posters-4') && (
          <div
            className={
              project.layout === 'posters-4'
                ? 'grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3 py-1 sm:py-2'
                : 'grid grid-cols-3 gap-2 sm:gap-3'
            }
          >
            {project.designs.map((design, idx) => (
              <DesignTileButton
                key={design.src}
                src={design.src}
                title={design.title}
                aspectClass="aspect-[4/5]"
                roundedClass={
                  project.layout === 'posters-4'
                    ? 'rounded-[14px] sm:rounded-[20px]'
                    : 'rounded-[14px] sm:rounded-[22px]'
                }
                onClick={() => onSelectDesign(project, idx)}
              />
            ))}
          </div>
        )}

        {project.layout === 'thumbnails-5' && (
          <div className="flex flex-col gap-2 sm:gap-2.5">
            <div className="grid grid-cols-2 gap-2 sm:gap-2.5">
              {project.designs.slice(0, 2).map((design, idx) => (
                <DesignTileButton
                  key={design.src}
                  src={design.src}
                  title={design.title}
                  aspectClass="aspect-video"
                  roundedClass="rounded-[12px] sm:rounded-[18px]"
                  onClick={() => onSelectDesign(project, idx)}
                />
              ))}
            </div>
            <div className="grid grid-cols-3 gap-2 sm:gap-2.5">
              {project.designs.slice(2, 5).map((design, idx) => (
                <DesignTileButton
                  key={design.src}
                  src={design.src}
                  title={design.title}
                  aspectClass="aspect-video"
                  roundedClass="rounded-[10px] sm:rounded-[16px]"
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

export function ProjectsShowcase({
  onRequestContact,
  previewState: controlledPreview,
  onPreviewChange,
}: ProjectsShowcaseProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const projectsRef = useRef<HTMLElement | null>(null);
  const [internalPreview, setInternalPreview] = useState<ProjectPreviewState | null>(null);
  const previewState = controlledPreview !== undefined ? controlledPreview : internalPreview;
  const setPreviewState = onPreviewChange ?? setInternalPreview;
  const isPreviewOpen = Boolean(previewState);

  const { scrollYProgress: projectsProgress } = useScroll({
    target: projectsRef,
    offset: ['start start', 'end end'],
  });

  useEffect(() => {
    if (!isPreviewOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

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
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isPreviewOpen, setPreviewState]);

  return (
    <section
      id="projects-showcase"
      ref={projectsRef}
      aria-label="Featured Projects"
      className="relative z-10 w-full bg-[#FBF5F4] text-[#2A0A0C] px-4 sm:px-7 lg:px-10 pt-14 sm:pt-20 pb-16 sm:pb-20"
    >
      <div className="max-w-[920px] mx-auto">
        <motion.div
          initial={prefersReducedMotion ? undefined : { opacity: 0, y: 24 }}
          whileInView={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
        >
          <h2 className="hero-heading text-center font-black uppercase leading-none tracking-tight text-[clamp(3.25rem,8vw,5.5rem)] mb-8 sm:mb-12">
            Project
          </h2>
        </motion.div>

        <div>
          {DRAKO_PROJECTS.map((project, index) => (
            <ProjectStackCard
              key={project.number}
              project={project}
              index={index}
              totalCards={DRAKO_PROJECTS.length}
              progress={projectsProgress}
              prefersReducedMotion={prefersReducedMotion}
              onSelectDesign={(selectedProject, designIndex) =>
                setPreviewState({ project: selectedProject, designIndex })
              }
            />
          ))}
        </div>

      </div>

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
            onClick={() => setPreviewState(null)}
            className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#2A0A0C]/45 backdrop-blur-[6px]"
          >
            <div
              onClick={(event) => event.stopPropagation()}
              className="w-full max-w-[780px] max-h-[92vh] overflow-y-auto rounded-[24px] sm:rounded-[26px] border-2 border-[#2A0A0C] bg-[#F9EBE7]/96 backdrop-blur-md p-3.5 sm:p-5 shadow-2xl"
            >
              <div className="flex flex-wrap items-center justify-between gap-2.5 sm:gap-3 pb-3 border-b border-[#2A0A0C]/10">
                <div className="min-w-0 flex-1">
                  <span className="text-[10.5px] font-semibold uppercase tracking-widest text-[#8B0D18]">
                    {project.number} · {project.category} · {designIndex + 1} / {designs.length}
                  </span>
                  <h4 className="text-base sm:text-lg font-bold uppercase text-[#2A0A0C] truncate">
                    {activeDesign.title}
                  </h4>
                  <p className="text-xs font-light text-[#2A0A0C]/70 truncate">
                    {activeDesign.subtitle}
                  </p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => stepDesign(-1)}
                    aria-label="Previous design in series"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#2A0A0C]/20 text-[#2A0A0C] hover:bg-[#2A0A0C]/10 cursor-pointer"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => stepDesign(1)}
                    aria-label="Next design in series"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#2A0A0C]/20 text-[#2A0A0C] hover:bg-[#2A0A0C]/10 cursor-pointer"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPreviewState(null);
                      onRequestContact();
                    }}
                    data-cursor-tone="accent"
                    className="hidden sm:inline-flex items-center rounded-full bg-gradient-to-b from-[#9B1622] to-[#7D0A14] px-4 py-2 min-h-[40px] text-[11px] font-semibold uppercase tracking-widest text-white shadow-sm hover:brightness-110 whitespace-nowrap cursor-pointer"
                  >
                    Contact Me
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewState(null)}
                    aria-label="Close project preview"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#2A0A0C]/20 text-[#2A0A0C] hover:bg-[#2A0A0C]/10 cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="mt-3 flex items-center justify-center rounded-2xl bg-[#EFE0DB]/75 p-2.5 sm:p-3 border border-[#2A0A0C]/10">
                <img
                  src={activeDesign.src}
                  alt={activeDesign.title}
                  className="max-h-[58vh] sm:max-h-[62vh] w-auto max-w-full rounded-xl object-contain shadow-sm"
                />
              </div>

              <div className="mt-3 sm:hidden flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setPreviewState(null);
                    onRequestContact();
                  }}
                  data-cursor-tone="accent"
                  className="w-full inline-flex items-center justify-center rounded-full bg-gradient-to-b from-[#9B1622] to-[#7D0A14] px-4 py-2.5 min-h-[44px] text-[11.5px] font-semibold uppercase tracking-widest text-white shadow-sm hover:brightness-110 whitespace-nowrap cursor-pointer"
                >
                  Contact Me
                </button>
              </div>
            </div>
          </div>
        );
      })()}
    </section>
  );
}
