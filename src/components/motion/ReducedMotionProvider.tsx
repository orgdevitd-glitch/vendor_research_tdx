import * as React from 'react';

const ReducedMotionContext = React.createContext(false);

export function ReducedMotionProvider({ children }: { children: React.ReactNode }) {
  const [reduced, setReduced] = React.useState(false);

  React.useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  return (
    <ReducedMotionContext.Provider value={reduced}>{children}</ReducedMotionContext.Provider>
  );
}

export function useReducedMotion() {
  return React.useContext(ReducedMotionContext);
}

export const motionSpring = {
  type: 'spring' as const,
  duration: 0.5,
  bounce: 0.15,
};
