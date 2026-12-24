import { useEffect } from 'react';
import { frame, cancelFrame } from 'framer-motion';
import Lenis from 'lenis';

// Lenis runs on Framer Motion's own frame loop, so the page position and every
// scroll-linked movement update in the same frame instead of racing each other.
export default function useSmoothScroll() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const lenis = new Lenis({
      anchors: true,
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    const update = ({ timestamp }) => lenis.raf(timestamp);
    frame.update(update, true);
    window.__lenis = lenis;
    return () => {
      cancelFrame(update);
      lenis.destroy();
      window.__lenis = null;
    };
  }, []);
}
