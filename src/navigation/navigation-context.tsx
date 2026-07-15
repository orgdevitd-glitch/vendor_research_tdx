import * as React from 'react';
import { useLocation, useNavigate, useNavigationType } from 'react-router-dom';
import {
  createAppNavigation,
  consumeNavigationIntent,
  setNavigationIntent,
  type AppNavigation,
  type NavigationDirection,
} from './navigation-service';
import {
  breadcrumbFor,
  matchRouteMeta,
  parseFormStep,
  type ResearchFormStep,
  type TransitionType,
} from './route-config';

type NavigationContextValue = {
  nav: AppNavigation;
  direction: NavigationDirection;
  transition: TransitionType;
  meta: ReturnType<typeof matchRouteMeta>;
  breadcrumb: string;
  formStep: ResearchFormStep | null;
  formDirty: boolean;
  setFormDirty: (dirty: boolean) => void;
  draftSavedAt: number | null;
  setDraftSavedAt: (ts: number | null) => void;
  leaveConfirmOpen: boolean;
  activeOverlay: string | null;
  setActiveOverlay: (id: string | null) => void;
  requestLeaveToHome: () => void;
  confirmLeave: () => void;
  cancelLeave: () => void;
};

const NavigationContext = React.createContext<NavigationContextValue | null>(null);

export function NavigationProvider({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate();
  const location = useLocation();
  const navType = useNavigationType();
  const nav = React.useMemo(() => createAppNavigation(navigate), [navigate]);

  const [intent, setIntent] = React.useState(() => consumeNavigationIntent());
  const [formDirty, setFormDirty] = React.useState(false);
  const [draftSavedAt, setDraftSavedAt] = React.useState<number | null>(null);
  const [leaveConfirmOpen, setLeaveConfirmOpen] = React.useState(false);
  const [activeOverlay, setActiveOverlay] = React.useState<string | null>(null);
  const leaveActionRef = React.useRef<(() => void) | null>(null);

  React.useEffect(() => {
    // Sync browser back/forward with direction when no explicit intent was set
    if (navType === 'POP') {
      setNavigationIntent(-1, 'back');
    }
    setIntent(consumeNavigationIntent());
  }, [location.key, navType]);

  const meta = matchRouteMeta(location.pathname);
  const formStep = location.pathname.startsWith('/research/new')
    ? parseFormStep(new URLSearchParams(location.search).get('step'))
    : null;

  const requestLeaveToHome = React.useCallback(() => {
    if (formDirty && location.pathname.startsWith('/research/new')) {
      leaveActionRef.current = () => {
        setFormDirty(false);
        nav.goHome();
      };
      setLeaveConfirmOpen(true);
      return;
    }
    nav.goHome();
  }, [formDirty, location.pathname, nav]);

  const confirmLeave = React.useCallback(() => {
    setLeaveConfirmOpen(false);
    leaveActionRef.current?.();
    leaveActionRef.current = null;
  }, []);

  const cancelLeave = React.useCallback(() => {
    setLeaveConfirmOpen(false);
    leaveActionRef.current = null;
  }, []);

  React.useEffect(() => {
    if (leaveConfirmOpen) {
      setActiveOverlay('leave-confirm');
    } else if (activeOverlay === 'leave-confirm') {
      setActiveOverlay(null);
    }
  }, [leaveConfirmOpen, activeOverlay]);

  const value: NavigationContextValue = {
    nav,
    direction: intent.direction,
    transition: intent.transition,
    meta,
    breadcrumb: breadcrumbFor(location.pathname, formStep ?? undefined),
    formStep,
    formDirty,
    setFormDirty,
    draftSavedAt,
    setDraftSavedAt,
    leaveConfirmOpen,
    activeOverlay,
    setActiveOverlay,
    requestLeaveToHome,
    confirmLeave,
    cancelLeave,
  };

  return (
    <NavigationContext.Provider value={value}>{children}</NavigationContext.Provider>
  );
}

export function useAppNavigation() {
  const ctx = React.useContext(NavigationContext);
  if (!ctx) {
    throw new Error('useAppNavigation must be used within NavigationProvider');
  }
  return ctx;
}
