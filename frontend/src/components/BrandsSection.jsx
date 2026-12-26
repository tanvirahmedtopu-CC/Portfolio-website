import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll } from 'framer-motion';
import { brands, followersTotal, compact } from '../data/site';
import { films } from '../data/films';
import useMediaQuery from '../hooks/useMediaQuery';
import { loadImage } from '../lib/monitor';
import * as lens from '../lib/glass';
import CutHeading from './ui/CutHeading';
import { Play } from './ui/Icons';

const SWIPE = { duration: 0.45, ease: [0.32, 0.72, 0, 1] };

// Two accounts: the second one slides in after a moment.
function Shots({ brand, active }) {
  const [at, setAt] = useState(0);
  const { shots } = brand;
  useEffect(() => {
    if (!active || shots.length < 2) { setAt(0); return undefined; }
    const timer = setTimeout(() => setAt(1), 1900);
    return () => clearTimeout(timer);
  }, [active, shots]);
  return shots.map((src, i) => (
    <motion.img key={src} className="phone-page" src={src} alt={i ? '' : `The ${brand.name} profile`} style={{ objectPosition: brand.focus }} initial={false} animate={{ x: `${(i - at) * 100}%` }} transition={SWIPE} />
  ));
}

function Screen({ brand, active, onWatch }) {
  if (!brand.cover) return <Shots brand={brand} active={active} />;
  const watch = (event) => {
    const { left, top, width, height } = event.currentTarget.querySelector('.play').getBoundingClientRect();
    onWatch(films.find((film) => film.id === brand.film), { x: left + width / 2, y: top + height / 2, from: event.currentTarget });
  };
  return (
    <div className="phone-note">
      <img src={brand.cover} alt="Thumbnail of the finished video" />
      <div>
        <strong>{brand.coverTitle}</strong>
        <p>{brand.work}</p>
        <p>{brand.credits}</p>
        <button ref={lens.pill} type="button" className="btn glass btn-main" onClick={watch}><Play /> Watch the film</button>
      </div>
    </div>
  );
}

// Wide screens: scrolling runs down the list, and the phone swipes to each profile.
function BrandList({ onWatch, children }) {
  const [active, setActive] = useState(0);
  const [shown, setShown] = useState({ index: 0, way: 1 });
  const grid = useRef(null);
  const step = useRef(0);
  const reduced = useReducedMotion();

  // The first brand stays up a moment, long enough to press its film. The last one comes up while the phone is still whole.
  const { scrollYProgress } = useScroll({ target: grid, offset: ['start 64px', 'end 92%'] });
  useMotionValueEvent(scrollYProgress, 'change', (p) => {
    const next = Math.min(brands.length - 1, Math.floor(p * brands.length));
    if (next !== step.current) { step.current = next; setActive(next); }
  });

  // A fast pass down the list skips to the last one instead of queuing ten swipes.
  useEffect(() => {
    const timer = setTimeout(() => setShown((now) => ({ index: active, way: active >= now.index ? 1 : -1 })), 90);
    return () => clearTimeout(timer);
  }, [active]);

  const brand = brands[shown.index];
  const page = {
    enter: (way) => (reduced ? { opacity: 0 } : { y: `${way * 100}%` }),
    rest: { y: 0, opacity: 1 },
    leave: (way) => (reduced ? { opacity: 0 } : { y: `${way * -100}%` }),
  };

  return (
    <div ref={grid} className="brands-grid">
      <div className="brand-side">
        {children}
        <ul className="brand-list">
          {brands.map((item, i) => (
            <li key={item.name}>
              <button type="button" className="brand-row" data-active={active === i || undefined} aria-pressed={active === i}
                onPointerMove={(event) => { if (event.movementX || event.movementY) setActive(i); }}
                onFocus={(event) => { if (event.target.matches(':focus-visible')) setActive(i); }}
                onClick={() => setActive(i)}>
                <span className="brand-name title">{item.name}</span>
                <span className="brand-meta">
                  {item.followers ? <><span className="tc">{compact(item.followers)}</span> on {item.platform}</> : item.short}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div className="brand-stage">
        <div className="phone">
          <div className="phone-screen">
            <AnimatePresence initial={false} custom={shown.way}>
              <motion.div key={brand.name} className="phone-page" custom={shown.way} variants={page} initial="enter" animate="rest" exit="leave" transition={SWIPE}>
                <Screen brand={brand} active onWatch={onWatch} />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}

// Phones: the profiles themselves, side by side.
function BrandRail({ onWatch, children }) {
  const [active, setActive] = useState(0);
  const rail = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => { if (entry.isIntersecting) setActive(Number(entry.target.dataset.index)); });
    }, { root: rail.current, threshold: 0.75 });
    [...rail.current.children].forEach((card) => observer.observe(card));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="brands-grid">
      {children}
      <div ref={rail} className="brand-rail" data-lenis-prevent-horizontal tabIndex={0} role="group" aria-label="Brands, swipe to browse">
        {brands.map((brand, i) => (
          <figure key={brand.name} className="brand-card" data-index={i} data-active={active === i || undefined}>
            <div className="phone"><div className="phone-screen"><Screen brand={brand} active={active === i} onWatch={onWatch} /></div></div>
            <figcaption>
              <strong>{brand.name}</strong>
              <span className="soft">{brand.followers ? <><span className="tc">{compact(brand.followers)}</span> on {brand.platform}</> : brand.short}</span>
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}

export default function BrandsSection({ onWatch }) {
  const wide = useMediaQuery('(min-width: 960px)');
  const section = useRef(null);

  // Decode the profiles before anyone gets here, so the first swipes are smooth.
  useEffect(() => {
    const observer = new IntersectionObserver((list) => { const entry = list[list.length - 1];
      if (!entry.isIntersecting) return;
      brands.forEach((brand) => (brand.shots || [brand.cover]).forEach(loadImage));
      observer.disconnect();
    }, { rootMargin: '1200px' });
    observer.observe(section.current);
    return () => observer.disconnect();
  }, []);

  const Brands = wide ? BrandList : BrandRail;
  return (
    <section ref={section} id="social-media" className="section" data-tone="paper" aria-labelledby="brands-heading">
      <div className="shell">
        <Brands onWatch={onWatch}>
          <div className="section-head">
            <CutHeading id="brands-heading" lines={[`${compact(followersTotal).replace('M', ' million')} followers.`, 'Not counting HP.']} />
            <p className="lead soft">Brands I’ve worked with, and how many people follow each one. Counts are from their profiles in February 2026.</p>
          </div>
        </Brands>
      </div>
    </section>
  );
}
