import type { ResearchFormStep } from './route-config';

export type AppScreen =
  | 'login'
  | 'home'
  | 'vendor_step'
  | 'scope_step'
  | 'initiator_step'
  | 'review_step'
  | 'processing'
  | 'result'
  | 'not_found'
  | 'error';

export type NavigationDirection = 'forward' | 'back' | 'replace' | 'reveal';

export interface NavigationTransition {
  from: AppScreen;
  to: AppScreen;
  allowed: boolean;
  direction: NavigationDirection;
}

const ALL_SCREENS: AppScreen[] = [
  'login',
  'home',
  'vendor_step',
  'scope_step',
  'initiator_step',
  'review_step',
  'processing',
  'result',
  'not_found',
  'error',
];

/** Explicit transition table — used for validation and debug panel. */
export const NAVIGATION_TRANSITIONS: NavigationTransition[] = [
  { from: 'login', to: 'home', allowed: true, direction: 'replace' },
  { from: 'home', to: 'vendor_step', allowed: true, direction: 'forward' },
  { from: 'home', to: 'processing', allowed: true, direction: 'forward' },
  { from: 'home', to: 'result', allowed: true, direction: 'forward' },
  { from: 'vendor_step', to: 'home', allowed: true, direction: 'back' },
  { from: 'vendor_step', to: 'scope_step', allowed: true, direction: 'forward' },
  { from: 'scope_step', to: 'vendor_step', allowed: true, direction: 'back' },
  { from: 'scope_step', to: 'initiator_step', allowed: true, direction: 'forward' },
  { from: 'initiator_step', to: 'scope_step', allowed: true, direction: 'back' },
  { from: 'initiator_step', to: 'review_step', allowed: true, direction: 'forward' },
  { from: 'review_step', to: 'initiator_step', allowed: true, direction: 'back' },
  { from: 'review_step', to: 'processing', allowed: true, direction: 'forward' },
  { from: 'processing', to: 'result', allowed: true, direction: 'reveal' },
  { from: 'processing', to: 'home', allowed: true, direction: 'back' },
  { from: 'processing', to: 'vendor_step', allowed: true, direction: 'forward' },
  { from: 'result', to: 'home', allowed: true, direction: 'back' },
  { from: 'result', to: 'vendor_step', allowed: true, direction: 'forward' },
  { from: 'result', to: 'processing', allowed: true, direction: 'back' },
  { from: 'error', to: 'home', allowed: true, direction: 'replace' },
  { from: 'error', to: 'login', allowed: true, direction: 'replace' },
  { from: 'not_found', to: 'home', allowed: true, direction: 'replace' },
  { from: 'not_found', to: 'vendor_step', allowed: true, direction: 'forward' },
];

export function formStepToScreen(step: ResearchFormStep): AppScreen {
  switch (step) {
    case 'vendor':
      return 'vendor_step';
    case 'scope':
      return 'scope_step';
    case 'initiator':
      return 'initiator_step';
    case 'review':
      return 'review_step';
  }
}

export function screenFromPath(pathname: string, step?: ResearchFormStep | null): AppScreen {
  if (pathname === '/login') return 'login';
  if (pathname === '/') return 'home';
  if (pathname === '/404') return 'not_found';
  if (pathname.startsWith('/research/new')) {
    return formStepToScreen(step ?? 'vendor');
  }
  if (/\/research\/[^/]+\/result\/?$/.test(pathname)) return 'result';
  if (/\/research\/[^/]+\/status\/?$/.test(pathname)) return 'processing';
  if (pathname.startsWith('/research/result/')) return 'result';
  if (pathname.startsWith('/research/') && pathname !== '/research/new') return 'processing';
  return 'not_found';
}

export function isTransitionAllowed(from: AppScreen, to: AppScreen): boolean {
  if (from === to) return true;
  const explicit = NAVIGATION_TRANSITIONS.find((t) => t.from === from && t.to === to);
  if (explicit) return explicit.allowed;
  // Global escape hatches
  if (to === 'home' || to === 'login' || to === 'not_found') return true;
  if (from === 'error') return true;
  return ALL_SCREENS.includes(to);
}

export function directionForTransition(from: AppScreen, to: AppScreen): NavigationDirection {
  const explicit = NAVIGATION_TRANSITIONS.find((t) => t.from === from && t.to === to);
  if (explicit) return explicit.direction;
  const formOrder: AppScreen[] = [
    'vendor_step',
    'scope_step',
    'initiator_step',
    'review_step',
  ];
  const fromIdx = formOrder.indexOf(from);
  const toIdx = formOrder.indexOf(to);
  if (fromIdx >= 0 && toIdx >= 0) {
    return toIdx > fromIdx ? 'forward' : 'back';
  }
  if (to === 'home' || to === 'login') return 'back';
  if (to === 'result' && from === 'processing') return 'reveal';
  return 'forward';
}
