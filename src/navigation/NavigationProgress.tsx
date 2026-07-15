import * as React from 'react';
import { cn } from '@/lib/utils';

/**
 * Thin yellow progress line under header.
 * Appears only after ~180ms of pending navigation to avoid flicker.
 */
export function NavigationProgress() {
  const [visible, setVisible] = React.useState(false);
  const [active, setActive] = React.useState(false);

  React.useEffect(() => {
    let showTimer: number | undefined;
    let hideTimer: number | undefined;

    const onClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const anchor = target?.closest?.('a[href]') as HTMLAnchorElement | null;
      if (!anchor) return;
      const href = anchor.getAttribute('href');
      if (!href || href.startsWith('http') || href.startsWith('#')) return;

      window.clearTimeout(showTimer);
      window.clearTimeout(hideTimer);
      setActive(true);
      showTimer = window.setTimeout(() => setVisible(true), 180);
      hideTimer = window.setTimeout(() => {
        setVisible(false);
        setActive(false);
      }, 600);
    };

    document.addEventListener('click', onClick, true);
    return () => {
      document.removeEventListener('click', onClick, true);
      window.clearTimeout(showTimer);
      window.clearTimeout(hideTimer);
    };
  }, []);

  return (
    <div
      className="pointer-events-none absolute inset-x-0 bottom-0 h-0.5 overflow-hidden"
      aria-hidden
    >
      <div
        className={cn(
          'h-full origin-left bg-yellow transition-transform duration-medium ease-out',
          visible && active ? 'scale-x-100' : 'scale-x-0',
        )}
        style={{ transformOrigin: 'left center' }}
      />
    </div>
  );
}
