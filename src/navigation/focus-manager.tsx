import * as React from 'react';
import { useLocation } from 'react-router-dom';

/** Moves focus to #route-heading after pathname changes (not search-only polling). */
export function RouteFocusManager() {
  const location = useLocation();
  const prevPath = React.useRef(location.pathname);

  React.useEffect(() => {
    if (prevPath.current === location.pathname) return;
    prevPath.current = location.pathname;

    const id = window.setTimeout(() => {
      const heading = document.getElementById('route-heading');
      if (heading) {
        heading.setAttribute('tabindex', '-1');
        heading.focus({ preventScroll: true });
      }
    }, 50);

    return () => window.clearTimeout(id);
  }, [location.pathname]);

  return null;
}
