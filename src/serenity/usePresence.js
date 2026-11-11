import { useEffect, useRef, useState } from 'react';

// Keeps an element mounted while its Exit pattern plays: returns [mounted, exiting, onAnimationEnd].
// The element takes .is-exiting while leaving and unmounts on its own animationend (or at once under reduced motion
// when no animation runs: a timeout of Duration/Exit/S backs it up).
export function usePresence(shown, ms = 240) {
  const [mounted, setMounted] = useState(shown);
  const timer = useRef();
  useEffect(() => {
    clearTimeout(timer.current);
    if (shown) setMounted(true);
    else if (mounted) timer.current = setTimeout(() => setMounted(false), ms);
    return () => clearTimeout(timer.current);
  }, [shown]);
  const onAnimationEnd = (e) => { if (!shown && e.target === e.currentTarget) setMounted(false); };
  return [mounted, mounted && !shown, onAnimationEnd];
}
