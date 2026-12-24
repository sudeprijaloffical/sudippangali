import { useCallback, useEffect, useMemo, useState, type Dispatch, type SetStateAction } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, X } from 'lucide-react';
import {
  DRAKO_PROJECTS,
  DRAKO_SERVICES,
  type DrakoDesignAsset,
  type DrakoProjectItem,
} from '../data/drakoData';

export interface ProjectPreviewState {
  project: DrakoProjectItem;
  designIndex: number;
}

interface ProjectsShowcaseProps {
  onRequestContact: () => void;
  previewState?: ProjectPreviewState | null;
  onPreviewChange?: Dispatch<SetStateAction<ProjectPreviewState | null>>;
}

const SERVICE_DELIVERABLES: Record<string, string> = {
  '01': 'Click-worthy YouTube thumbnails, cutout retouching, lighting pops & bold headline hierarchy.',
  '02': 'Product launch posts, promotional carousels, festive creatives & story/feed-ready sizing.',
  '03': 'Logos, color systems, podcast/show key art & consistent brand visual templates.',
  '04': 'Print-ready posters, packaging mockups, typography systems & editorial compositions.',
};

interface SlideCardItem {
  design: DrakoDesignAsset;
  project: DrakoProjectItem;
  designIndex: number;
}

interface ProjectSlideGroup {
  number: string;
  category: string;
  title: string;
  items: SlideCardItem[];
}

const PROJECT_SLIDES: ProjectSlideGroup[] = [
  // Slide 1: Product Key Visuals (3 cards)
  {
    number: DRAKO_PROJECTS[0].number,
    category: DRAKO_PROJECTS[0].category,
    title: DRAKO_PROJECTS[0].title,
    items: DRAKO_PROJECTS[0].designs.map((design, designIndex) => ({
      design,
      project: DRAKO_PROJECTS[0],
      designIndex,
    })),
  },
  // Slide 2: Commercial Campaigns (ALL 4 cards including e-Planet Ganesh Chaturthi)
  {
    number: DRAKO_PROJECTS[1].number,
    category: DRAKO_PROJECTS[1].category,
    title: DRAKO_PROJECTS[1].title,
    items: DRAKO_PROJECTS[1].designs.map((design, designIndex) => ({
      design,
      project: DRAKO_PROJECTS[1],
      designIndex,
    })),
  },
  // Slide 3: Food & Packaging (3 cards)
  {
    number: DRAKO_PROJECTS[2].number,
    category: DRAKO_PROJECTS[2].category,
    title: DRAKO_PROJECTS[2].title,
    items: DRAKO_PROJECTS[2].designs.map((design, designIndex) => ({
      design,
      project: DRAKO_PROJECTS[2],
      designIndex,
    })),
  },
  // Slide 4: Culture & Identity (ALL 3 editorial & print projects previously hidden)
  {
    number: DRAKO_PROJECTS[3].number,
    category: DRAKO_PROJECTS[3].category,
    title: DRAKO_PROJECTS[3].title,
    items: DRAKO_PROJECTS[3].designs.map((design, designIndex) => ({
      design,
      project: DRAKO_PROJECTS[3],
      designIndex,
    })),
  },
];

const TOTAL_DESIGN_COUNT = DRAKO_PROJECTS.reduce((acc, p) => acc + p.designs.length, 0);

const THUMBNAIL_PROJECT = DRAKO_PROJECTS.find((p) => p.layout === 'thumbnails-5') ?? DRAKO_PROJECTS[4];

const THUMBNAIL_PAGES: SlideCardItem[][] = [
  // Page 1: Nakhipot, Boudha, Pokhara Meat Hunt, Current Point (matches exact 4-card strip)
  [0, 1, 3, 4].map((idx) => ({
    design: THUMBNAIL_PROJECT.designs[idx],
    project: THUMBNAIL_PROJECT,
    designIndex: idx,
  })),
  // Page 2: Chicken Diamond + Boudha + Current Point + Nakhipot
  [2, 1, 4, 0].map((idx) => ({
    design: THUMBNAIL_PROJECT.designs[idx],
    project: THUMBNAIL_PROJECT,
    designIndex: idx,
  })),
  // Page 3: Pokhara Meat Hunt + Chicken Diamond + Nakhipot + Boudha
  [3, 2, 0, 1].map((idx) => ({
    design: THUMBNAIL_PROJECT.designs[idx],
    project: THUMBNAIL_PROJECT,
    designIndex: idx,
  })),
];

