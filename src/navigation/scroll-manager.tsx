import * as React from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';

/**
 * Scrolls main content on PUSH/REPLACE navigations.
 * Does not jump on POP (browser back) or same-path search-only changes for processing polls.
 */
export function RouteScrollManager() {
  const location = useLocation();
  const navType = useNavigationType();
  const prevPath = React.useRef(location.pathname);

  React.useEffect(() => {
    const pathChanged = prevPath.current !== location.pathname;
    prevPath.current = location.pathname;

    if (!pathChanged && location.pathname.startsWith('/research/new')) {
      // Step change via search — scroll to step heading
      const heading = document.getElementById('route-heading');
      heading?.scrollIntoView({ block: 'start', behavior: 'smooth' });
      return;
    }

    if (navType === 'POP') {
      return;
    }

    if (pathChanged) {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' in window ? 'instant' as ScrollBehavior : 'auto' });
    }
  }, [location.pathname, location.search, navType]);

  return null;
}
