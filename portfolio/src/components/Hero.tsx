import { Component, Suspense, lazy, useState, type ReactNode } from 'react';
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
  const [sceneReady, setSceneReady] = useState(false);
  const fallbackSrc = theme === 'dark' ? '/hero-fallback-dark.svg' : '/hero-fallback-light.svg';

  const fallbackImage = (
    <img
      src={fallbackSrc}
      alt="Abstract wireframe icosahedron and geometric particle grid"
      width={640}
      height={560}
      decoding="async"
      className="h-full w-full object-contain"
    />
  );

  return (
    <section
      id="top"
      aria-labelledby="hero-heading"
      className="scroll-mt-20 border-b border-[var(--border)] py-14 sm:py-20 lg:py-24"
    >
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-6 sm:px-8 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-7">
          <div className="overflow-hidden pb-1">
            <p
              data-hero-reveal
              className="mb-5 flex items-center gap-3 font-mono text-xs uppercase tracking-[0.14em] text-[var(--ink-muted)]"
            >
              <span aria-hidden="true" className="inline-block h-[3px] w-5 bg-[var(--accent)]" />
              <span>{PROFILE.heroEyebrow}</span>
            </p>
          </div>

          <div className="overflow-hidden pb-2">
            <h1
              id="hero-heading"
              data-hero-reveal
              className="font-display text-4xl font-bold leading-[1.08] tracking-[-0.03em] text-[var(--ink)] sm:text-5xl lg:text-[3.35rem]"
            >
              {PROFILE.heroHeadline}
            </h1>
          </div>

          <div className="overflow-hidden pb-1">
            <p
              data-hero-reveal
              className="mt-6 max-w-xl text-base leading-relaxed text-[var(--ink-secondary)] sm:text-lg"
            >
              {PROFILE.heroSubline}
            </p>
          </div>

          <div className="mt-9 flex flex-wrap items-center gap-x-4 gap-y-3 sm:gap-x-6">
            <a
              href="#work"
              className="inline-flex items-center gap-2 border border-[var(--ink)] bg-[var(--ink)] px-5 py-2.5 text-sm font-medium text-[var(--bg)] transition-colors hover:border-[var(--accent)] hover:bg-[var(--accent)] hover:text-[var(--accent-ink)]"
            >
              Selected work
            </a>
            <a href="#contact" className="link-underline text-sm font-medium">
              Contact
            </a>
            <a
              href={PROFILE.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="link-underline text-sm text-[var(--ink-secondary)] hover:text-[var(--ink)]"
            >
              GitHub
            </a>
            <a
              href={PROFILE.linkedinUrl}
              target="_blank"
              rel="noreferrer"
              className="link-underline text-sm text-[var(--ink-secondary)] hover:text-[var(--ink)]"
            >
              LinkedIn
            </a>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="relative aspect-[8/7] w-full overflow-hidden border border-[var(--border)] bg-[var(--surface)]">
            <div
              className={`absolute inset-0 transition-opacity duration-300 ${
                canUse3D && sceneReady ? 'pointer-events-none opacity-0' : 'opacity-100'
              }`}
            >
              {fallbackImage}
            </div>

            {canUse3D ? (
              <CanvasErrorBoundary fallback={null}>
                <Suspense fallback={null}>
                  <div className="relative h-full w-full">
                    <HeroScene theme={theme} onReady={() => setSceneReady(true)} />
                  </div>
                </Suspense>
              </CanvasErrorBoundary>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