const slideVariants = {
  enter: (dir: number) => ({
    opacity: 0,
    x: dir >= 0 ? 44 : -44,
  }),
  center: {
    opacity: 1,
    x: 0,
  },
  exit: (dir: number) => ({
    opacity: 0,
    x: dir >= 0 ? -44 : 44,
  }),
};

export function ProjectsShowcase({
  onRequestContact,
  previewState: controlledPreview,
  onPreviewChange,
}: ProjectsShowcaseProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [internalPreview, setInternalPreview] = useState<ProjectPreviewState | null>(null);
  const previewState = controlledPreview !== undefined ? controlledPreview : internalPreview;
  const setPreviewState = onPreviewChange ?? setInternalPreview;
  const isPreviewOpen = Boolean(previewState);

  const [projectSlide, setProjectSlide] = useState(0);
  const [projectDir, setProjectDir] = useState(1);

  const [thumbPage, setThumbPage] = useState(0);
  const [thumbDir, setThumbDir] = useState(1);

  const [allProjectsOpen, setAllProjectsOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string>('all');

  const [expandedService, setExpandedService] = useState<string | null>(null);

  const goProjectSlide = useCallback((nextIndex: number, direction?: number) => {
    setProjectSlide((prev) => {
      const target = (nextIndex + PROJECT_SLIDES.length) % PROJECT_SLIDES.length;
      setProjectDir(direction ?? (target >= prev ? 1 : -1));
      return target;
    });
  }, []);

  const goThumbPage = useCallback((nextIndex: number, direction?: number) => {
    setThumbPage((prev) => {
      const target = (nextIndex + THUMBNAIL_PAGES.length) % THUMBNAIL_PAGES.length;
      setThumbDir(direction ?? (target >= prev ? 1 : -1));
      return target;
    });
  }, []);

  const filteredDesigns = useMemo(() => {
    if (activeCategory === 'all') {
      return DRAKO_PROJECTS.flatMap((project) =>
        project.designs.map((design, designIndex) => ({
          design,
          project,
          designIndex,
        })),
      );
    }
    const found = DRAKO_PROJECTS.find((p) => p.number === activeCategory);
    if (!found) return [];
    return found.designs.map((design, designIndex) => ({
      design,
      project: found,
      designIndex,
    }));
  }, [activeCategory]);

  // Lock body scroll & wire keyboard navigation when any modal is open
  useEffect(() => {
    if (!isPreviewOpen && !allProjectsOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (isPreviewOpen) {
          setPreviewState(null);
        } else if (allProjectsOpen) {
          setAllProjectsOpen(false);
        }
      } else if (isPreviewOpen && event.key === 'ArrowLeft') {
        setPreviewState((prev) =>
          prev
            ? {
                project: prev.project,
                designIndex:
                  (prev.designIndex - 1 + prev.project.designs.length) % prev.project.designs.length,
              }
            : null,
        );
      } else if (isPreviewOpen && event.key === 'ArrowRight') {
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
  }, [allProjectsOpen, isPreviewOpen, setPreviewState]);

  const activeDesign = previewState
    ? previewState.project.designs[previewState.designIndex]
    : null;

  return (
    <section
      id="projects-showcase"
      aria-label="Projects, YouTube Thumbnails, and Services"
      className="relative z-10 w-full overflow-hidden bg-[#FBF5F4] text-[#140507] px-4 sm:px-7 lg:px-10 xl:px-12 py-12 sm:py-16 lg:py-20"
    >
      {/* Decorative Organic Blush & Burgundy Edge Shapes (kept safely clear of text on all viewports) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="hidden sm:block absolute -left-28 top-10 h-56 w-56 rounded-full bg-[#F2DFE1]/75" />
        <div className="hidden xl:block absolute -left-20 top-24 h-32 w-32 rounded-full bg-[#7A0712]" />
        <div className="hidden sm:block absolute -right-28 -top-8 h-64 w-64 rounded-full bg-[#F4E3E5]/80" />
        <div className="hidden xl:block absolute -right-16 top-32 h-36 w-36 rounded-full bg-[#7A0712]" />
        <div className="hidden sm:block absolute -left-24 bottom-44 h-44 w-44 rounded-full bg-[#F3E1E3]/70" />
        <div className="hidden xl:block absolute -right-24 bottom-12 h-48 w-48 rounded-full bg-[#8B0D18]" />
        <div className="hidden xl:block absolute -left-20 bottom-6 h-36 w-36 rounded-full bg-[#7A0712]" />
      </div>

      <div className="relative z-10 max-w-[1320px] mx-auto space-y-12 sm:space-y-16 lg:space-y-20">
        {/* ROW 1: MY WORKS / PROJECT Carousel */}
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-7 lg:gap-10">
          <motion.div
            initial={prefersReducedMotion ? undefined : { opacity: 0, y: 18 }}
            whileInView={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-4 space-y-4"
          >
            <p className="inline-flex items-center gap-2.5 text-[14px] font-semibold text-[#1E080A]">
              <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-[#8B0D18]" />
              <span>My Works</span>
            </p>

            <h2 className="font-black uppercase leading-[0.94] tracking-[-0.03em] text-[clamp(2.85rem,5.4vw,4.35rem)]">
              <span className="text-[#140507]">PRO</span>
              <span className="text-[#8B0D18]">JECT</span>
            </h2>

            <p className="max-w-[330px] text-[14.5px] sm:text-[15.5px] leading-[1.55] text-[#4E3336]">
              A collection of creative projects where I turn ideas into impactful digital solutions.
            </p>

            <div className="pt-1">
              <button
                type="button"
                onClick={() => {
                  setActiveCategory('all');
                  setAllProjectsOpen(true);
                }}
                data-testid="view-all-projects-btn"
                className="group inline-flex items-center gap-2.5 rounded-full border border-[#8B0D18]/75 bg-white/80 px-5 sm:px-6 py-2.5 min-h-[44px] text-[13.5px] font-semibold text-[#7D0A14] transition-all duration-200 hover:bg-[#8B0D18] hover:text-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B0D18] focus-visible:ring-offset-2"
              >
                <span>View All Projects ({TOTAL_DESIGN_COUNT})</span>
                <ArrowRight
                  aria-hidden="true"
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                />
              </button>
            </div>
          </motion.div>

          {/* Elevated White Carousel Card Frame */}
          <div className="lg:col-span-8">
            {/* Interactive Project Category Tabs so all 4 poster groups are immediately visible */}
            <div
              className="mb-3 flex flex-wrap items-center gap-1.5 sm:gap-2"
              role="tablist"
              aria-label="Project categories"
            >
              {PROJECT_SLIDES.map((group, idx) => {
                const isActive = idx === projectSlide;
                return (
                  <button
                    key={group.number}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    data-testid={`project-category-tab-${group.number}`}
                    onClick={() => goProjectSlide(idx)}
                    className={`rounded-full px-3.5 py-1.5 text-[12px] sm:text-[12.5px] font-semibold transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B0D18] ${
                      isActive
                        ? 'bg-[#8B0D18] text-white shadow-[0_8px_18px_-8px_rgba(139,13,24,0.65)]'
                        : 'bg-white/80 text-[#5D3C3F] border border-[#2A0A0C]/[0.08] hover:border-[#8B0D18]/45 hover:text-[#8B0D18]'
                    }`}
                  >
                    <span className="opacity-70 mr-1 tabular-nums">{group.number}</span>
                    <span>{group.title}</span>
                    <span
                      className={`ml-1.5 inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full px-1 text-[10.5px] font-bold tabular-nums leading-none ${
                        isActive
                          ? 'bg-white/22 text-white'
                          : 'bg-[#8B0D18]/10 text-[#8B0D18]'
                      }`}
                    >
                      {group.items.length}
                    </span>
                  </button>
                );
              })}
            </div>

            <div
              data-testid="project-carousel-card"
              className="relative rounded-[26px] sm:rounded-[32px] bg-white/95 border border-[#2A0A0C]/[0.06] p-3 sm:p-4 lg:p-5 shadow-[0_22px_50px_-24px_rgba(42,10,12,0.18)]"
            >
              <div className="overflow-hidden rounded-[20px]">
                <AnimatePresence mode="wait" custom={projectDir}>
                  <motion.div
                    key={`proj-slide-${projectSlide}`}
                    custom={projectDir}
                    variants={prefersReducedMotion ? undefined : slideVariants}
                    initial={prefersReducedMotion ? undefined : 'enter'}
                    animate="center"
                    exit={prefersReducedMotion ? undefined : 'exit'}
                    transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
                    drag={prefersReducedMotion ? false : 'x'}
                    dragConstraints={{ left: 0, right: 0 }}
                    dragElastic={0.12}
                    onDragEnd={(_event, info) => {
                      if (info.offset.x < -55) goProjectSlide(projectSlide + 1, 1);
                      else if (info.offset.x > 55) goProjectSlide(projectSlide - 1, -1);
                    }}
                    className={
                      PROJECT_SLIDES[projectSlide].items.length === 4
                        ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3'
                        : projectSlide === 0
                          ? 'grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-3.5'
                          : 'grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-3.5'
                    }
                  >
                    {PROJECT_SLIDES[projectSlide].items.map((item, idx) => {
                      const isFourCard = PROJECT_SLIDES[projectSlide].items.length === 4;
                      const isHeroAsymmetric = projectSlide === 0;
                      // Asymmetric 3-card balance on Slide 1 matching reference; uniform 3-up for other poster sets so tall posters don't crop
                      const colSpan = isFourCard || !isHeroAsymmetric
                        ? ''
                        : idx === 2
                          ? 'sm:col-span-5'
                          : idx === 1
                            ? 'sm:col-span-3'
                            : 'sm:col-span-4';

                      return (
                        <button
                          key={`${item.design.src}-${idx}`}
                          type="button"
                          onClick={() =>
                            setPreviewState({
                              project: item.project,
                              designIndex: item.designIndex,
                            })
                          }
                          aria-label={`View ${item.design.title}`}
                          className={`group/tile relative ${colSpan} ${
                            isHeroAsymmetric
                              ? 'h-[215px] sm:h-[225px] lg:h-[245px]'
                              : 'h-[240px] sm:h-[260px] lg:h-[275px]'
                          } w-full overflow-hidden rounded-[18px] sm:rounded-[20px] border border-[#2A0A0C]/[0.07] bg-[#F6F0EF] text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B0D18]`}
                        >
                          <img
                            src={item.design.src}
                            alt={item.design.title}
                            loading="eager"
                            decoding="async"
                            referrerPolicy="no-referrer"
                            className={`h-full w-full ${
                              isHeroAsymmetric ? 'object-cover' : 'object-contain'
                            } transition-transform duration-500 ease-out group-hover/tile:scale-[1.04]`}
                          />
                          <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#140507]/80 via-[#140507]/30 to-transparent p-3 opacity-0 transition-opacity duration-250 group-hover/tile:opacity-100">
                            <p className="text-[12px] font-semibold text-white truncate">
                              {item.design.title}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Clean Footer Strip: Active Category Counter + Twin Circle Arrows (never obscures artwork) */}
              <div className="mt-3 flex items-center justify-between gap-3 px-1">
                <p className="text-[12.5px] font-medium text-[#6B4A4D] truncate">
                  <span className="font-bold text-[#8B0D18] tabular-nums">
                    {PROJECT_SLIDES[projectSlide].number}
                  </span>
                  <span className="mx-1.5 opacity-40">·</span>
                  <span className="font-semibold text-[#1E080A]">
                    {PROJECT_SLIDES[projectSlide].title}
                  </span>
                  <span className="hidden sm:inline text-[#6B4A4D]/80">
                    {' '}— {PROJECT_SLIDES[projectSlide].items.length} designs
                  </span>
                </p>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => goProjectSlide(projectSlide - 1, -1)}
                    aria-label="Previous projects slide"
                    data-testid="project-slide-prev"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#8B0D18]/45 bg-white text-[#8B0D18] shadow-sm transition-all duration-200 hover:bg-[#8B0D18] hover:text-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B0D18]"
                  >
                    <ArrowLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => goProjectSlide(projectSlide + 1, 1)}
                    aria-label="Next projects slide"
                    data-testid="project-slide-next"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#8B0D18]/45 bg-white text-[#8B0D18] shadow-sm transition-all duration-200 hover:bg-[#8B0D18] hover:text-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B0D18]"
                  >
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* 4 Pagination Dots */}
            <div className="mt-4 flex items-center justify-center gap-2.5" role="tablist" aria-label="Project slides">
              {PROJECT_SLIDES.map((group, idx) => {
                const isActive = idx === projectSlide;
                return (
                  <button
                    key={`proj-dot-${group.number}`}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-label={`Show ${group.title} slide`}
                    onClick={() => goProjectSlide(idx)}
                    className={`h-2.5 rounded-full transition-all duration-250 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B0D18] ${
                      isActive
                        ? 'w-6 bg-[#8B0D18]'
                        : 'w-2.5 bg-[#8B0D18]/22 hover:bg-[#8B0D18]/45'
                    }`}
                  />
                );
              })}
            </div>
          </div>
        </div>

        {/* Hairline Section Divider */}
        <div className="border-t border-[#2A0A0C]/[0.08]" />

        {/* ROW 2: CREATOR CONTENT / YouTube Thumbnails Carousel */}
        <div id="thumbnails-showcase" className="grid grid-cols-1 lg:grid-cols-12 items-center gap-7 lg:gap-10">
          <motion.div
            initial={prefersReducedMotion ? undefined : { opacity: 0, y: 18 }}
            whileInView={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-3 space-y-3.5"
          >
            <p className="inline-flex items-center gap-2.5 text-[14px] font-semibold text-[#1E080A]">
              <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-[#8B0D18]" />
              <span>Creator Content</span>
            </p>

            <h2 className="font-black leading-[0.98] tracking-[-0.025em] text-[clamp(2.25rem,3.8vw,3.1rem)]">
              <span className="block text-[#140507]">YouTube</span>
              <span className="block text-[#8B0D18]">Thumbnails</span>
            </h2>

            <p className="max-w-[270px] text-[14px] sm:text-[15px] leading-[1.5] text-[#4E3336]">
              Eye-catching thumbnails that get more clicks.
            </p>

            <div className="pt-1">
              <button
                type="button"
                onClick={() => {
                  setActiveCategory(THUMBNAIL_PROJECT.number);
                  setAllProjectsOpen(true);
                }}
                data-testid="view-more-thumbnails-btn"
                className="group inline-flex items-center gap-2.5 rounded-full border border-[#8B0D18]/75 bg-white/80 px-5 sm:px-6 py-2.5 min-h-[44px] text-[13.5px] font-semibold text-[#7D0A14] transition-all duration-200 hover:bg-[#8B0D18] hover:text-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B0D18] focus-visible:ring-offset-2"
              >
                <span>View More</span>
                <ArrowRight
                  aria-hidden="true"
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                />
              </button>
            </div>
          </motion.div>

          {/* Elevated White 4-Thumbnail Strip with Floating Burgundy Next Arrow */}
          <div className="lg:col-span-9">
            <div
              data-testid="thumbnails-carousel-card"
              className="relative rounded-[26px] sm:rounded-[32px] bg-white/95 border border-[#2A0A0C]/[0.06] p-3 sm:p-4 lg:p-5 shadow-[0_22px_50px_-24px_rgba(42,10,12,0.18)]"
            >
              <div className="overflow-hidden rounded-[18px]">
                <AnimatePresence mode="wait" custom={thumbDir}>
                  <motion.div
                    key={`thumb-page-${thumbPage}`}
                    custom={thumbDir}
                    variants={prefersReducedMotion ? undefined : slideVariants}
                    initial={prefersReducedMotion ? undefined : 'enter'}
                    animate="center"
                    exit={prefersReducedMotion ? undefined : 'exit'}
                    transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
                    drag={prefersReducedMotion ? false : 'x'}
                    dragConstraints={{ left: 0, right: 0 }}
                    dragElastic={0.12}
                    onDragEnd={(_event, info) => {
                      if (info.offset.x < -55) goThumbPage(thumbPage + 1, 1);
                      else if (info.offset.x > 55) goThumbPage(thumbPage - 1, -1);
                    }}
                    className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3"
                  >
                    {THUMBNAIL_PAGES[thumbPage].map((item, idx) => (
                      <button
                        key={`${item.design.src}-${thumbPage}-${idx}`}
                        type="button"
                        onClick={() =>
                          setPreviewState({
                            project: item.project,
                            designIndex: item.designIndex,
                          })
                        }
                        aria-label={`View ${item.design.title}`}
                        className="group/thumb relative aspect-video w-full overflow-hidden rounded-[14px] border border-[#2A0A0C]/[0.08] bg-[#EFE0DB] text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B0D18]"
                      >
                        <img
                          src={item.design.src}
                          alt={item.design.title}
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover/thumb:scale-[1.06]"
                        />
                        <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#140507]/80 via-[#140507]/20 to-transparent px-2.5 py-2 opacity-0 transition-opacity duration-200 group-hover/thumb:opacity-100">
                          <p className="text-[11.5px] font-semibold text-white truncate">
                            {item.design.title}
                          </p>
                        </div>
                      </button>
                    ))}
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Bold Circular Burgundy Next Button Straddling Right Edge (matches reference) */}
              <button
                type="button"
                onClick={() => goThumbPage(thumbPage + 1, 1)}
                aria-label="Next thumbnails slide"
                data-testid="thumbnails-slide-next"
                className="hidden sm:inline-flex absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/3 h-11 w-11 items-center justify-center rounded-full bg-gradient-to-b from-[#9B1622] to-[#6E0812] text-white shadow-[0_10px_24px_-6px_rgba(122,7,18,0.55)] ring-4 ring-white transition-transform duration-200 hover:scale-105 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B0D18]"
              >
                <ArrowRight className="h-5 w-5" />
              </button>

              {/* Mobile Prev/Next Row */}
              <div className="mt-3 flex sm:hidden items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => goThumbPage(thumbPage - 1, -1)}
                  aria-label="Previous thumbnails slide"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#8B0D18]/45 bg-white text-[#8B0D18] cursor-pointer"
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => goThumbPage(thumbPage + 1, 1)}
                  aria-label="Next thumbnails slide"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#8B0D18] text-white cursor-pointer"
                >
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* 3 Pagination Dots */}
            <div className="mt-4 flex items-center justify-center gap-2.5" role="tablist" aria-label="Thumbnail slides">
              {THUMBNAIL_PAGES.map((_, idx) => {
                const isActive = idx === thumbPage;
                return (
                  <button
                    key={`thumb-dot-${idx}`}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-label={`Show thumbnail page ${idx + 1}`}
                    onClick={() => goThumbPage(idx)}
                    className={`h-2.5 rounded-full transition-all duration-250 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B0D18] ${
                      isActive
                        ? 'w-2.5 bg-[#8B0D18] scale-110'
                        : 'w-2.5 bg-[#8B0D18]/20 hover:bg-[#8B0D18]/45'
                    }`}
                  />
                );
              })}
            </div>
          </div>
        </div>

        {/* ROW 3: Dark Burgundy Rounded SERVICES Banner (exact match to reference) */}
        <motion.div
          id="services-showcase"
          aria-label="Services"
          initial={prefersReducedMotion ? undefined : { opacity: 0, y: 24 }}
          whileInView={prefersReducedMotion ? undefined : { opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="relative overflow-hidden rounded-[28px] sm:rounded-[34px] bg-gradient-to-br from-[#520810] via-[#3A040A] to-[#260205] text-white px-6 py-9 sm:px-10 sm:py-11 lg:px-14 lg:py-12 shadow-[0_28px_60px_-24px_rgba(58,4,10,0.48)]"
        >
          {/* Subtle translucent wine curves on far left edge */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-24 -bottom-24 h-72 w-72 rounded-full bg-white/[0.045]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-8 -top-20 h-56 w-56 rounded-full bg-[#8B0D18]/25"
          />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 items-start lg:items-center gap-8 lg:gap-10">
            {/* Left Intro Column */}
            <div className="lg:col-span-4 space-y-4">
              <p className="inline-flex items-center gap-2.5 text-[14px] font-medium text-white/90">
                <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-[#E59C9C]" />
                <span>What I Offer</span>
              </p>

              <h2 className="font-black uppercase leading-none tracking-[-0.025em] text-white text-[clamp(2.5rem,4.6vw,3.85rem)]">
                Services
              </h2>

              <p className="max-w-[300px] text-[14px] sm:text-[15px] leading-[1.55] text-white/80">
                High-quality, innovative, and user-focused services to bring your ideas to life.
              </p>
            </div>

            {/* Right Interactive Service List (01 - 04) */}
            <div className="lg:col-span-8 divide-y divide-white/15">
              {DRAKO_SERVICES.map((service) => {
                const isOpen = expandedService === service.number;
                return (
                  <div key={service.number} className="first:pt-0 last:pb-0">
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedService((prev) =>
                          prev === service.number ? null : service.number,
                        )
                      }
                      aria-expanded={isOpen}
                      data-testid={`service-card-${service.number}`}
                      className="group w-full text-left py-4 sm:py-5 flex items-center justify-between gap-4 sm:gap-6 rounded-xl px-2 -mx-2 transition-colors hover:bg-white/[0.045] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-6 min-w-0 flex-1">
                        <div className="flex items-center gap-4 sm:gap-5 sm:w-[235px] lg:w-[272px] shrink-0">
                          <span className="text-[28px] sm:text-[34px] font-black leading-none tracking-tight text-white tabular-nums shrink-0">
                            {service.number}
                          </span>
                          <h3 className="text-[13.5px] sm:text-[14.5px] font-extrabold uppercase tracking-[0.06em] text-white">
                            {service.title}
                          </h3>
                        </div>

                        <p className="text-[13px] sm:text-[13.5px] font-normal leading-[1.5] text-white/78">
                          {service.description}
                        </p>
                      </div>
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={prefersReducedMotion ? { opacity: 1 } : { height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={prefersReducedMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
                          transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                          className="overflow-hidden"
                        >
                          <div className="pb-4 pl-2 sm:pl-[62px] pr-2 flex flex-wrap items-center justify-between gap-3 text-[13px] text-white/85">
                            <p className="max-w-[520px] leading-relaxed">
                              {SERVICE_DELIVERABLES[service.number] ?? service.description}
                            </p>
                            <button
                              type="button"
                              onClick={onRequestContact}
                              className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-4 py-1.5 text-[12px] font-semibold text-white hover:bg-white hover:text-[#5C0811] transition-colors cursor-pointer whitespace-nowrap"
                            >
                              <span>Start {service.title}</span>
                              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        </motion.div>
      </div>

      {/* View All Projects Filter Drawer Modal (portaled above sticky header) */}
      {typeof document !== 'undefined' &&
        createPortal(
          <>
            <AnimatePresence>
              {allProjectsOpen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="All Projects Gallery"
            data-testid="all-projects-modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setAllProjectsOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#2A0A0C]/55 backdrop-blur-[6px]"
          >
            <motion.div
              initial={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              onClick={(event) => event.stopPropagation()}
              className="w-full max-w-[1060px] max-h-[88vh] overflow-y-auto rounded-[28px] border border-[#2A0A0C]/15 bg-[#FBF5F4] p-5 sm:p-7 shadow-2xl"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#2A0A0C]/12">
                <div>
                  <p className="text-[12px] font-semibold text-[#8B0D18]">Complete Archive</p>
                  <h3 className="text-xl sm:text-2xl font-black uppercase tracking-tight text-[#140507]">
                    All Projects
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setAllProjectsOpen(false)}
                  aria-label="Close all projects modal"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#2A0A0C]/20 bg-white text-[#2A0A0C] hover:bg-[#8B0D18] hover:text-white transition-colors cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Category Filter Strip */}
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveCategory('all')}
                  className={`rounded-full px-4 py-1.5 text-[12.5px] font-semibold transition-colors cursor-pointer ${
                    activeCategory === 'all'
                      ? 'bg-[#8B0D18] text-white'
                      : 'bg-white border border-[#2A0A0C]/15 text-[#2A0A0C] hover:border-[#8B0D18]/40'
                  }`}
                >
                  All ({DRAKO_PROJECTS.reduce((sum, p) => sum + p.designs.length, 0)})
                </button>
                {DRAKO_PROJECTS.map((project) => (
                  <button
                    key={project.number}
                    type="button"
                    onClick={() => setActiveCategory(project.number)}
                    className={`rounded-full px-4 py-1.5 text-[12.5px] font-semibold transition-colors cursor-pointer ${
                      activeCategory === project.number
                        ? 'bg-[#8B0D18] text-white'
                        : 'bg-white border border-[#2A0A0C]/15 text-[#2A0A0C] hover:border-[#8B0D18]/40'
                    }`}
                  >
                    {project.title}
                  </button>
                ))}
              </div>

              {/* Filtered Grid */}
              <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredDesigns.map((item, idx) => (
                  <button
                    key={`${item.design.src}-all-${idx}`}
                    type="button"
                    onClick={() => {
                      setAllProjectsOpen(false);
                      setPreviewState({
                        project: item.project,
                        designIndex: item.designIndex,
                      });
                    }}
                    className="group/item flex flex-col overflow-hidden rounded-[20px] border border-[#2A0A0C]/12 bg-white text-left shadow-sm transition-transform duration-200 hover:-translate-y-0.5 cursor-pointer"
                  >
                    <div
                      className={`w-full overflow-hidden bg-[#EFE0DB] ${
                        item.project.layout === 'thumbnails-5' ? 'aspect-video' : 'aspect-[4/3]'
                      }`}
                    >
                      <img
                        src={item.design.src}
                        alt={item.design.title}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover transition-transform duration-300 group-hover/item:scale-[1.04]"
                      />
                    </div>
                    <div className="p-3.5">
                      <p className="text-[11px] font-semibold text-[#8B0D18]">
                        {item.project.category}
                      </p>
                      <p className="mt-0.5 text-[14.5px] font-bold text-[#140507] truncate">
                        {item.design.title}
                      </p>
                      <p className="text-[12.5px] text-[#5C3F41] truncate">
                        {item.design.subtitle}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Fullscreen Lightbox Preview Modal */}
      {previewState && activeDesign && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeDesign.title}
          data-testid="project-lightbox-modal"
          onClick={() => setPreviewState(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#2A0A0C]/50 backdrop-blur-[6px]"
        >
          <div
            onClick={(event) => event.stopPropagation()}
            className="w-full max-w-[880px] max-h-[92vh] overflow-y-auto rounded-[24px] sm:rounded-[28px] border-2 border-[#2A0A0C] bg-[#F9EBE7] p-4 sm:p-5 shadow-2xl"
          >
            <div className="flex flex-wrap items-center justify-between gap-2.5 sm:gap-3 pb-3 border-b border-[#2A0A0C]/15">
              <div className="min-w-0 flex-1">
                <p className="text-[10.5px] sm:text-[11px] font-medium uppercase tracking-widest text-[#2A0A0C]/65 truncate">
                  {previewState.project.number} · {previewState.project.title} ·{' '}
                  {previewState.designIndex + 1} / {previewState.project.designs.length}
                </p>
                <h4 className="text-base sm:text-lg font-bold tracking-tight text-[#2A0A0C] truncate">
                  {activeDesign.title}
                </h4>
              </div>
              <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    setPreviewState((prev) =>
                      prev
                        ? {
                            project: prev.project,
                            designIndex:
                              (prev.designIndex - 1 + prev.project.designs.length) %
                              prev.project.designs.length,
                          }
                        : null,
                    )
                  }
                  aria-label="Previous artwork"
                  className="inline-flex h-10 w-10 sm:h-9 sm:w-9 items-center justify-center rounded-full border border-[#2A0A0C]/20 text-[#2A0A0C] hover:bg-[#2A0A0C]/10 cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setPreviewState((prev) =>
                      prev
                        ? {
                            project: prev.project,
                            designIndex:
                              (prev.designIndex + 1) % prev.project.designs.length,
                          }
                        : null,
                    )
                  }
                  aria-label="Next artwork"
                  className="inline-flex h-10 w-10 sm:h-9 sm:w-9 items-center justify-center rounded-full border border-[#2A0A0C]/20 text-[#2A0A0C] hover:bg-[#2A0A0C]/10 cursor-pointer"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewState(null)}
                  aria-label="Close preview"
                  className="inline-flex h-10 w-10 sm:h-9 sm:w-9 items-center justify-center rounded-full border border-[#2A0A0C]/20 text-[#2A0A0C] hover:bg-[#2A0A0C]/10 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="mt-3 sm:mt-4 flex items-center justify-center rounded-2xl bg-white/75 p-2 sm:p-3 border border-[#2A0A0C]/10">
              <img
                src={activeDesign.src}
                alt={activeDesign.title}
                referrerPolicy="no-referrer"
                className="max-h-[60vh] sm:max-h-[64vh] w-auto max-w-full rounded-xl object-contain"
              />
            </div>

            <div className="mt-3 sm:mt-4 space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1 space-y-1.5">
                  <p className="text-xs sm:text-sm font-medium text-[#2A0A0C]/85">
                    {activeDesign.subtitle}
                  </p>
                  {(activeDesign.context || activeDesign.role) && (
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] text-[#5C3F41]">
                      {activeDesign.context && (
                        <span>
                          <strong className="font-semibold text-[#2A0A0C]">Context:</strong>{' '}
                          {activeDesign.context}
                        </span>
                      )}
                      {activeDesign.role && (
                        <span>
                          <strong className="font-semibold text-[#2A0A0C]">Role:</strong>{' '}
                          {activeDesign.role}
                        </span>
                      )}
                    </div>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setPreviewState(null);
                    onRequestContact();
                  }}
                  className="inline-flex items-center justify-center rounded-full bg-[#8B0D18] px-5 py-2.5 min-h-[40px] text-xs font-semibold uppercase tracking-widest text-white transition-colors hover:bg-[#730913] cursor-pointer whitespace-nowrap shrink-0"
                >
                  Request Similar Design
                </button>
              </div>

              {activeDesign.tools && activeDesign.tools.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-[#2A0A0C]/10">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#684446] mr-1">
                    Tools
                  </span>
                  {activeDesign.tools.map((tool) => (
                    <span
                      key={tool}
                      className="inline-flex items-center rounded-full border border-[#8B0D18]/18 bg-white/85 px-2.5 py-0.5 text-[11.5px] font-semibold text-[#7D0A14]"
                    >
                      {tool}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
          </>,
          document.body,
        )}
    </section>
  );
}
