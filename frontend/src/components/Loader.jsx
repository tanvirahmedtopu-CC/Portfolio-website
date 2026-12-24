import React, { useEffect, useRef, useState } from 'react';
import { animate, useReducedMotion } from 'framer-motion';
import Logo from './ui/Logo';
import { triangleHole } from '../lib/triangle';

const fontsReady = () => Promise.race([
  document.fonts?.ready ?? Promise.resolve(),
  new Promise((resolve) => setTimeout(resolve, 700)),
]);

// The play triangle in the A grows and opens into the hero.
export default function Loader({ onOpen }) {
  const cover = useRef(null);
  const edge = useRef(null);
  const [done, setDone] = useState(false);
  const reduced = useReducedMotion();

  useEffect(() => {
    let live = true;
    let controls;
    const hold = new Promise((resolve) => setTimeout(resolve, 640)); // one turn of the mark
    Promise.all([fontsReady(), hold]).then(() => {
      if (!live) return;
      onOpen();
      if (reduced) { setDone(true); return; }
      const play = cover.current.querySelector('.logo-play');
      const { left, top, width, height } = play.getBoundingClientRect();
      const x = left + width / 3;
      const y = top + height / 2;
      controls = animate(0, 1, {
        duration: 0.8,
        ease: [0.6, 0, 0.2, 1],
        onUpdate: (p) => {
          if (!cover.current) return;
          // The dark cover opens first; the cyan sheet behind it follows, so the edge is cyan.
          cover.current.style.clipPath = triangleHole(x, y, width / 3, p);
          edge.current.style.clipPath = triangleHole(x, y, 1.6, p);
        },
        onComplete: () => setDone(true),
      });
    });
    return () => { live = false; controls?.stop(); };
  }, [reduced, onOpen]);

  if (done) return null;
  return (
    <div className="loader" aria-hidden="true">
      <div ref={edge} className="loader-edge" />
      <div ref={cover} className="loader-cover"><Logo title="" turn="once" /></div>
    </div>
  );
}
