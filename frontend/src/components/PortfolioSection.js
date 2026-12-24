import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight, ArrowUpRight, Pause } from 'lucide-react';
import { lanes, tour, ordered, totalSeconds, clock, spoken, archives } from '../data/films';
import MonitorEngine, { loadImage } from '../lib/monitor';
import useMediaQuery from '../hooks/useMediaQuery';
import CutHeading from './ui/CutHeading';
import { Play } from './ui/Icons';
import Lanes from './work/Lanes';
import Strip from './work/Strip';
import '../styles/work.css';

const after = (list, film) => list[(list.findIndex((entry) => entry.id === film.id) + 1) % list.length];

export default function PortfolioSection({ onWatch, playing, pick }) {
  const wide = useMediaQuery('(min-width: 860px)');
  const reduced = useReducedMotion();
  const [film, setFilm] = useState(tour[0]);
  const [touring, setTouring] = useState(() => !navigator.connection?.saveData);
  const [landscape, setLandscape] = useState(false);

  const stage = useRef(null);
  const canvas = useRef(null);
  const video = useRef(null);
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
    loadImage(after(tour, next).poster);
  }, [place]);

  const advance = useCallback(() => {
    const { film: now, wide: isWide } = live.current;
    cue(after(isWide ? tour : lanes.find((lane) => lane.id === now.kind).films, now));
  }, [cue]);

  useEffect(() => {
    engine.current = new MonitorEngine({
      canvas: canvas.current,
      video: video.current,
      onShape: setLandscape,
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
    const near = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { engine.current.poster(live.current.film); place(live.current.film, live.current.film.start, true); near.disconnect(); }
    }, { rootMargin: '600px' });
    const view = new IntersectionObserver(([entry]) => { seen.current = entry.isIntersecting; sync(); }, { threshold: 0.4 });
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

  const watch = (entry, event) => {
    const mark = event.currentTarget.querySelector('.play') || event.currentTarget;
    const rect = mark.getBoundingClientRect();
    const pointer = mark === event.currentTarget && event.clientX;
    onWatch(entry, {
      x: pointer ? event.clientX : rect.left + rect.width / 2,
      y: pointer ? event.clientY : rect.top + rect.height / 2,
      from: event.currentTarget,
    });
  };

  const jump = (by) => {
    const index = ordered.findIndex((entry) => entry.id === film.id);
    cue(ordered[(index + by + ordered.length) % ordered.length]);
  };

  const Timeline = wide ? Lanes : Strip;

  return (
    <section id="portfolio" className="section work" data-tone="ink" aria-labelledby="work-heading">
      <div className="shell work-bench">
        <div className="work-head">
          <CutHeading id="work-heading" lines={[`${clock(totalSeconds)} of work.`, 'Scrub through it.']} />
          <p className="lead soft">
            {wide
              ? 'Every film is a clip, every category a track. Move across one to scrub it. Click to watch it with sound.'
              : 'Pick a track and swipe the strip to scrub. Tap a clip to watch it with sound.'}
          </p>
        </div>

        {!wide && (
          <div className="tracks" role="group" aria-label="Category">
            {lanes.map((lane) => (
              <button key={lane.id} type="button" className="track" aria-pressed={film.kind === lane.id} onClick={() => cue(lane.films[0])}>{lane.label}</button>
            ))}
          </div>
        )}

        <div ref={stage} className="monitor" data-wide={landscape || undefined}>
          <div className="monitor-screen">
            <canvas ref={canvas} aria-hidden="true" />
            <video ref={video} muted playsInline preload="none" aria-hidden="true" tabIndex={-1} />
          </div>
        </div>

        <div className="work-now">
          <div className="work-title" aria-live="off">
            <h3 className="title">{film.title}</h3>
            <p className="soft">{film.category}, {spoken(film.seconds)}</p>
          </div>
          <div className="work-controls">
            <button type="button" className="btn btn-main" onClick={(event) => watch(film, event)}><Play /> <span>Watch<small> with sound</small></span></button>
            <button type="button" className="btn btn-quiet btn-round" onClick={() => jump(-1)} aria-label="Previous film"><ArrowLeft size={20} /></button>
            <button type="button" className="btn btn-quiet btn-round" onClick={() => jump(1)} aria-label="Next film"><ArrowRight size={20} /></button>
            {!reduced && (
              <button type="button" className="btn btn-quiet btn-round" onClick={toggle} aria-label={touring ? 'Pause previews' : 'Play previews'}>
                {touring ? <Pause size={18} fill="currentColor" strokeWidth={0} /> : <Play size={16} />}
              </button>
            )}
          </div>
        </div>

        <div className="work-timeline">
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
