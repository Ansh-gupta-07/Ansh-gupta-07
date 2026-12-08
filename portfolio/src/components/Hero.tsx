import { Component, Suspense, lazy, useEffect, useRef, useState, type ReactNode } from 'react';
import { PROFILE } from '../data/profile';
import type { Theme } from '../types/portfolio';

const HeroScene = lazy(() => import('./three/HeroScene'));

interface HeroProps {
  theme: Theme;
  canUse3D: boolean;
}

interface ErrorBoundaryProps {
  fallback: ReactNode;
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class CanvasErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

export function Hero({ theme, canUse3D }: HeroProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [sceneReady, setSceneReady] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const fallbackSrc = theme === 'dark' ? '/hero-fallback-dark.svg' : '/hero-fallback-light.svg';

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        setIsVisible(Boolean(entries[0]?.isIntersecting));
      },
      { threshold: 0.05 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="top"
      aria-labelledby="hero-heading"
      className="scroll-mt-20 relative overflow-hidden border-b border-[var(--border)] bg-[var(--bg)]"
    >
      {/* Static contour fallback layer for mobile low-power, reduced motion, or no WebGL */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 transition-opacity duration-300 ${
          canUse3D && sceneReady ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <img
          src={fallbackSrc}
          alt="Topographic contour survey lines in slate and cobalt"
          width={1440}
          height={820}
          decoding="async"
          className="h-full w-full object-cover"
        />
      </div>

      {/* Lazy-loaded Three.js contour shader canvas */}
      {canUse3D ? (
        <div className="pointer-events-none absolute inset-0">
          <CanvasErrorBoundary fallback={null}>
            <Suspense fallback={null}>
              <HeroScene theme={theme} active={isVisible} onReady={() => setSceneReady(true)} />
            </Suspense>
          </CanvasErrorBoundary>
        </div>
      ) : null}

      {/* Editorial hero foreground */}
      <div className="pointer-events-none relative z-10 mx-auto flex min-h-[78vh] max-w-6xl flex-col justify-between px-6 py-12 sm:px-8 sm:py-16 lg:py-20">
        <div className="overflow-hidden pb-1">
          <p
            data-hero-reveal
            className="flex flex-wrap items-center gap-3 font-mono text-xs uppercase tracking-[0.14em] text-[var(--ink-muted)]"
          >
            <span aria-hidden="true" className="inline-block h-[2px] w-5 bg-[var(--accent)]" />
            <span>{PROFILE.heroEyebrow}</span>
          </p>
        </div>

        <div className="mt-12 max-w-4xl sm:mt-16">
          <h1
            id="hero-heading"
            className="hero-display m-0 text-[clamp(2.55rem,7.2vw,5.4rem)] font-bold leading-[0.98] tracking-[-0.035em] text-[var(--ink)]"
          >
            <span className="block overflow-hidden pb-[0.08em]">
              <span data-hero-reveal className="block">
                {PROFILE.heroLine1}
              </span>
            </span>
            <span className="block overflow-hidden pb-[0.08em]">
              <span data-hero-reveal className="block">
                {PROFILE.heroLine2}
              </span>
            </span>
          </h1>

          <div className="overflow-hidden pb-1">
            <p
              data-hero-reveal
              className="mt-7 max-w-[36rem] text-[1.0625rem] leading-[1.58] text-[var(--ink-secondary)] sm:text-[1.1875rem]"
            >
              {PROFILE.heroSubline}
            </p>
          </div>

          <nav
            aria-label="Hero links"
            className="pointer-events-auto mt-8 flex flex-wrap items-center gap-x-7 gap-y-3 font-display text-base font-medium"
          >
            <a href="#work" className="link-underline">
              Selected work
            </a>
            <a
              href={PROFILE.devsyncUrl}
              target="_blank"
              rel="noreferrer"
              className="link-underline"
            >
              DevSync
            </a>
            <a
              href={PROFILE.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="link-underline"
            >
              GitHub
            </a>
            <a
              href={PROFILE.linkedinUrl}
              target="_blank"
              rel="noreferrer"
              className="link-underline"
            >
              LinkedIn
            </a>
            <a href={`mailto:${PROFILE.email}`} className="link-underline">
              Email
            </a>
          </nav>
        </div>
      </div>
    </section>
  );
}
