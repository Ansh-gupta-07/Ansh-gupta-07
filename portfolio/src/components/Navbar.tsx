import { PROFILE } from '../data/profile';
import type { Theme } from '../types/portfolio';

interface NavbarProps {
  theme: Theme;
  onToggleTheme: () => void;
}

const NAV_ITEMS = [
  { label: 'Work', href: '#work' },
  { label: 'Stack', href: '#stack' },
  { label: 'About', href: '#about' },
  { label: 'Contact', href: '#contact' },
];

export function Navbar({ theme, onToggleTheme }: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--bg)]">
      <div className="mx-auto flex max-w-6xl items-baseline justify-between gap-4 px-6 py-4 sm:px-8">
        <div className="flex items-baseline gap-6">
          <a
            href="#top"
            className="inline-flex items-center gap-2.5 font-display text-base font-medium tracking-[0.01em] text-[var(--ink)] no-underline"
          >
            <span aria-hidden="true" className="inline-block h-2 w-2 rounded-full bg-[var(--accent)]" />
            <span>{PROFILE.name}</span>
          </a>
          <span className="hidden text-sm text-[var(--ink-muted)] md:inline">{PROFILE.location}</span>
        </div>

        <nav aria-label="Primary navigation" className="flex items-baseline gap-6 sm:gap-8">
          <ul className="hidden items-baseline gap-6 sm:flex">
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  className="font-display text-sm font-medium text-[var(--ink-secondary)] no-underline transition-colors hover:text-[var(--accent)]"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            aria-pressed={theme === 'dark'}
            className="cursor-pointer border-0 bg-transparent p-0 py-0.5 text-sm text-[var(--ink-muted)] underline decoration-[var(--border-strong)] underline-offset-4 transition-colors hover:text-[var(--ink)] hover:decoration-[var(--accent)]"
          >
            Switch theme ({theme === 'dark' ? 'dark' : 'light'})
          </button>
        </nav>
      </div>
    </header>
  );
}
