import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight, Menu, X } from 'lucide-react';
import { BackgroundGlow } from './BackgroundGlow';
import { BackgroundVideo } from './BackgroundVideo';
import { type ActivePanel } from './HeroModal';
import {
  HERO_LANDING_COPY,
  HERO_NAV_ITEMS,
  PORTFOLIO_SOCIAL_LINKS,
  SUDX_LOGO_SRC,
  type HeroNavId,
} from '../config/portfolio';
import { EyeFollowButton } from './EyeFollowButton';
import { GitHubLogo, LinkedInLogo } from './SocialLogos';

const easeCurve = [0.16, 1, 0.3, 1] as const;

interface HeroProps {
  activePanel: ActivePanel;
  onOpenPanel: (panel: Exclude<ActivePanel, null>) => void;
  onScrollToShowcase: () => void;
  onScrollToSection: (sectionId: string) => void;
}

function resolveActiveNav(panel: ActivePanel): HeroNavId {
  switch (panel) {
    case 'about':
      return 'about';
    case 'work':
      return 'projects';
    case 'cybersecurity':
      return 'skills';
    case 'contact':
      return 'contact';
    default:
      return 'home';
  }
}

function MouseScrollIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 28"
      fill="none"
      className="h-6 w-4 shrink-0 text-[#2A0A0C]"
    >
      <rect
        x="1.25"
        y="1.25"
        width="17.5"
        height="25.5"
        rx="8.75"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <line
        x1="10"
        y1="6.5"
        x2="10"
        y2="11"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Hero({ activePanel, onOpenPanel, onScrollToShowcase, onScrollToSection }: HeroProps) {
  const prefersReducedMotion = useReducedMotion();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrollSection, setScrollSection] = useState<HeroNavId>('home');
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const updateScrollState = () => {
      const y = window.scrollY;
      setIsScrolled(y > 32);

      const probe = y + window.innerHeight * 0.34;
      const resumeEl = document.getElementById('resume-cv');
      const certsEl = document.getElementById('certificates');
      const projectsEl = document.getElementById('projects-showcase');
      const aboutEl = document.getElementById('about-showcase');

      const docTop = (el: HTMLElement | null) =>
        el ? el.getBoundingClientRect().top + y : Number.POSITIVE_INFINITY;

      if (probe >= docTop(certsEl) || probe >= docTop(resumeEl)) {
        setScrollSection('skills');
      } else if (probe >= docTop(projectsEl)) {
        setScrollSection('projects');
      } else if (probe >= docTop(aboutEl)) {
        setScrollSection('about');
      } else {
        setScrollSection('home');
      }
    };

    updateScrollState();
    window.addEventListener('scroll', updateScrollState, { passive: true });
    window.addEventListener('resize', updateScrollState, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateScrollState);
      window.removeEventListener('resize', updateScrollState);
    };
  }, []);

  const activeNav: HeroNavId = activePanel ? resolveActiveNav(activePanel) : scrollSection;

  const handleNavClick = (id: HeroNavId) => {
    setMobileMenuOpen(false);
    if (id === 'home') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (id === 'about') {
      onScrollToSection('about-showcase');
      return;
    }
    if (id === 'projects') {
      onScrollToSection('projects-showcase');
      return;
    }
    if (id === 'skills') {
      onScrollToSection('resume-cv');
      return;
    }
    onOpenPanel('contact');
  };

  return (
    <section
      id="hero"
      aria-label="Sudip Pangali Landing Hero"
      className="portfolio-bg-gradient font-hero-display relative min-h-screen w-full flex flex-col justify-between overflow-hidden pt-[68px] sm:pt-[84px] lg:pt-[92px]"
    >
      <BackgroundGlow />

      {/* Top Bar Contract: Fixed Sticky Bar with Active Scroll Highlight */}
      <header
        className={`fixed top-0 inset-x-0 z-40 w-full transition-all duration-300 ${
          isScrolled
            ? 'bg-[#FBF5F4]/86 backdrop-blur-md border-b border-[#2A0A0C]/[0.07] shadow-[0_8px_28px_-18px_rgba(42,10,12,0.22)] py-2.5 sm:py-3'
            : 'bg-transparent pt-4 sm:pt-6 lg:pt-7 pb-2'
        }`}
      >
        <div className="w-full max-w-[1380px] mx-auto px-4 sm:px-7 lg:px-10 xl:px-12 flex items-center justify-between gap-2 sm:gap-4 lg:gap-8">
        <a
          href="#hero"
          aria-label={`${HERO_LANDING_COPY.brandName} Home`}
          onClick={(e) => {
            e.preventDefault();
            handleNavClick('home');
          }}
          className="inline-flex items-center shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B0D18] rounded-lg overflow-hidden h-[32px] w-[96px] sm:h-[40px] sm:w-[120px] lg:h-[44px] lg:w-[134px]"
        >
          <img
            src={SUDX_LOGO_SRC}
            alt={HERO_LANDING_COPY.brandName}
            decoding="async"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover object-center scale-[1.2] mix-blend-multiply select-none"
          />
        </a>

        <nav
          aria-label="Primary Navigation"
          className="hidden lg:flex items-center gap-1 rounded-full bg-white/95 p-1.5 shadow-[0_12px_32px_-12px_rgba(42,10,12,0.12)] border border-[#2A0A0C]/[0.05]"
        >
          {HERO_NAV_ITEMS.map((item) => {
            const isActive = activeNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                data-testid={`nav-${item.id}`}
                aria-current={isActive ? 'page' : undefined}
                className={`relative rounded-full px-3.5 xl:px-5 py-2 text-[13.5px] xl:text-[14px] font-medium transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B0D18] ${
                  isActive
                    ? 'bg-gradient-to-b from-[#9B1622] to-[#7D0A14] text-white shadow-[0_6px_16px_-4px_rgba(139,13,24,0.45)]'
                    : 'text-[#3A1E20] hover:text-[#8B0D18] hover:bg-[#8B0D18]/[0.05]'
                }`}
              >
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => onOpenPanel('contact')}
            data-testid="top-cta-contact"
            data-cursor-tone="accent"
            className="group inline-flex items-center justify-center gap-1.5 sm:gap-2 rounded-full bg-gradient-to-b from-[#9B1622] to-[#7D0A14] px-3.5 sm:px-5 py-2 sm:py-2.5 min-h-[40px] sm:min-h-[42px] text-[12.5px] sm:text-[14px] font-semibold text-white shadow-[0_10px_24px_-8px_rgba(139,13,24,0.5)] transition-all duration-200 hover:brightness-110 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B0D18] focus-visible:ring-offset-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>{HERO_LANDING_COPY.topCta}</span>
            <ArrowRight
              aria-hidden="true"
              className="h-3.5 w-3.5 sm:h-4 sm:w-4 transition-transform duration-200 group-hover:translate-x-0.5"
            />
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="lg:hidden inline-flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-full bg-white/95 border border-[#2A0A0C]/10 text-[#2A0A0C] shadow-sm cursor-pointer shrink-0"
          >
            {mobileMenuOpen ? <X className="h-4 w-4 sm:h-5 sm:w-5" /> : <Menu className="h-4 w-4 sm:h-5 sm:w-5" />}
          </button>
        </div>
        </div>

        {/* Mobile & Tablet Navigation Drawer Strip */}
        {mobileMenuOpen && (
          <nav
            aria-label="Mobile Navigation"
            className="lg:hidden mx-4 sm:mx-7 mt-2.5 flex flex-wrap items-center gap-2 rounded-2xl bg-white/95 p-3 shadow-lg border border-[#2A0A0C]/[0.06]"
          >
            {HERO_NAV_ITEMS.map((item) => {
              const isActive = activeNav === item.id;
              return (
                <button
                  key={`mobile-${item.id}`}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`rounded-full px-4 py-2 min-h-[44px] text-[14px] font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-[#8B0D18] text-white'
                      : 'bg-[#FBF5F4] text-[#2A0A0C] hover:bg-[#EFE0DF]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        )}
      </header>

      {/* Main Split Hero Stage (stacks on phone & tablet <1024px, splits cleanly at >=1024px) */}
      <div className="relative z-20 flex-1 w-full max-w-[1380px] mx-auto px-4 sm:px-7 lg:px-10 xl:px-12 pt-4 pb-0 lg:py-0 flex flex-col lg:flex-row items-center justify-between gap-2 sm:gap-4 lg:gap-8">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: easeCurve }}
          className="relative z-30 w-full max-w-[560px] lg:w-[49%] xl:w-[50%] text-left md:text-center lg:text-left lg:py-10 lg:pb-16"
        >
          <div className="inline-flex items-center gap-2.5 rounded-full bg-white/95 px-3.5 sm:px-4 py-1.5 sm:py-2 shadow-[0_8px_22px_-8px_rgba(42,10,12,0.12)] border border-[#2A0A0C]/[0.04]">
            <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-[#8B0D18]" />
            <span className="text-[12.5px] sm:text-[13.5px] font-medium text-[#2A0A0C] whitespace-nowrap">
              {HERO_LANDING_COPY.roleBadge}
            </span>
          </div>

          <p className="mt-3.5 sm:mt-5 lg:mt-6 text-[18px] sm:text-[23px] lg:text-[25px] font-bold tracking-[-0.015em] text-[#180709]">
            {HERO_LANDING_COPY.greetingPrefix}{' '}
            <span className="text-[#8B0D18]">{HERO_LANDING_COPY.personName}</span>
          </p>

          <h1
            className="mt-1.5 sm:mt-2.5 text-[clamp(2rem,5.2vw,4.3rem)] font-extrabold leading-[1.04] tracking-[-0.028em] text-[#140507]"
            style={{ textWrap: 'balance' }}
          >
            {HERO_LANDING_COPY.headlineLine1}
            <br />
            {HERO_LANDING_COPY.headlinePrefix}{' '}
            <span className="text-[#8B0D18]">{HERO_LANDING_COPY.headlineAccent}</span>
          </h1>

          <p className="mt-2.5 sm:mt-4 max-w-[440px] md:mx-auto lg:mx-0 text-[14px] sm:text-[16px] xl:text-[17px] font-normal leading-[1.55] sm:leading-[1.6] text-[#5C3F41]">
            {HERO_LANDING_COPY.subtitle}
          </p>

          <div className="mt-5 sm:mt-7 flex flex-wrap items-center md:justify-center lg:justify-start gap-2 sm:gap-3">
            <EyeFollowButton
              label={HERO_LANDING_COPY.primaryCta}
              onClick={() => onOpenPanel('work')}
              testId="primary-explore-cta"
            />

            <div className="flex items-center gap-2">
              {PORTFOLIO_SOCIAL_LINKS.map((social) => (
                <a
                  key={social.id}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.ariaLabel}
                  title={social.label}
                  data-testid={`social-link-${social.id}`}
                  className="inline-flex h-10 w-10 sm:h-[42px] sm:w-[42px] items-center justify-center rounded-full bg-white/95 border border-[#2A0A0C]/[0.08] text-[#8B0D18] shadow-[0_8px_20px_-8px_rgba(42,10,12,0.12)] transition-[transform,background-color,border-color,color] duration-200 hover:-translate-y-0.5 hover:bg-white hover:border-[#8B0D18]/30 hover:text-[#7D0A14] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B0D18] shrink-0 cursor-pointer"
                >
                  {social.id === 'github' ? (
                    <GitHubLogo className="h-[17px] w-[17px] sm:h-[18px] sm:w-[18px]" />
                  ) : (
                    <LinkedInLogo className="h-[17px] w-[17px] sm:h-[18px] sm:w-[18px]" />
                  )}
                </a>
              ))}
            </div>
          </div>
        </motion.div>

        <BackgroundVideo />
      </div>

      {/* Bottom Centered Scroll Indicator */}
      <div className="relative lg:absolute lg:bottom-0 lg:inset-x-0 z-30 w-full px-4 sm:px-6 pb-4 sm:pb-6 lg:pb-7 pt-1 flex items-center justify-center gap-4 sm:gap-7 pointer-events-auto">
        <span
          aria-hidden="true"
          className="hidden sm:block h-px w-28 md:w-36 bg-gradient-to-r from-transparent to-[#2A0A0C]/25"
        />
        <button
          type="button"
          onClick={onScrollToShowcase}
          data-testid="scroll-to-showcase"
          className="group inline-flex items-center gap-2.5 rounded-full px-3 py-1.5 min-h-[40px] text-[13.5px] font-medium text-[#3A1E20] transition-colors duration-200 hover:text-[#8B0D18] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B0D18] whitespace-nowrap shrink-0 cursor-pointer"
        >
          <motion.span
            aria-hidden="true"
            animate={prefersReducedMotion ? undefined : { y: [0, 2, 0] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
            className="inline-flex"
          >
            <MouseScrollIcon />
          </motion.span>
          <span>{HERO_LANDING_COPY.scrollHint}</span>
        </button>
        <span
          aria-hidden="true"
          className="hidden sm:block h-px w-28 md:w-36 bg-gradient-to-l from-transparent to-[#2A0A0C]/25"
        />
      </div>
    </section>
  );
}
