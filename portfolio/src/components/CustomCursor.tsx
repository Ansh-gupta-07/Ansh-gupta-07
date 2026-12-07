import { useEffect, useRef } from 'react';
import gsap from 'gsap';

interface CustomCursorProps {
  enabled: boolean;
}

export function CustomCursor({ enabled }: CustomCursorProps) {
  const dotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!enabled) {
      document.documentElement.classList.remove('has-custom-cursor');
      return;
    }

    const dot = dotRef.current;
    if (!dot) return;

    document.documentElement.classList.add('has-custom-cursor');
    const moveX = gsap.quickTo(dot, 'x', { duration: 0.16, ease: 'power3.out' });
    const moveY = gsap.quickTo(dot, 'y', { duration: 0.16, ease: 'power3.out' });

    const onMove = (e: PointerEvent) => {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      dot.setAttribute('data-visible', 'true');
      moveX(e.clientX);
      moveY(e.clientY);

      const target = e.target as Element | null;
      const interactive = target?.closest('a, button, [role="button"], input, textarea');
      dot.setAttribute('data-active', interactive ? 'true' : 'false');
    };

    const onLeave = () => {
      dot.setAttribute('data-visible', 'false');
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);

    return () => {
      document.documentElement.classList.remove('has-custom-cursor');
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, [enabled]);

  if (!enabled) return null;

  return <div ref={dotRef} className="custom-cursor-dot" aria-hidden="true" data-visible="false" data-active="false" />;
}
