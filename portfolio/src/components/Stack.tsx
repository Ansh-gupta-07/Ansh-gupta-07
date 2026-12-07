import { STACK_GROUPS } from '../data/profile';

export function Stack() {
  return (
    <section id="stack" aria-labelledby="stack-heading" className="scroll-mt-20 border-b border-[var(--border)] py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-6 sm:px-8">
        <div className="mb-12 border-b border-[var(--border)] pb-6">
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-[var(--ink-muted)]">02 / Stack</p>
          <h2
            id="stack-heading"
            data-reveal
            className="mt-2 font-display text-3xl font-bold tracking-[-0.02em] text-[var(--ink)] sm:text-4xl"
          >
            Tools I ship with
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-px border border-[var(--border)] bg-[var(--border)] sm:grid-cols-2 lg:grid-cols-4">
          {STACK_GROUPS.map((group) => (
            <div key={group.category} data-reveal className="bg-[var(--bg)] p-6 sm:p-7">
              <h3 className="font-mono text-xs uppercase tracking-[0.12em] text-[var(--accent)]">
                {group.category}
              </h3>
              <ul className="mt-4 space-y-2 text-sm text-[var(--ink)]">
                {group.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
