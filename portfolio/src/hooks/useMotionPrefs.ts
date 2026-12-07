import { useEffect, useState } from 'react';

interface MotionPrefs {
  prefersReducedMotion: boolean;
  canUse3D: boolean;
  isFinePointer: boolean;
}

function hasWebGLSupport(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl') || canvas.getContext('experimental-webgl')),
    );
  } catch {
    return false;
  }
}

function isLowPowerMobile(): boolean {
  if (typeof window === 'undefined') return true;
  const narrowViewport = window.innerWidth < 768;
  const coarsePointer = window.matchMedia('(pointer: coarse)').matches;
  const nav = navigator as Navigator & { connection?: { saveData?: boolean } };
  const saveData = Boolean(nav.connection?.saveData);
  const lowCores = typeof navigator.hardwareConcurrency === 'number' && navigator.hardwareConcurrency <= 2;
  return narrowViewport || coarsePointer || saveData || lowCores;
}

export function useMotionPrefs(): MotionPrefs {
  const [prefs, setPrefs] = useState<MotionPrefs>(() => {
    if (typeof window === 'undefined') {
      return { prefersReducedMotion: false, canUse3D: false, isFinePointer: false };
    }
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const fine = window.matchMedia('(pointer: fine) and (hover: hover)').matches;
    const can3D = !reduced && !isLowPowerMobile() && hasWebGLSupport();
    return { prefersReducedMotion: reduced, canUse3D: can3D, isFinePointer: fine };
  });

  useEffect(() => {
    const reducedMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const fineMq = window.matchMedia('(pointer: fine) and (hover: hover)');

    const evaluate = () => {
      const reduced = reducedMq.matches;
      const fine = fineMq.matches;
      const can3D = !reduced && !isLowPowerMobile() && hasWebGLSupport();
      setPrefs({ prefersReducedMotion: reduced, canUse3D: can3D, isFinePointer: fine });
    };

    reducedMq.addEventListener('change', evaluate);
    fineMq.addEventListener('change', evaluate);
    window.addEventListener('resize', evaluate, { passive: true });
    return () => {
      reducedMq.removeEventListener('change', evaluate);
      fineMq.removeEventListener('change', evaluate);
      window.removeEventListener('resize', evaluate);
    };
  }, []);

  return prefs;
}
