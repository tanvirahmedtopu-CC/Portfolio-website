import React, { forwardRef, useImperativeHandle, useRef } from 'react';
import { motion, useMotionValue } from 'framer-motion';
import { lanes, films, clock, spoken } from '../../data/films';
import { loadImage } from '../../lib/monitor';
import Clip from './Clip';

const byId = Object.fromEntries(films.map((film) => [film.id, film]));
const clamp = (value) => Math.min(1, Math.max(0, value));

// Wide screens: three tracks, one per category. The pointer is the playhead.
export default forwardRef(function Lanes({ film, onScrub, onLeave, onPick, onOpen }, ref) {
  const clips = useRef({});
  const flag = useRef(null);
  const x = useMotionValue(0);

  useImperativeHandle(ref, () => ({
    place(next, second) {
      const el = clips.current[next.id];
      if (!el) return;
      x.set(el.offsetLeft + clamp(second / next.seconds) * el.offsetWidth);
      if (flag.current) flag.current.textContent = clock(second);
    },
  }), [x]);

  const move = (event) => {
    // Scrolling slides clips under a resting mouse; only a real movement scrubs.
    if (event.pointerType === 'mouse' && !event.movementX && !event.movementY) return;
    const target = event.pointerType === 'mouse' ? event.target : document.elementFromPoint(event.clientX, event.clientY);
    const el = target?.closest?.('[data-film]');
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const next = byId[el.dataset.film];
    onScrub(next, clamp((event.clientX - rect.left) / rect.width) * next.seconds);
  };

  const steer = (event) => {
    const lane = lanes.findIndex((item) => item.films.some((entry) => entry.id === event.target.dataset?.film));
    if (lane < 0) return;
    const index = lanes[lane].films.findIndex((entry) => entry.id === event.target.dataset.film);
    const at = {
      ArrowRight: [lane, index + 1],
      ArrowLeft: [lane, index - 1],
      ArrowDown: [lane + 1, index],
      ArrowUp: [lane - 1, index],
    }[event.key];
    if (!at) return;
    event.preventDefault();
    const list = lanes[at[0]]?.films;
    const next = list?.[Math.min(at[1], list.length - 1)];
    if (next) clips.current[next.id].focus();
  };

  return (
    <div className="lanes" onPointerMove={move} onPointerLeave={onLeave} onKeyDown={steer}>
      {lanes.map((lane) => (
        <div className="lane" key={lane.id} role="group" aria-label={`${lane.label}, ${lane.films.length} films`} data-active={film.kind === lane.id || undefined}
          onPointerEnter={() => lane.films.forEach((entry) => loadImage(entry.sheet))}>
          <div className="lane-name">
            <strong>{lane.label}</strong>
            <span className="label soft tc">{lane.films.length} films, {clock(lane.seconds)}</span>
          </div>
          <div className="lane-clips">
            {lane.films.map((entry) => (
              <Clip key={entry.id} film={entry} src={entry.strip} active={film.id === entry.id} style={{ flexGrow: entry.seconds }}
                aria-label={`Watch ${entry.title}. ${entry.category}, ${spoken(entry.seconds)}`}
                innerRef={(el) => { clips.current[entry.id] = el; }}
                onClick={(event) => onOpen(entry, event)}
                onFocus={(event) => { if (event.target.matches(':focus-visible')) onPick(entry); }} />
            ))}
          </div>
        </div>
      ))}
      <div className="lanes-head" aria-hidden="true">
        <motion.div className="playhead" style={{ x }}><span ref={flag} className="playhead-flag label tc">0:00</span></motion.div>
      </div>
    </div>
  );
});
