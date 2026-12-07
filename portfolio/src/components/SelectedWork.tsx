import { PROJECTS } from '../data/profile';

export function SelectedWork() {
  return (
    <section id="work" aria-labelledby="work-heading" className="scroll-mt-20 border-b border-[var(--border)] py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-6 sm:px-8">
        <div className="mb-12 flex flex-col justify-between gap-4 border-b border-[var(--border)] pb-6 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-[var(--ink-muted)]">01 / Selected work</p>
            <h2
              id="work-heading"
              data-reveal
              className="mt-2 font-display text-3xl font-bold tracking-[-0.02em] text-[var(--ink)] sm:text-4xl"
            >
              Three shipped and active systems
            </h2>
          </div>
          <p className="max-w-sm text-sm text-[var(--ink-secondary)]">
            Web products, hardened Linux kiosk infrastructure, and C++20 execution systems.
          </p>
        </div>

        <div className="divide-y divide-[var(--border)]">
          {PROJECTS.map((project) => (
            <article
              key={project.id}
              data-project-card
              className="project-card grid grid-cols-1 items-center gap-8 py-12 first:pt-2 last:pb-2 lg:grid-cols-12 lg:gap-12"
            >
              <div className="lg:col-span-5">
                <div className="aspect-[16/10] w-full overflow-hidden border border-[var(--border)] bg-[var(--surface)]">
                  <img
                    src={project.image}
                    alt={project.imageAlt}
                    width={800}
                    height={500}
                    decoding="async"
                    data-parallax-image
                    className="h-full w-full scale-[1.08] object-cover"
                  />
                </div>
              </div>

              <div className="lg:col-span-7">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-xs text-[var(--accent)]">{project.index}</span>
                  <span className="font-mono text-xs text-[var(--ink-muted)]">{project.metric}</span>
                </div>

                <h3
                  data-reveal
                  className="mt-3 font-display text-2xl font-semibold tracking-[-0.02em] text-[var(--ink)] sm:text-[1.75rem]"
                >
                  {project.links[0] ? (
                    <a
                      href={project.links[0].href}
                      target="_blank"
                      rel="noreferrer"
                      className="link-underline project-title-link"
                    >
                      {project.title}
                    </a>
                  ) : (
                    <span>{project.title}</span>
                  )}
                </h3>

                <p data-reveal className="mt-3 text-base leading-relaxed text-[var(--ink-secondary)]">
                  {project.summary}
                </p>

                <p data-reveal className="mt-3 text-base leading-relaxed text-[var(--ink)]">
                  {project.contribution}
                </p>

                <p className="mt-5 font-mono text-xs text-[var(--ink-muted)]">
                  {project.stack.join(' · ')}
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-6">
                  {project.links.map((link) => (
                    <a
                      key={link.href}
                      href={link.href}
                      target="_blank"
                      rel="noreferrer"
                      className="link-underline text-sm font-medium"
                    >
                      {link.label}
                    </a>
                  ))}
                  {project.note ? (
                    <span className="text-sm text-[var(--ink-muted)]">{project.note}</span>
                  ) : null}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
