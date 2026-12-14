import { lazy, Suspense, useCallback, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { CustomCursor } from './components/CustomCursor';
import { Hero } from './components/Hero';
import { type ActivePanel } from './components/HeroModal';
import { LaptopShowcase } from './components/LaptopShowcase';

const HeroModal = lazy(() =>
  import('./components/HeroModal').then((module) => ({ default: module.HeroModal })),
);

export default function App() {
  const [activePanel, setActivePanel] = useState<ActivePanel>(null);

  const scrollToShowcase = useCallback(() => {
    const el = document.getElementById('laptop-showcase');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const scrollToIntro = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen w-full bg-[#F9EBE7] text-[#2A0A0C]">
        <svg
          aria-hidden="true"
          width="0"
          height="0"
          className="pointer-events-none absolute h-0 w-0 overflow-hidden"
        >
          <defs>
            <filter id="mandala-burgundy" colorInterpolationFilters="sRGB">
              <feColorMatrix
                type="matrix"
                values="0 0 0 0 0.600 0 0 0 0 0.169 0 0 0 0 0.180 -0.45 -0.45 -0.45 0 1.24"
              />
            </filter>
          </defs>
        </svg>
        <CustomCursor />
        <main>
          <Hero
            onOpenPanel={setActivePanel}
            onScrollToShowcase={scrollToShowcase}
          />
          <LaptopShowcase
            onBackToIntro={scrollToIntro}
            onRequestContact={() => setActivePanel('contact')}
          />
        </main>
        {activePanel && (
          <Suspense fallback={null}>
            <HeroModal
              activePanel={activePanel}
              onClose={() => setActivePanel(null)}
              onOpenShowcase={scrollToShowcase}
            />
          </Suspense>
        )}
      </div>
    </MotionConfig>
  );
}
