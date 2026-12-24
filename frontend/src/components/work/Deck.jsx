import React, { useCallback, useEffect, useImperativeHandle, useLayoutEffect, useRef } from 'react';
import { animate, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';
import { ordered } from '../../data/films';

const COUNT = ordered.length;
const TALL = 9 / 16;
const mix = (a, b, t) => a + (b - a) * t;
const clamp = (value, low = 0, high = 1) => Math.min(high, Math.max(low, value));
const mod = (i) => ((i % COUNT) + COUNT) % COUNT;
const around = (steps) => steps - COUNT * Math.round(steps / COUNT); // the short way round the ring

// Every film is a card. The one that is up stands in the middle at full size, the rest stand turned
// towards it on both sides, in track order. A landscape film opens from a tall card into its own shape.
// `at` is the place in the ring, and everything below is worked out from that one number.
export default function Deck({ ref, film, wide, room, onPick, onOpen, children }) {
  const stage = useRef(null);
  const ring = useRef(null);
  const cards = useRef([]);
  const size = useRef(null);
  const drag = useRef(null);
  const reduced = useReducedMotion();
  const at = useMotionValue(ordered.indexOf(film));

  // The cards fan out as the section scrolls into view.
  const { scrollYProgress } = useScroll({ target: stage, offset: ['start 92%', 'start 34%'] });
  const open = useTransform(scrollYProgress, (p) => (reduced ? 1 : 1 - (1 - p) ** 3));

  // On a computer the whole row leans a little towards the pointer.
  const lean = { stiffness: 90, damping: 18, mass: 0.6 };
  const leanX = useSpring(0, lean);
  const leanY = useSpring(0, lean);

  useImperativeHandle(ref, () => ({
    cardOf(entry) {
      const card = cards.current[ordered.indexOf(entry)];
      return { screen: card.firstElementChild, canvas: card.querySelector('canvas') };
    },
  }), []);

  const draw = useCallback(() => {
    const s = size.current;
    if (!s) return;
    const p = at.get();
    const fan = open.get();
    const half = (i) => (ordered[mod(i)].ratio > 1 ? s.flat.w : s.tall.w) / 2;
    const floor = Math.floor(p);
    const middle = mix(half(floor), half(floor + 1), p - floor); // half the width of whatever stands in the middle
    const first = middle + s.gap + s.lean / 2;                   // where the first card at the side stands

    cards.current.forEach((card, i) => {
      const d = around(i - p);
      const away = Math.abs(d);
      const near = Math.min(1, away);
      const far = Math.max(0, away - 1);
      const shown = clamp(s.each + 0.8 - away);
      if (!shown) { card.style.visibility = 'hidden'; return; }
      const shrink = 0.9 ** far;
      const x = Math.sign(d) * fan * (away < 1 ? first * away : first + (s.step * (1 - shrink)) / 0.1);
      const turn = -Math.sign(d) * fan * (s.turn * near + 5 * far);
      let scale = mix(1, s.side.h / s.tall.h, near) * shrink;
      if (ordered[i].ratio > 1) {
        // Landscape films change shape on the way in, so their box is resized instead of scaled.
        const w = mix(s.flat.w, s.side.w, near);
        const h = mix(s.flat.h, s.side.h, near);
        card.style.width = `${w}px`;
        card.style.height = `${h}px`;
        card.style.marginLeft = `${-w / 2}px`;
        if (!s.floor) card.style.marginTop = `${-h / 2}px`;
        scale = shrink;
      }
      card.style.visibility = 'visible';
      card.style.opacity = shown;
      card.style.zIndex = 50 - Math.round(away * 4);
      card.style.transform = `translate3d(${x.toFixed(2)}px,0,0) rotateY(${turn.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
      card.lastElementChild.style.opacity = near * 0.42 + Math.min(0.4, far * 0.14); // the shade
    });
  }, [at, open]);

  // Sizes come from the space there is. On a computer the side cards stand under the headline, on the same floor
  // as the one in the middle. On a phone they are centred on it and only their inner halves fit on the screen.
  useLayoutEffect(() => {
    const el = stage.current;
    const measure = () => {
      const { clientWidth: width, clientHeight: height } = el;
      if (!width || !height) return;
      const headline = wide && room.current ? room.current.offsetHeight + 22 : 0;
      const tall = { w: height * TALL, h: height };
      const under = wide ? height - headline : height * 0.86;
      const side = { w: under * TALL, h: under };
      const flatW = wide ? Math.min((under * 16) / 9, width * 0.6) : Math.min((height * 16) / 9, width - 40);
      const flat = { w: flatW, h: (flatW * 9) / 16 };
      const turn = wide ? 30 : 34;
      const lean = side.w * Math.cos((turn * Math.PI) / 180); // how wide a turned card looks
      const gap = wide ? 26 : 12;
      const step = lean + gap * 0.5;
      const each = wide ? clamp(Math.ceil((width / 2 - tall.w / 2 - gap) / step), 1, 5) : 1.6;
      size.current = { tall, side, flat, turn, lean, gap, step, each, floor: wide };
      cards.current.forEach((card, i) => {
        if (ordered[i].ratio > 1) { if (wide) card.style.marginTop = ''; return; }
        card.style.width = `${tall.w}px`;
        card.style.height = `${tall.h}px`;
        card.style.marginLeft = `${-tall.w / 2}px`;
        card.style.marginTop = wide ? '' : `${-tall.h / 2}px`;
      });
      draw();
    };
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    if (wide && room.current) observer.observe(room.current);
    measure();
    return () => observer.disconnect();
  }, [wide, room, draw]);

  useEffect(() => {
    const stops = [at.on('change', draw), open.on('change', draw)];
    const tilt = () => { ring.current.style.transform = `rotateX(${leanY.get().toFixed(2)}deg) rotateY(${leanX.get().toFixed(2)}deg)`; };
    stops.push(leanX.on('change', tilt), leanY.on('change', tilt));
    return () => stops.forEach((stop) => stop());
  }, [at, open, leanX, leanY, draw]);

  // A new film walks to the middle. One place over is a spring, further away is one smooth run.
  useEffect(() => {
    const from = at.get();
    const by = around(ordered.indexOf(film) - from);
    if (Math.abs(by) < 0.001) return undefined;
    if (reduced) { at.set(from + by); return undefined; }
    const move = animate(at, from + by, Math.abs(by) > 1.5
      ? { duration: 0.75, ease: [0.5, 0, 0.1, 1] }
      : { type: 'spring', stiffness: 150, damping: 23, mass: 1 });
    return () => move.stop();
  }, [film, at, reduced]);

  // Drag or swipe the row. A press without a move picks the card, or opens the one that is up.
  const swiped = useRef(false);
  const down = (event) => {
    if (event.button) return;
    swiped.current = false;
    drag.current = { x: event.clientX, from: at.get(), last: event.clientX, time: event.timeStamp, speed: 0, on: false };
  };
  const move = (event) => {
    if (wide && !reduced && event.pointerType === 'mouse') {
      const box = stage.current.getBoundingClientRect();
      leanX.set(((event.clientX - box.left) / box.width - 0.5) * -7);
      leanY.set(((event.clientY - box.top) / box.height - 0.5) * 4);
    }
    const held = drag.current;
    if (!held) return;
    const by = event.clientX - held.x;
    if (!held.on && Math.abs(by) < 7) return;
    if (!held.on) { held.on = true; held.from = at.get(); swiped.current = true; at.stop(); event.currentTarget.setPointerCapture(event.pointerId); }
    const time = Math.max(1, event.timeStamp - held.time);
    held.speed = mix(held.speed, (event.clientX - held.last) / time, 0.5);
    held.last = event.clientX;
    held.time = event.timeStamp;
    at.set(held.from - by / (size.current.tall.w * 0.82));
  };
  const up = () => {
    const held = drag.current;
    drag.current = null;
    if (!held?.on) return;
    const glide = clamp(held.speed * -0.9, -1, 1);
    const next = ordered[mod(Math.round(at.get() + glide))];
    if (next !== film) onPick(next); else settle();
  };
  const settle = () => animate(at, at.get() + around(ordered.indexOf(film) - at.get()), { type: 'spring', stiffness: 220, damping: 26 });
  const lost = () => {
    if (drag.current?.on) settle();
    drag.current = null;
  };
  const press = (event) => {
    const card = event.target.closest('.card');
    if (swiped.current || !card) return;
    const entry = ordered[cards.current.indexOf(card)];
    if (entry === film) onOpen(event); else onPick(entry);
  };

  return (
    <div ref={stage} className="deck" onPointerLeave={() => { leanX.set(0); leanY.set(0); }}>
      {/* The timeline and the buttons below do all of this for keyboards and screen readers. */}
      <div className="deck-view" aria-hidden="true" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={lost} onClick={press}>
        <div ref={ring} className="deck-ring">
          {ordered.map((entry, i) => (
            <div key={entry.id} ref={(el) => { cards.current[i] = el; }} className="card" data-up={entry === film || undefined}>
              <div className="card-screen">
                <img src={entry.poster} alt="" loading="lazy" decoding="async" draggable={false} />
                <canvas />
              </div>
              <span className="card-shade" />
            </div>
          ))}
        </div>
      </div>
      {children}
    </div>
  );
}
