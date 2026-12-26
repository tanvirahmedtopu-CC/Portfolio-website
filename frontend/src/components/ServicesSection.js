import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { services } from '../data/site';
import { ordered } from '../data/films';
import scrollToSection from '../lib/scrollToSection';
import useMediaQuery from '../hooks/useMediaQuery';
import { loadImage } from '../lib/monitor';
import * as lens from '../lib/glass';
import CutHeading from './ui/CutHeading';
import { Swap } from './ui/Icons';

// Two rows of the same films, half a ring apart, so no film hangs above itself.
const half = Math.ceil(ordered.length / 2);
const rows = [ordered, [...ordered.slice(half), ...ordered.slice(0, half)]];

// Glass cards over a wall of the films themselves. Scrolling slides the wall, and the service
// you are on brings its own films back to full color.
export default function ServicesSection({ onPick }) {
  const wide = useMediaQuery('(min-width: 1100px)');
  const reduced = useReducedMotion();
  const [on, setOn] = useState(0);
  const stage = useRef(null);
  const cards = useRef([]);

  const { scrollYProgress } = useScroll({ target: stage, offset: ['start end', 'end start'] });
  const travel = reduced ? 0 : 1;
  const left = useTransform(scrollYProgress, [0, 1], [0, -420 * travel]);
  const right = useTransform(scrollYProgress, [0, 1], [-520 * travel, -60 * travel]);

  // Have the posters ready before the wall comes on screen.
  useEffect(() => {
    const observer = new IntersectionObserver((list) => { const entry = list[list.length - 1];
      if (!entry.isIntersecting) return;
      ordered.forEach((film) => loadImage(film.poster));
      observer.disconnect();
    }, { rootMargin: '1500px' });
    observer.observe(stage.current);
    return () => observer.disconnect();
  }, []);

  // On a phone the card nearest the middle is the one you are on.
  useEffect(() => {
    if (wide) { setOn(0); return undefined; }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => { if (entry.isIntersecting) setOn(cards.current.indexOf(entry.target)); });
    }, { rootMargin: '-46% 0px -46% 0px' });
    cards.current.forEach((card) => observer.observe(card));
    return () => observer.disconnect();
  }, [wide]);

  const go = (event, service) => {
    event.preventDefault();
    if (service.kind) onPick(service.kind);
    scrollToSection(service.href || '#portfolio');
  };
  const lit = (film) => !services[on].kind || services[on].kind === film.kind;

  return (
    <section id="services" className="section services" data-tone="ink" aria-labelledby="services-heading">
      <div className="shell">
        <CutHeading id="services-heading" lines={['What you can hire me for.']} />
      </div>
      <div ref={stage} className="services-stage">
        <div className="wall-track" aria-hidden="true">
          <div className="wall">
            <div className="wall-in">
              {rows.map((films, row) => (
                <motion.div key={row} className="wall-row" style={{ x: row ? right : left }}>
                  {films.map((film) => <span key={film.id} className="wall-film" data-lit={lit(film) || undefined}><img src={film.poster} alt="" loading="lazy" /></span>)}
                </motion.div>
              ))}
            </div>
          </div>
        </div>
        <ul className="shell service-list">
          {services.map((service, i) => (
            <li key={service.name} ref={(el) => { cards.current[i] = el; }}>
              <article ref={lens.panel} className="service glass" data-on={on === i || undefined}
                onPointerEnter={(event) => { if (event.pointerType === 'mouse') setOn(i); }} onFocus={() => { if (wide) setOn(i); }}>
                <h3 className="title">{service.name}</h3>
                <p>{service.text}</p>
                <a className="link" href={service.href || '#portfolio'} onClick={(event) => go(event, service)}
                  aria-label={service.kind ? `See examples of ${service.name}` : undefined}>{service.link || 'See examples'} <Swap /></a>
              </article>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
