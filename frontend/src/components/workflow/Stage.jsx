import React, { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { captions, cut, film, shotList, stills } from '../../data/workflow';

const base = `${process.env.PUBLIC_URL}/media/workflow/`;
const { wave } = film;
const near = (seen) => seen[seen.length - 1].isIntersecting; // a quick jump reports twice, the last one counts
const line = (t) => captions.reduce((found, entry, i) => (t >= entry.from ? i : found), 0);

// The picture beside the steps. `read()` says how far the reader is, from 0 to 4.
export default function Stage({ read, step }) {
  const reduced = useReducedMotion();
  const box = useRef(null);
  const canvas = useRef(null);
  const video = useRef(null);
  const [live, setLive] = useState(false);
  const [said, setSaid] = useState(0);

  useEffect(() => {
    if (reduced) return undefined;
    let scene = null;
    let raf = 0;
    let shown = false;
    let gone = false;
    let asked = false;
    let t = -0.6;
    let last = 0;
    let ratio = Math.min(2, window.devicePixelRatio || 1);
    let slow = 0;
    let drawn = null;
    const film = video.current;

    const size = () => {
      if (!scene) return;
      const { clientWidth: w, clientHeight: h } = box.current;
      const wide = window.innerWidth >= 960 && h > 500;
      scene.size(w, h, ratio, wide ? 84 : 10, wide ? 104 : 58);
      drawn = null;
    };
    const tick = (time) => {
      raf = requestAnimationFrame(tick);
      const gap = Math.min(100, time - last || 16);
      last = time;
      const goal = read();
      t += (goal - t) * (1 - Math.exp(-gap / 90));
      if (Math.abs(goal - t) < 0.0006) t = goal;
      setSaid(line(t));
      const rolling = t > 3.15;
      if (rolling && film.paused) film.play().catch(() => {});
      if (!rolling && !film.paused) film.pause();
      if (t === drawn && !rolling && !scene.drifting()) return; // nothing moved, nothing to draw
      scene.film(film.readyState >= 2);
      scene.at(t);
      scene.render();
      drawn = t;
      // A computer that cannot keep up gets fewer pixels, not fewer frames.
      slow = gap > 26 ? slow + 1 : Math.max(0, slow - 0.5);
      if (slow > 24 && ratio > 1) { ratio = Math.max(1, ratio - 0.5); slow = 0; size(); }
    };
    const start = () => { if (scene && shown && !raf && !gone) { last = 0; raf = requestAnimationFrame(tick); } };
    const stop = () => { cancelAnimationFrame(raf); raf = 0; film.pause(); };

    // The 3D part is only fetched when the section is a screen or two away.
    const fetcher = new IntersectionObserver(async (seen) => {
      if (!near(seen) || asked) return;
      asked = true;
      fetcher.disconnect();
      film.preload = 'auto';
      try {
        const { createScene } = await import(/* webpackChunkName: "workflow-3d" */ './scene');
        const made = await createScene({ canvas: canvas.current, video: film, seconds: cut.seconds, wave });
        if (gone) { made.dispose(); return; }
        scene = made;
        size();
        t = read();
        scene.at(t);
        scene.render();
        setLive(true);
        start();
      } catch (error) { /* no WebGL here: the still pictures stay */ }
    }, { rootMargin: '150% 0px' });
    const watcher = new IntersectionObserver((seen) => { shown = near(seen); if (shown) start(); else stop(); });
    const sizer = new ResizeObserver(size);
    fetcher.observe(box.current);
    watcher.observe(box.current);
    sizer.observe(box.current);

    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const aim = (event) => scene?.aim(event.clientX / window.innerWidth - 0.5, event.clientY / window.innerHeight - 0.5);
    if (fine) window.addEventListener('pointermove', aim, { passive: true });
    const lost = (event) => { event.preventDefault(); stop(); setLive(false); };
    const node = canvas.current;
    node.addEventListener('webglcontextlost', lost);

    return () => {
      gone = true;
      stop();
      fetcher.disconnect(); watcher.disconnect(); sizer.disconnect();
      window.removeEventListener('pointermove', aim);
      node.removeEventListener('webglcontextlost', lost);
      scene?.dispose();
    };
  }, [read, reduced]);

  const now = Math.max(0, step);
  const text = live ? said : line(stills[now]);
  return (
    <div ref={box} className="stage" data-live={live || undefined} aria-hidden="true">
      {!live && <img className="stage-still" src={`${base}still-${now + 1}.webp`} alt="" loading="lazy" />}
      <canvas ref={canvas} />
      <video ref={video} src={cut.src} poster={shotList[0].src} muted loop playsInline preload="none" />
      <p className="stage-line">
        <span key={text}>{captions[text].text}</span>
        {captions[text].from < 1 && <small className="label">Example numbers</small>}
      </p>
    </div>
  );
}
