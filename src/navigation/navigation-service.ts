import type { NavigateFunction } from 'react-router-dom';
import { clearDraft } from '@/features/research-create/draft';
import {
  type ResearchFormStep,
  type TransitionType,
  routes,
  indexFromStep,
} from './route-config';

export type NavigationDirection = 1 | -1 | 0;

let pendingDirection: NavigationDirection = 1;
let pendingTransition: TransitionType = 'forward';
let lastAction: string | null = null;

export function setNavigationIntent(
  direction: NavigationDirection,
  transition: TransitionType = direction < 0 ? 'back' : 'forward',
  action?: string,
) {
  pendingDirection = direction;
  pendingTransition = transition;
  if (action) lastAction = action;
}

export function consumeNavigationIntent(): {
  direction: NavigationDirection;
  transition: TransitionType;
} {
  const result = { direction: pendingDirection, transition: pendingTransition };
  pendingDirection = 1;
  pendingTransition = 'forward';
  return result;
}

export function peekNavigationIntent() {
  return { direction: pendingDirection, transition: pendingTransition };
}

export function getLastNavigationAction() {
  return lastAction;
}

export function createAppNavigation(navigate: NavigateFunction) {
  return {
    goHome(options?: { replace?: boolean }) {
      setNavigationIntent(options?.replace ? 0 : -1, options?.replace ? 'replace' : 'back', 'goHome');
      void navigate(routes.home, { replace: options?.replace });
    },
    startResearch() {
      clearDraft();
      setNavigationIntent(1, 'forward', 'startResearch');
      void navigate(routes.formStep('vendor'));
    },
    goToVendorStep() {
      setNavigationIntent(-1, 'back', 'goToVendorStep');
      void navigate(routes.formStep('vendor'));
    },
    goToScopeStep(from?: ResearchFormStep) {
      const dir = from && indexFromStep('scope') < indexFromStep(from) ? -1 : 1;
      setNavigationIntent(dir as NavigationDirection, dir < 0 ? 'back' : 'forward', 'goToScopeStep');
      void navigate(routes.formStep('scope'));
    },
    goToInitiatorStep(from?: ResearchFormStep) {
      const dir = from && indexFromStep('initiator') < indexFromStep(from) ? -1 : 1;
      setNavigationIntent(dir as NavigationDirection, dir < 0 ? 'back' : 'forward', 'goToInitiatorStep');
      void navigate(routes.formStep('initiator'));
    },
    goToReviewStep(from?: ResearchFormStep) {
      const dir = from && indexFromStep('review') < indexFromStep(from) ? -1 : 1;
      setNavigationIntent(dir as NavigationDirection, dir < 0 ? 'back' : 'forward', 'goToReviewStep');
      void navigate(routes.formStep('review'));
    },
    goToResearchStep(step: ResearchFormStep, from?: ResearchFormStep) {
      const dir =
        from !== undefined
          ? indexFromStep(step) >= indexFromStep(from)
            ? 1
            : -1
          : 1;
      setNavigationIntent(dir as NavigationDirection, dir < 0 ? 'back' : 'forward', `goToResearchStep:${step}`);
      void navigate(routes.formStep(step));
    },
    openResearch(token: string) {
      setNavigationIntent(1, 'forward', 'openResearch');
      void navigate(routes.researchStatus(token));
    },
    openResearchStatus(token: string) {
      setNavigationIntent(1, 'forward', 'openResearchStatus');
      void navigate(routes.researchStatus(token));
    },
    openResearchResult(token: string) {
      setNavigationIntent(0, 'reveal', 'openResearchResult');
      void navigate(routes.researchResult(token));
    },
    goToProcessing(token: string) {
      setNavigationIntent(1, 'forward', 'goToProcessing');
      void navigate(routes.researchStatus(token), { replace: true });
    },
    goToResult(token: string) {
      setNavigationIntent(0, 'reveal', 'goToResult');
      void navigate(routes.researchResult(token), { replace: true });
    },
    goBackSafely(fallback: string = routes.home) {
      setNavigationIntent(-1, 'back', 'goBackSafely');
      if (typeof window !== 'undefined' && window.history.length > 1) {
        void navigate(-1);
      } else {
        void navigate(fallback, { replace: true });
      }
    },
    goBack() {
      setNavigationIntent(-1, 'back', 'goBack');
      void navigate(-1);
    },
    goLogin() {
      setNavigationIntent(0, 'replace', 'goLogin');
      void navigate(routes.login, { replace: true });
    },
  };
}

export type AppNavigation = ReturnType<typeof createAppNavigation>;
