import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Code2,
  ExternalLink,
  Layers,
  Star,
} from 'lucide-react';
import { DRAKO_PROJECTS, type DrakoDesignAsset } from '../data/drakoData';
import { PORTFOLIO_SOCIAL_LINKS, PORTFOLIO_TOPICS } from '../config/portfolio';
import {
  formatRepoUpdatedLabel,
  loadPublicGitHubRepos,
  type PublicGitHubRepo,
} from '../utils/githubRepos';
import { GitHubLogo } from './SocialLogos';

interface ProjectsModalPanelProps {
  onClose: () => void;
  onOpenShowcase?: () => void;
}

type WorkTab = 'designs' | 'github';

interface IndexedDesign extends DrakoDesignAsset {
  projectNumber: string;
  projectTitle: string;
  category: string;
}

const FEATURED_CATEGORIES: readonly { id: string; label: string }[] = [
  { id: 'all', label: 'All Work' },
  { id: '01', label: 'Product' },
  { id: '02', label: 'Campaigns' },
  { id: '03', label: 'Packaging' },
  { id: '04', label: 'Identity' },
];

const ALL_FEATURED_DESIGNS: IndexedDesign[] = DRAKO_PROJECTS.slice(0, 4).flatMap((project) =>
  project.designs.map((design) => ({
    ...design,
    projectNumber: project.number,
    projectTitle: project.title,
    category: project.category,
  })),
);

const ALL_CATEGORY_LEAD_DESIGNS: IndexedDesign[] = DRAKO_PROJECTS.slice(0, 4)
  .map((project) => {
    const lead = project.designs[0];
    if (!lead) return null;
    return {
      ...lead,
      projectNumber: project.number,
      projectTitle: project.title,
      category: project.category,
    };
  })
  .filter((item): item is IndexedDesign => item !== null);

