import { useCallback, useEffect, useState } from 'react';
import type { Theme } from '../types/portfolio';

function getInitialTheme(): Theme {
  if (typeof window === 'undefined') return 'light';

  try {
    const param = new URLSearchParams(window.location.search).get('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const stored = window.localStorage.getItem('theme');
    const current: Theme =
      stored === 'light' || stored === 'dark' ? stored : prefersDark ? 'dark' : 'light';

    if (param === 'light' || param === 'dark') {
      return param;
    }
    if (param === 'toggle') {
      return current === 'dark' ? 'light' : 'dark';
    }
  } catch {
    // Ignore URL/storage parsing errors.
  }

  const attr = document.documentElement.getAttribute('data-theme');
  if (attr === 'light' || attr === 'dark') return attr;
  const stored = window.localStorage.getItem('theme');
  if (stored === 'light' || stored === 'dark') return stored;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(getInitialTheme);

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', theme);
    root.classList.toggle('dark', theme === 'dark');
    try {
      window.localStorage.setItem('theme', theme);
    } catch {
      // Ignore storage access failures in private browsing modes.
    }
  }, [theme]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (e: MediaQueryListEvent) => {
      try {
        if (!window.localStorage.getItem('theme')) {
          setTheme(e.matches ? 'dark' : 'light');
        }
      } catch {
        setTheme(e.matches ? 'dark' : 'light');
      }
    };
    mq.addEventListener('change', handleChange);
    return () => mq.removeEventListener('change', handleChange);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  return { theme, toggleTheme };
}
