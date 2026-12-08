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
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-3 px-6 py-3.5 sm:px-8 sm:py-4">
        <a
          href="#top"
          className="inline-flex items-center gap-3 text-sm font-medium tracking-tight text-[var(--ink)] no-underline"
        >
          <span
            aria-hidden="true"
            className="inline-block h-2.5 w-2.5 bg-[var(--accent)]"
          />
          <span className="font-display font-semibold tracking-tight">{PROFILE.name}</span>
        </a>

        <nav aria-label="Primary navigation" className="flex flex-wrap items-center gap-4 sm:gap-7">
          <ul className="flex items-center gap-4 sm:gap-6">
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  className="link-underline text-xs text-[var(--ink-secondary)] transition-colors hover:text-[var(--ink)] sm:text-sm"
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
            className="inline-flex items-center gap-2 border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 font-mono text-xs text-[var(--ink)] transition-colors hover:border-[var(--border-strong)] sm:px-3 sm:py-1.5"
          >
            <span
              aria-hidden="true"
              className="inline-block h-2 w-2 rounded-full border border-[var(--ink)]"
              style={{
                backgroundColor: theme === 'dark' ? 'var(--ink)' : 'transparent',
              }}
            />
            <span>{theme === 'dark' ? 'Dark' : 'Light'}</span>
          </button>
        </nav>
      </div>
    </header>
  );
}
