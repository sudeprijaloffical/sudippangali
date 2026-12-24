import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { ArrowUp } from 'lucide-react';
import { CustomCursor } from './components/CustomCursor';
import { Hero } from './components/Hero';
import { HeroModal, type ActivePanel } from './components/HeroModal';
import { ProjectsShowcase, type ProjectPreviewState } from './components/ProjectsShowcase';
import { ResumeAndCertificates } from './components/ResumeAndCertificates';
import { ShowcaseTopSections } from './components/ShowcaseExtensions';

export default function App() {
  const [activePanel, setActivePanel] = useState<ActivePanel>(null);
  const [projectPreview, setProjectPreview] = useState<ProjectPreviewState | null>(null);
  const [showBackToTop, setShowBackToTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowBackToTop(window.scrollY > 480);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollToSection = useCallback((sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (!el) return;
    const headerOffset = 80;
    const targetTop = Math.max(0, el.getBoundingClientRect().top + window.scrollY - headerOffset);
    window.scrollTo({ top: targetTop, behavior: 'smooth' });
  }, []);

  const scrollToShowcase = useCallback(() => {
    scrollToSection(document.getElementById('work-marquee') ? 'work-marquee' : 'projects-showcase');
  }, [scrollToSection]);

  const scrollToResume = useCallback(() => {
    scrollToSection('resume-cv');
  }, [scrollToSection]);

  const scrollToCertificates = useCallback(() => {
    scrollToSection('certificates');
  }, [scrollToSection]);

  const scrollToProjects = useCallback(() => {
    scrollToSection('projects-showcase');
  }, [scrollToSection]);

  const scrollToTop = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen w-full bg-[#FBF5F4] text-[#2A0A0C]">
        <CustomCursor />
        <main>
          <Hero
            activePanel={activePanel}
            onOpenPanel={setActivePanel}
            onScrollToShowcase={scrollToShowcase}
            onScrollToSection={scrollToSection}
          />
          <ShowcaseTopSections
            onSelectDesign={(project, designIndex) => setProjectPreview({ project, designIndex })}
          />
          <ProjectsShowcase
            previewState={projectPreview}
            onPreviewChange={setProjectPreview}
            onRequestContact={() => setActivePanel('contact')}
          />
          <ResumeAndCertificates onRequestContact={() => setActivePanel('contact')} />
        </main>
        <AnimatePresence>
          {showBackToTop && !activePanel && !projectPreview && (
            <motion.button
              key="floating-back-to-top"
              type="button"
              onClick={scrollToTop}
              aria-label="Back to top"
              data-testid="floating-back-to-top"
              initial={{ opacity: 0, y: 12, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.9 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="fixed bottom-5 right-5 z-40 inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#8B0D18]/25 bg-white/92 text-[#8B0D18] shadow-[0_12px_28px_-10px_rgba(42,10,12,0.3)] backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#8B0D18] hover:text-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B0D18] focus-visible:ring-offset-2"
            >
              <ArrowUp className="h-4 w-4" aria-hidden="true" />
            </motion.button>
          )}
        </AnimatePresence>
        <HeroModal
          activePanel={activePanel}
          onClose={() => setActivePanel(null)}
          onOpenShowcase={scrollToProjects}
          onOpenResume={scrollToResume}
          onOpenCertificates={scrollToCertificates}
        />
      </div>
    </MotionConfig>
  );
}
