import * as React from 'react';
import { useLocation } from 'react-router-dom';
import { LogOut, Map, Menu, Plus, X, ArrowLeft } from 'lucide-react';
import { Wordmark } from '@/components/brand/Wordmark';
import { Button } from '@/components/ui/Button';
import { ProcessMapPanel, type ProcessMapPhase } from '@/components/navigation/ProcessMapPanel';
import { useLogout } from '@/features/auth/useAuth';
import { useAppNavigation } from '@/navigation/navigation-context';
import { indexFromStep } from '@/navigation/route-config';
import { cn } from '@/lib/utils';
import { AnimatePresence, motion } from 'motion/react';
import { useReducedMotion } from '@/components/motion/ReducedMotionProvider';

import { ScrollProgress } from '@/components/visual/ScrollProgress';

export function AppHeader() {
  const location = useLocation();
  const logout = useLogout();
  const reduced = useReducedMotion();
  const {
    meta,
    breadcrumb,
    formStep,
    requestLeaveToHome,
    nav,
  } = useAppNavigation();

  const [mapOpen, setMapOpen] = React.useState(false);
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const mapTriggerRef = React.useRef<HTMLButtonElement>(null);

  const phase: ProcessMapPhase = location.pathname.startsWith('/research/new')
    ? 'form'
    : /\/research\/[^/]+\/result\/?$/.test(location.pathname) ||
        location.pathname.startsWith('/research/result/')
      ? 'result'
      : location.pathname.startsWith('/research/')
        ? 'processing'
        : 'home';

  const showNew =
    !location.pathname.startsWith('/research/new') &&
    !location.pathname.startsWith('/research/');

  const onWordmark = (e: React.MouseEvent) => {
    e.preventDefault();
    requestLeaveToHome();
  };

  const onBack = () => {
    if (location.pathname.startsWith('/research/new')) {
      if (formStep === 'vendor' || !formStep) {
        requestLeaveToHome();
        return;
      }
      const order = ['vendor', 'scope', 'initiator', 'review'] as const;
      const idx = order.indexOf(formStep);
      const prev = order[Math.max(0, idx - 1)] ?? 'vendor';
      nav.goToResearchStep(prev, formStep);
      return;
    }
    if (location.pathname.startsWith('/research/')) {
      requestLeaveToHome();
      return;
    }
    nav.goBack();
  };

  const showScrollProgress =
    location.pathname === '/' ||
    /\/research\/[^/]+\/result\/?$/.test(location.pathname) ||
    location.pathname.startsWith('/research/result/');

  return (
    <>
      <header className="relative sticky top-0 z-[var(--z-header)] border-b border-black-8 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-header max-w-layout items-center justify-between gap-3 px-[var(--layout-gutter)]">
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            {meta.showBackButton ? (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="shrink-0"
                onClick={onBack}
                aria-label="Назад"
              >
                <ArrowLeft className="h-4 w-4" />
              </Button>
            ) : null}
            <a
              href="/"
              onClick={onWordmark}
              className="pressable rounded-md focus-visible:outline-none"
            >
              <Wordmark size="sm" />
            </a>
          </div>

          <p className="hidden min-w-0 truncate text-xs text-black-58 md:block lg:text-sm">
            {breadcrumb}
          </p>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <Button
              ref={mapTriggerRef}
              type="button"
              variant="ghost"
              size="sm"
              className="hidden sm:inline-flex"
              onClick={() => setMapOpen(true)}
              aria-expanded={mapOpen}
            >
              <Map className="h-4 w-4" />
              <span className="hidden lg:inline">Карта процесса</span>
            </Button>

            {showNew ? (
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => nav.startResearch()}
              >
                <Plus className="h-4 w-4" />
                <span className="hidden sm:inline">Новый анализ</span>
              </Button>
            ) : null}

            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="hidden md:inline-flex"
              onClick={() => logout.mutate()}
              disabled={logout.isPending}
              aria-label="Выйти"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden lg:inline">Выйти</span>
            </Button>

            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="sm:hidden"
              aria-label="Меню"
              onClick={() => setMobileOpen(true)}
            >
              <Menu className="h-4 w-4" />
            </Button>
          </div>
        </div>
        {showScrollProgress ? <ScrollProgress /> : null}
      </header>

      <ProcessMapPanel
        open={mapOpen}
        onClose={() => setMapOpen(false)}
        phase={phase}
        formStepIndex={formStep ? indexFromStep(formStep) : 0}
        triggerRef={mapTriggerRef}
      />

      <AnimatePresence>
        {mobileOpen ? (
          <>
            <motion.button
              type="button"
              aria-label="Закрыть меню"
              className="fixed inset-0 z-[var(--z-overlay)] bg-black/25 sm:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Меню"
              className="fixed inset-x-0 bottom-0 z-[var(--z-overlay)] rounded-t-xl border border-black-12 bg-white p-4 shadow-popover sm:hidden"
              initial={reduced ? { opacity: 0 } : { y: '100%' }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduced ? { opacity: 0 } : { y: '100%' }}
              transition={
                reduced
                  ? { duration: 0.12 }
                  : { type: 'spring', duration: 0.5, bounce: 0.12 }
              }
            >
              <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-black-12" />
              <nav className="space-y-1">
                <MobileItem
                  label="Главная"
                  active={location.pathname === '/'}
                  onClick={() => {
                    setMobileOpen(false);
                    requestLeaveToHome();
                  }}
                />
                <MobileItem
                  label="Новый анализ"
                  active={location.pathname.startsWith('/research/new')}
                  onClick={() => {
                    setMobileOpen(false);
                    nav.startResearch();
                  }}
                />
                <MobileItem
                  label="Карта процесса"
                  onClick={() => {
                    setMobileOpen(false);
                    setMapOpen(true);
                  }}
                />
                <MobileItem
                  label="Выйти"
                  onClick={() => {
                    setMobileOpen(false);
                    logout.mutate();
                  }}
                />
              </nav>
              <Button
                type="button"
                variant="ghost"
                className="mt-3 w-full"
                onClick={() => setMobileOpen(false)}
              >
                <X className="h-4 w-4" />
                Закрыть
              </Button>
            </motion.div>
          </>
        ) : null}
      </AnimatePresence>
    </>
  );
}

function MobileItem({
  label,
  active,
  onClick,
}: {
  label: string;
  active?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'pressable flex w-full items-center gap-3 rounded-md px-3 py-3 text-left text-sm',
        active ? 'bg-yellow-8 font-medium text-black' : 'text-black-72 hover:bg-black-2',
      )}
    >
      <span
        className={cn('h-1.5 w-1.5 rounded-full', active ? 'bg-yellow' : 'bg-transparent')}
        aria-hidden
      />
      {label}
    </button>
  );
}
