import React, { useCallback, useEffect, useRef, useState } from 'react';
import { animate, useMotionValue, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight, ArrowUpRight, Pause } from 'lucide-react';
import { lanes, ordered, totalSeconds, clock, archives } from '../data/films';
import MonitorEngine from '../lib/monitor';
import * as lens from '../lib/glass';
import useMediaQuery from '../hooks/useMediaQuery';
import CutHeading from './ui/CutHeading';
import Choices from './ui/Choices';
import { Play } from './ui/Icons';
import Deck from './work/Deck';
import Lanes from './work/Lanes';
import Strip from './work/Strip';
import '../styles/work.css';

const step = (film, by) => ordered[(ordered.indexOf(film) + by + ordered.length) % ordered.length];

export default function PortfolioSection({ onWatch, playing, pick }) {
  const wide = useMediaQuery('(min-width: 860px)');
  const reduced = useReducedMotion();
  const [film, setFilm] = useState(ordered[0]);
  const [touring, setTouring] = useState(() => !navigator.connection?.saveData);

  const head = useRef(null);
  const stage = useRef(null);
  const deck = useRef(null);
  const play = useRef(null); // the Watch button
  const engine = useRef(null);
  const timeline = useRef(null);
  const timers = useRef({});
  // What the timers and video callbacks need to read, always current.
  const live = useRef({});
  live.current = { film, touring: touring && !reduced, wide, blocked: !!playing };

  const place = useCallback((next, second, cut) => timeline.current?.place(next, second, cut), []);

  const cue = useCallback((next) => {
    clearTimeout(timers.current.rest);
    clearTimeout(timers.current.resume);
    setFilm(next);
    place(next, next.start, true);
    if (live.current.touring) engine.current.preview(next); else engine.current.poster(next);
  }, [place]);

  const advance = useCallback(() => cue(step(live.current.film, 1)), [cue]);

  useEffect(() => {
    engine.current = new MonitorEngine({
      cardOf: (entry) => deck.current.cardOf(entry),
      onTime: (now, second) => place(now, second),
      // A film scrubbed with the mouse stays on its last frame. Everything else moves on to the next one.
      onEnd: (source) => { if (source === 'preview' || !live.current.wide) advance(); },
    });
    const idle = timers.current;
    return () => { engine.current.destroy(); Object.values(idle).forEach(clearTimeout); };
  }, [advance, place]);

  // Play only while the monitor is on screen, the tab is visible and no film is open.
  const seen = useRef(false);
  const sync = useCallback(() => {
    const { blocked, touring: on, film: now } = live.current;
    if (!seen.current || document.hidden || blocked) { engine.current.stop(); return; }
    if (on && !engine.current.resume()) cue(now);
  }, [cue]);

  useEffect(() => {
    const near = new IntersectionObserver((list) => { const entry = list[list.length - 1];
      if (entry.isIntersecting) { engine.current.poster(live.current.film); place(live.current.film, live.current.film.start, true); near.disconnect(); }
    }, { rootMargin: '600px' });
    const view = new IntersectionObserver((list) => { const entry = list[list.length - 1]; seen.current = entry.isIntersecting; sync(); }, { threshold: 0.4 });
    near.observe(stage.current);
    view.observe(stage.current);
    document.addEventListener('visibilitychange', sync);
    return () => { near.disconnect(); view.disconnect(); document.removeEventListener('visibilitychange', sync); };
  }, [place, sync]);

  useEffect(() => { sync(); }, [playing, sync]);

  // Clip widths change with the window, so the playhead has to be put back on its second.
  useEffect(() => {
    const again = () => place(live.current.film, engine.current.second ?? live.current.film.start, true);
    again();
    window.addEventListener('resize', again);
    return () => window.removeEventListener('resize', again);
  }, [wide, place]);

  // Services link here with a category.
  useEffect(() => { if (pick) cue(lanes.find((lane) => lane.id === pick.kind).films[0]); }, [pick, cue]);

  const settle = useCallback((next, second) => {
    if (live.current.blocked || reduced) return;
    engine.current.play(next, Math.min(second, next.seconds - 0.5));
  }, [reduced]);

  const scrub = (next, second) => {
    clearTimeout(timers.current.rest);
    clearTimeout(timers.current.resume);
    if (next.id !== film.id) setFilm(next);
    engine.current.still(next, second);
    place(next, second);
    if (wide) timers.current.rest = setTimeout(settle, 320, next, second);
  };

  const leave = () => {
    clearTimeout(timers.current.resume);
    timers.current.resume = setTimeout(() => { if (live.current.touring && seen.current && !live.current.blocked) advance(); }, 7000);
  };

  const toggle = () => {
    const next = !touring;
    setTouring(next);
    live.current.touring = next && !reduced;
    if (next) { if (!engine.current.resume()) cue(film); } else engine.current.stop();
  };

  // The film opens out of the play triangle, or out of the spot on the picture that was pressed.
  const watch = (entry, event) => {
    const mark = event.currentTarget.querySelector('.play');
    const rect = (mark || event.currentTarget).getBoundingClientRect();
    const pointer = !mark && event.clientX;
    onWatch(entry, {
      x: pointer ? event.clientX : rect.left + rect.width / 2,
      y: pointer ? event.clientY : rect.top + rect.height / 2,
      from: event.currentTarget.matches('button') ? event.currentTarget : play.current,
    });
  };

  // The bubble over the categories follows the film.
  const track = useMotionValue(0);
  useEffect(() => {
    const move = animate(track, lanes.findIndex((lane) => lane.id === film.kind), reduced ? { duration: 0 } : { type: 'spring', stiffness: 240, damping: 27 });
    return () => move.stop();
  }, [film.kind, track, reduced]);

  const Timeline = wide ? Lanes : Strip;

  return (
    <section id="portfolio" className="section work" data-tone="ink" aria-labelledby="work-heading">
      <div className="work-bench">
        <div ref={head} className="shell work-head">
          <CutHeading id="work-heading" lines={[`${clock(totalSeconds)} of\u00a0work.`, 'Scrub through\u00a0it.']} />
          {!wide && <p className="lead soft">Pick a track, swipe the cards or drag the strip to scrub. Tap a card to watch it with sound.</p>}
        </div>

        {!wide && (
          <div className="shell">
            <div className="tracks" role="group" aria-label="Category">
              <Choices at={track} items={lanes}>
                {lanes.map((lane) => (
                  <button key={lane.id} type="button" aria-pressed={film.kind === lane.id} onClick={() => cue(lane.films[0])}>{lane.label}</button>
                ))}
              </Choices>
            </div>
          </div>
        )}

        <div ref={stage}>
          <Deck ref={deck} film={film} wide={wide} room={head} onPick={cue} onOpen={(event) => watch(film, event)}>
            <div ref={lens.bar} className="now glass" role="group" aria-label="Now showing">
              {!reduced && (
                <button type="button" className="now-key" onClick={toggle} aria-label={touring ? 'Pause previews' : 'Play previews'}>
                  {touring ? <Pause size={19} fill="currentColor" strokeWidth={0} /> : <Play size={16} />}
                </button>
              )}
              <div key={film.id} className="now-text">
                <h3>{film.title}</h3>
                <p>{film.category}</p>
              </div>
              <button type="button" className="now-key now-step" onClick={() => cue(step(film, -1))} aria-label="Previous film"><ArrowLeft size={20} /></button>
              <button type="button" className="now-key now-step" onClick={() => cue(step(film, 1))} aria-label="Next film"><ArrowRight size={20} /></button>
              <button ref={play} type="button" className="btn btn-main" onClick={(event) => watch(film, event)} aria-label={`Watch ${film.title} with sound`}><Play key={film.id} /> Watch</button>
            </div>
          </Deck>
        </div>

        <div className="shell work-timeline">
          {wide && <p className="work-hint label soft">Move across a clip to scrub it. Click to watch with sound.</p>}
          <Timeline ref={timeline} film={film} onScrub={scrub} onLeave={leave} onRest={settle} onPick={cue} onOpen={watch} />
        </div>
      </div>

      <div className="shell work-more">
        <span className="soft">There is more in the archives</span>
        {archives.map((archive) => (
          <a key={archive.label} className="link" href={archive.href} target="_blank" rel="noreferrer">{archive.label} <ArrowUpRight size={16} aria-hidden="true" /></a>
        ))}
      </div>
    </section>
  );
}
