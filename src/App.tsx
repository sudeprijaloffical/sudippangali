import { useCallback, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { CustomCursor } from './components/CustomCursor';
import { Hero } from './components/Hero';
import { HeroModal, type ActivePanel } from './components/HeroModal';
import { ProjectsShowcase, type ProjectPreviewState } from './components/ProjectsShowcase';
import { ShowcaseFooter, ShowcaseTopSections } from './components/ShowcaseExtensions';

export default function App() {
  const [activePanel, setActivePanel] = useState<ActivePanel>(null);
  const [projectPreview, setProjectPreview] = useState<ProjectPreviewState | null>(null);

  const scrollToShowcase = useCallback(() => {
    const el = document.getElementById('work-marquee') ?? document.getElementById('projects-showcase');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const scrollToProjects = useCallback(() => {
    const el = document.getElementById('projects-showcase');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const scrollToIntro = useCallback(() => {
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
          />
          <ShowcaseTopSections
            onSelectDesign={(project, designIndex) => setProjectPreview({ project, designIndex })}
            onRequestContact={() => setActivePanel('contact')}
          />
          <ProjectsShowcase
            previewState={projectPreview}
            onPreviewChange={setProjectPreview}
            onRequestContact={() => setActivePanel('contact')}
          />
          <ShowcaseFooter
            onBackToIntro={scrollToIntro}
            onOpenSkills={() => setActivePanel('cybersecurity')}
          />
        </main>
        <HeroModal
          activePanel={activePanel}
          onClose={() => setActivePanel(null)}
          onOpenShowcase={scrollToProjects}
        />
      </div>
    </MotionConfig>
  );
}
