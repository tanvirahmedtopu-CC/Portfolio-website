import React, { forwardRef, useImperativeHandle, useLayoutEffect, useRef } from 'react';
import { lanes, clock, spoken } from '../../data/films';
import { loadImage } from '../../lib/monitor';
import Clip from './Clip';

const PX = 7; // pixels per second, matches scripts/prepare-timeline-media.py
const GAP = 3;

const offsetOf = (list, film) => {
  let left = 0;
  for (const entry of list) {
    if (entry.id === film.id) return left;
    left += entry.seconds * PX + GAP;
  }
  return 0;
};

// Phones: the playhead stays in the middle and the film moves under it, as in a phone editor.
export default forwardRef(function Strip({ film, onScrub, onRest, onPick, onOpen }, ref) {
  const scroller = useRef(null);
  const flag = useRef(null);
  const byHand = useRef(false); // the strip leads the film, not the other way round
  const held = useRef(false);   // a finger is on it
  const moved = useRef(false);  // it has been scrubbed since the film last played
  const rest = useRef(0);
  const at = useRef({ film, second: film.start });
  const lane = lanes.find((item) => item.id === film.kind);

  const position = (next, second, behavior) => {
    clearTimeout(rest.current);
    byHand.current = false;
    moved.current = false;
    const list = lanes.find((item) => item.id === next.kind).films;
    scroller.current?.scrollTo({ left: offsetOf(list, next) + second * PX, behavior });
  };

  useImperativeHandle(ref, () => ({
    place(next, second, cut) {
      const jumped = at.current.film.id !== next.id;
      const sameLane = at.current.film.kind === next.kind;
      at.current = { film: next, second };
      if (flag.current) flag.current.textContent = clock(second);
      if (byHand.current && !cut) return;
      if (sameLane) position(next, second, jumped ? 'smooth' : 'auto');
    },
  }));

  useLayoutEffect(() => () => clearTimeout(rest.current), []);

  // A new category swaps the whole strip, so line it up before it paints.
  useLayoutEffect(() => {
    position(at.current.film, at.current.second, 'auto');
    lane.films.forEach((entry) => loadImage(entry.sheet));
  }, [lane]);

  const scroll = () => {
    if (!byHand.current) return;
    const x = scroller.current.scrollLeft;
    let left = 0;
    let hit = lane.films[lane.films.length - 1];
    let second = hit.seconds;
    for (const entry of lane.films) {
      const width = entry.seconds * PX;
      if (x < left + width + GAP) { hit = entry; second = Math.max(0, Math.min(entry.seconds, (x - left) / PX)); break; }
      left += width + GAP;
    }
    at.current = { film: hit, second };
    moved.current = true;
    onScrub(hit, second);
    settle();
  };
  // Once the finger is up and the strip has stopped gliding, the film plays on from there and leads again.
  const settle = () => {
    clearTimeout(rest.current);
    rest.current = setTimeout(() => {
      if (held.current) return;
      byHand.current = false;
      if (moved.current) { moved.current = false; onRest(at.current.film, at.current.second); }
    }, 200);
  };
  const grab = () => { byHand.current = true; };
  const hold = () => { held.current = true; grab(); };
  const release = () => { held.current = false; settle(); };

  return (
    <div className="strip">
      <div ref={scroller} className="strip-scroll" data-lenis-prevent-horizontal
        onScroll={scroll} onTouchStart={hold} onTouchEnd={release} onTouchCancel={release} onPointerDown={grab} onPointerUp={settle} onWheel={grab}
        role="group" aria-label={`${lane.label}, ${lane.films.length} films. Swipe to scrub.`}>
        {lane.films.map((entry) => (
          <Clip key={entry.id} film={entry} src={entry.stripPhone} active={film.id === entry.id} style={{ width: entry.seconds * PX }}
            aria-label={`Watch ${entry.title}. ${entry.category}, ${spoken(entry.seconds)}`}
            onClick={(event) => onOpen(entry, event)}
            onFocus={(event) => { if (event.target.matches(':focus-visible')) onPick(entry); }} />
        ))}
      </div>
      <div className="playhead playhead-fixed" aria-hidden="true"><span ref={flag} className="playhead-flag label tc">0:00</span></div>
    </div>
  );
});
