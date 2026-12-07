import { ABOUT_FACTS } from '../data/profile';

export function About() {
  return (
    <section id="about" aria-labelledby="about-heading" className="scroll-mt-20 border-b border-[var(--border)] py-16 sm:py-24">
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-12 px-6 sm:px-8 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-[var(--ink-muted)]">03 / About</p>
          <h2
            id="about-heading"
            data-reveal
            className="mt-2 font-display text-3xl font-bold tracking-[-0.02em] text-[var(--ink)] sm:text-4xl"
          >
            Background and focus
          </h2>
          <p data-reveal className="mt-5 text-base leading-relaxed text-[var(--ink-secondary)]">
            I study computer science at Uttaranchal University in Dehradun (2023–2027). My work spans React frontends,
            Django REST and FastAPI services, and lower-level Linux and C++20 systems.
          </p>
          <p data-reveal className="mt-4 text-base leading-relaxed text-[var(--ink-secondary)]">
            I prefer clear interfaces backed by strict auth and encryption—whether shipping a campus collaboration
            platform to 150+ users or locking down an Arch Linux exam kiosk to three active processes.
          </p>
        </div>

        <div className="lg:col-span-7">
          <dl className="divide-y divide-[var(--border)] border-y border-[var(--border)]">
            {ABOUT_FACTS.map((fact) => (
              <div
                key={fact.label}
                data-reveal
                className="grid grid-cols-1 gap-2 py-4 sm:grid-cols-12 sm:items-baseline sm:gap-4"
              >
                <dt className="font-mono text-xs uppercase tracking-[0.1em] text-[var(--ink-muted)] sm:col-span-4">
                  {fact.label}
                </dt>
                <dd className="text-sm leading-relaxed text-[var(--ink)] sm:col-span-8 sm:text-base">{fact.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
