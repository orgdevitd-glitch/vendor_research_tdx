import * as React from 'react';
import { createPortal } from 'react-dom';
import { useAppNavigation } from './navigation-context';
import { getLastNavigationAction, peekNavigationIntent } from './navigation-service';
import { screenFromPath } from './navigation-state-machine';

const ENABLED = import.meta.env.DEV && import.meta.env.VITE_NAVIGATION_DEBUG === 'true';

export function NavigationDebugPanel() {
  const [visible, setVisible] = React.useState(ENABLED);
  const ctx = useAppNavigation();

  if (!ENABLED || !visible) return null;

  const pathname = window.location.pathname;
  const search = window.location.search;
  const intent = peekNavigationIntent();
  const screen = screenFromPath(pathname, ctx.formStep);

  return createPortal(
    <div
      className="fixed bottom-4 left-4 z-[9999] max-w-xs rounded-lg border border-black-12 bg-white/95 p-3 font-mono text-[10px] leading-relaxed shadow-popover backdrop-blur-sm"
      role="complementary"
      aria-label="Navigation debug"
    >
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="font-semibold text-black">Nav debug</span>
        <button
          type="button"
          className="rounded px-1 text-black-58 hover:bg-black-3"
          onClick={() => setVisible(false)}
        >
          ×
        </button>
      </div>
      <dl className="space-y-1 text-black-72">
        <Row k="path" v={pathname} />
        <Row k="query" v={search || '—'} />
        <Row k="screen" v={screen} />
        <Row k="formStep" v={ctx.formStep ?? '—'} />
        <Row k="direction" v={String(intent.direction)} />
        <Row k="transition" v={ctx.transition} />
        <Row k="dirty" v={String(ctx.formDirty)} />
        <Row k="leaveDialog" v={String(ctx.leaveConfirmOpen)} />
        <Row k="overlay" v={ctx.activeOverlay ?? '—'} />
        <Row k="lastAction" v={getLastNavigationAction() ?? '—'} />
      </dl>
    </div>,
    document.body,
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex gap-2">
      <dt className="shrink-0 text-black-40">{k}</dt>
      <dd className="truncate text-black">{v}</dd>
    </div>
  );
}