export function ProjectsModalPanel({ onClose, onOpenShowcase }: ProjectsModalPanelProps) {
  const topic = PORTFOLIO_TOPICS.work;
  const [activeTab, setActiveTab] = useState<WorkTab>('designs');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [previewDesignIndex, setPreviewDesignIndex] = useState<number | null>(null);

  const [repos, setRepos] = useState<PublicGitHubRepo[]>([]);
  const [reposLoading, setReposLoading] = useState<boolean>(false);
  const [reposError, setReposError] = useState<string | null>(null);
  const [hasLoadedRepos, setHasLoadedRepos] = useState<boolean>(false);

  const filteredDesigns =
    categoryFilter === 'all'
      ? ALL_CATEGORY_LEAD_DESIGNS
      : ALL_FEATURED_DESIGNS.filter((d) => d.projectNumber === categoryFilter).slice(0, 4);

  useEffect(() => {
    if (activeTab !== 'github' || hasLoadedRepos) return;
    let cancelled = false;
    setReposLoading(true);
    setReposError(null);

    loadPublicGitHubRepos()
      .then((res) => {
        if (cancelled) return;
        setHasLoadedRepos(true);
        if (res.ok) {
          setRepos(res.repos);
        } else {
          setReposError(res.error ?? 'Unable to load GitHub repositories right now.');
        }
      })
      .finally(() => {
        if (!cancelled) setReposLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [activeTab, hasLoadedRepos]);

  const activePreview =
    previewDesignIndex !== null ? filteredDesigns[previewDesignIndex] ?? null : null;

  const githubUrl =
    PORTFOLIO_SOCIAL_LINKS.find((item) => item.id === 'github')?.url ??
    'https://github.com/sudeprijaloffical';

  return (
    <div>
      <div className="flex items-center gap-3.5 pr-12">
        <p className="text-[11.5px] sm:text-[12px] font-bold uppercase tracking-[0.11em] text-[#8B0D18] whitespace-nowrap shrink-0">
          {topic.eyebrow}
        </p>
        <span
          aria-hidden="true"
          className="h-px flex-1 bg-gradient-to-r from-[#8B0D18]/22 via-[#8B0D18]/8 to-transparent"
        />
      </div>

      <h2
        id="hero-modal-title"
        className="mt-2.5 pr-12 text-[26px] sm:text-[38px] font-extrabold leading-[1.1] tracking-[-0.028em] text-[#140507]"
      >
        {topic.titlePrefix}{' '}
        <span className="text-[#8B0D18]">{topic.titleAccent}</span>
      </h2>
      <p className="mt-2 max-w-[560px] text-[14px] sm:text-[15px] leading-[1.52] text-[#5C3F41]">
        {topic.summary}
      </p>

      {/* Segmented frosted switcher: Design & 3D Showcase vs Live GitHub Repositories */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5">
        <div
          role="tablist"
          aria-label="Work categories"
          className="inline-flex items-center gap-1 rounded-full border border-[#8B0D18]/12 bg-white/80 p-1 shadow-sm"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'designs'}
            data-testid="projects-tab-designs"
            onClick={() => {
              setActiveTab('designs');
              setPreviewDesignIndex(null);
            }}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12.5px] font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'designs'
                ? 'bg-gradient-to-b from-[#9B1622] to-[#7D0A14] text-white shadow-sm'
                : 'text-[#4A2528] hover:text-[#8B0D18]'
            }`}
          >
            <Layers className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Featured Designs</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'github'}
            data-testid="projects-tab-github"
            onClick={() => {
              setActiveTab('github');
              setPreviewDesignIndex(null);
            }}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12.5px] font-semibold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'github'
                ? 'bg-gradient-to-b from-[#9B1622] to-[#7D0A14] text-white shadow-sm'
                : 'text-[#4A2528] hover:text-[#8B0D18]'
            }`}
          >
            <GitHubLogo className="h-3.5 w-3.5" />
            <span>GitHub Repos</span>
          </button>
        </div>

        {activeTab === 'designs' && !activePreview && (
          <div className="flex flex-wrap items-center gap-1">
            {FEATURED_CATEGORIES.map((cat) => {
              const selected = categoryFilter === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setCategoryFilter(cat.id);
                    setPreviewDesignIndex(null);
                  }}
                  className={`rounded-full px-2.5 py-1 text-[11.5px] font-semibold transition-colors cursor-pointer ${
                    selected
                      ? 'bg-[#FDE2E6] text-[#8B0D18]'
                      : 'text-[#684446] hover:bg-[#FDE2E6]/50 hover:text-[#8B0D18]'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {activeTab === 'designs' ? (
        activePreview ? (
          <div className="mt-4 rounded-[22px] border border-white/95 bg-white/88 p-3.5 sm:p-4 shadow-[0_10px_28px_-14px_rgba(42,10,12,0.14)]">
            <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#8B0D18]/10">
              <button
                type="button"
                onClick={() => setPreviewDesignIndex(null)}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#FDE2E6]/85 px-3 py-1 text-[12px] font-semibold text-[#8B0D18] hover:bg-[#FDE2E6] cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>All Previews</span>
              </button>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  aria-label="Previous featured project"
                  onClick={() =>
                    setPreviewDesignIndex(
                      ((previewDesignIndex ?? 0) - 1 + filteredDesigns.length) %
                        filteredDesigns.length,
                    )
                  }
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#8B0D18]/15 text-[#2A0A0C] hover:bg-[#FDE2E6]/60 cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  aria-label="Next featured project"
                  onClick={() =>
                    setPreviewDesignIndex(((previewDesignIndex ?? 0) + 1) % filteredDesigns.length)
                  }
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#8B0D18]/15 text-[#2A0A0C] hover:bg-[#FDE2E6]/60 cursor-pointer"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="mt-3 flex flex-col sm:flex-row items-center gap-4">
              <div className="w-full sm:w-[240px] shrink-0 overflow-hidden rounded-2xl border border-[#2A0A0C]/10 bg-[#FAF2F0]">
                <img
                  src={activePreview.src}
                  alt={activePreview.title}
                  className="h-[190px] w-full object-cover"
                />
              </div>
              <div className="min-w-0 flex-1">
                <span className="inline-flex items-center rounded-full bg-[#FDE2E6] px-2.5 py-0.5 text-[11px] font-semibold text-[#8B0D18]">
                  {activePreview.projectNumber} · {activePreview.category}
                </span>
                <h3 className="mt-2 text-[18px] font-bold text-[#140507]">{activePreview.title}</h3>
                <p className="mt-1 text-[13.5px] leading-relaxed text-[#5C3F41]">
                  {activePreview.subtitle}
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            {/* Compact visual thumbnail row */}
            <div
              data-testid="projects-thumbnail-grid"
              className="grid grid-cols-2 sm:grid-cols-4 gap-2.5"
            >
              {filteredDesigns.map((design, idx) => (
                <button
                  key={`${design.src}-${idx}`}
                  type="button"
                  onClick={() => setPreviewDesignIndex(idx)}
                  aria-label={`Preview ${design.title}`}
                  className="group relative overflow-hidden rounded-[18px] border border-white/95 bg-white/85 p-1.5 text-left shadow-[0_8px_20px_-12px_rgba(42,10,12,0.14)] transition-transform hover:-translate-y-0.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B0D18]"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden rounded-[12px] bg-[#EFE0DB]">
                    <img
                      src={design.src}
                      alt={design.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <p className="mt-1.5 px-1 text-[11.5px] font-bold text-[#140507] truncate">
                    {design.title}
                  </p>
                  <p className="px-1 text-[10.5px] text-[#684446] truncate">{design.category}</p>
                </button>
              ))}
            </div>

            {/* Numbered core disciplines matching Cybersecurity Journey cards */}
            <div className="space-y-2">
              {topic.items.slice(0, 2).map((item, idx) => (
                <div
                  key={item.title}
                  className="rounded-[20px] border border-white/95 bg-white/82 px-4 py-3 shadow-[0_8px_22px_-14px_rgba(42,10,12,0.1)]"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-7 text-[20px] font-extrabold tracking-[-0.03em] text-[#8B0D18] tabular-nums leading-none">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span aria-hidden="true" className="h-7 w-px bg-[#8B0D18]/18" />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="text-[14.5px] font-bold text-[#140507]">{item.title}</h3>
                        <span className="inline-flex items-center rounded-full bg-[#FDE2E6] px-2.5 py-0.5 text-[11px] font-semibold text-[#8B0D18] whitespace-nowrap">
                          {item.meta}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[12.5px] text-[#5C3F41] line-clamp-1">
                        {item.detail}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )
      ) : (
        <div data-testid="projects-github-list" className="mt-4 space-y-2.5">
          {reposLoading ? (
            [0, 1, 2].map((skeletonIdx) => (
              <div
                key={skeletonIdx}
                className="h-[74px] animate-pulse rounded-[22px] border border-white/90 bg-white/65"
              />
            ))
          ) : reposError || repos.length === 0 ? (
            <div className="rounded-[22px] border border-white/95 bg-white/84 px-5 py-6 text-center">
              <p className="text-[14px] font-semibold text-[#140507]">
                {reposError ?? 'No public repositories found yet.'}
              </p>
              <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
                {reposError && (
                  <button
                    type="button"
                    onClick={() => setHasLoadedRepos(false)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#8B0D18]/20 bg-white px-4 py-1.5 text-[12.5px] font-semibold text-[#8B0D18] hover:bg-[#FFF6F7] cursor-pointer"
                  >
                    Try Again
                  </button>
                )}
                <a
                  href={githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#FDE2E6] px-4 py-1.5 text-[12.5px] font-semibold text-[#8B0D18] hover:brightness-95"
                >
                  <GitHubLogo className="h-3.5 w-3.5" />
                  <span>Open @sudeprijaloffical on GitHub</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          ) : (
            repos.slice(0, 3).map((repo, idx) => (
              <a
                key={repo.id}
                href={repo.htmlUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="block rounded-[22px] border border-white/95 bg-white/84 px-4 py-3.5 sm:px-5 shadow-[0_10px_28px_-14px_rgba(42,10,12,0.12),inset_0_1px_0_rgba(255,255,255,0.95)] transition-all hover:bg-white cursor-pointer"
              >
                <div className="flex items-start sm:items-center gap-3 sm:gap-4">
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="w-7 text-[21px] font-extrabold tracking-[-0.03em] text-[#8B0D18] tabular-nums leading-none">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span aria-hidden="true" className="hidden sm:block h-9 w-px bg-[#8B0D18]/18" />
                    <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FDE2E6] text-[#8B0D18]">
                      <Code2 className="h-[19px] w-[19px]" aria-hidden="true" />
                    </span>
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-[15px] font-bold text-[#140507] truncate">
                        {repo.name}
                      </h3>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className="inline-flex items-center rounded-full bg-[#FDE2E6] px-2.5 py-0.5 text-[11px] font-semibold text-[#8B0D18]">
                          {repo.language}
                        </span>
                        {repo.stars > 0 && (
                          <span className="inline-flex items-center gap-0.5 rounded-full bg-[#FDE2E6]/70 px-2 py-0.5 text-[11px] font-semibold text-[#8B0D18]">
                            <Star className="h-3 w-3 fill-current" />
                            <span>{repo.stars}</span>
                          </span>
                        )}
                      </div>
                    </div>
                    <p className="mt-1 text-[12.5px] leading-[1.45] text-[#5C3F41] line-clamp-1">
                      {repo.description} · {formatRepoUpdatedLabel(repo.updatedAt)}
                    </p>
                  </div>
                </div>
              </a>
            ))
          )}
        </div>
      )}

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 pt-1">
        <a
          href={githubUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-full bg-white/95 border border-[#2A0A0C]/10 px-4 py-2 text-[12.5px] font-semibold text-[#8B0D18] shadow-sm transition-transform hover:-translate-y-0.5 cursor-pointer whitespace-nowrap"
        >
          <GitHubLogo className="h-4 w-4" />
          <span>@sudeprijaloffical</span>
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </a>

        {onOpenShowcase && (
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenShowcase();
            }}
            data-cursor-tone="accent"
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-b from-[#9B1622] to-[#7D0A14] px-5 py-2.5 text-[13.5px] font-semibold text-white shadow-[0_10px_22px_-8px_rgba(139,13,24,0.5)] transition-all hover:brightness-110 cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>View Full Project Gallery</span>
            <ArrowUpRight className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  );
}
