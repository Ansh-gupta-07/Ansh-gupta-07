import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { About } from './components/About';
import { Contact } from './components/Contact';
import { CustomCursor } from './components/CustomCursor';
import { Hero } from './components/Hero';
import { Navbar } from './components/Navbar';
import { SelectedWork } from './components/SelectedWork';
import { Stack } from './components/Stack';
import { useMotionPrefs } from './hooks/useMotionPrefs';
import { useTheme } from './hooks/useTheme';

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const { theme, toggleTheme } = useTheme();
  const { prefersReducedMotion, canUse3D, isFinePointer } = useMotionPrefs();

  useEffect(() => {
    if (prefersReducedMotion) {
      return;
    }

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    lenis.on('scroll', ScrollTrigger.update);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const onAnchorClick = (event: MouseEvent) => {
      const anchor = (event.target as Element | null)?.closest('a[href^="#"]') as HTMLAnchorElement | null;
      if (!anchor) return;
      const hash = anchor.getAttribute('href');
      if (!hash || hash === '#') return;
      const target = document.querySelector(hash);
      if (!target) return;
      event.preventDefault();
      lenis.scrollTo(target as HTMLElement, { offset: -64 });
    };
    document.addEventListener('click', onAnchorClick);

    const ctx = gsap.context(() => {
      const heroItems = gsap.utils.toArray<HTMLElement>('[data-hero-reveal]');
      if (heroItems.length > 0) {
        gsap.from(heroItems, {
          yPercent: 100,
          duration: 0.72,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform',
        });
      }

      const revealItems = gsap.utils.toArray<HTMLElement>('[data-reveal]');
      revealItems.forEach((el) => {
        gsap.from(el, {
          y: 20,
          opacity: 0,
          duration: 0.7,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: el,
            start: 'top 90%',
            once: true,
          },
        });
      });

      const parallaxImages = gsap.utils.toArray<HTMLElement>('[data-parallax-image]');
      parallaxImages.forEach((img) => {
        gsap.fromTo(
          img,
          { yPercent: -4 },
          {
            yPercent: 4,
            ease: 'none',
            scrollTrigger: {
              trigger: img.parentElement ?? img,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          },
        );
      });
    });

    document.fonts?.ready?.then(() => {
      ScrollTrigger.refresh();
    });

    if (window.location.hash) {
      const target = document.querySelector(window.location.hash);
      if (target) {
        window.requestAnimationFrame(() => {
          lenis.scrollTo(target as HTMLElement, { offset: -64, immediate: true });
        });
      }
    }

    return () => {
      document.removeEventListener('click', onAnchorClick);
      ctx.revert();
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, [prefersReducedMotion]);

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:border focus:border-[var(--ink)] focus:bg-[var(--bg)] focus:px-4 focus:py-2 focus:text-sm focus:text-[var(--ink)]"
      >
        Skip to main content
      </a>

      <CustomCursor enabled={isFinePointer && !prefersReducedMotion} />
      <Navbar theme={theme} onToggleTheme={toggleTheme} />

      <main id="main-content">
        <Hero theme={theme} canUse3D={canUse3D} />
        <SelectedWork />
        <Stack />
        <About />
      </main>

      <Contact />
    </div>
  );
}
