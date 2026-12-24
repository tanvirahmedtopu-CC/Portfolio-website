import React, { useEffect, useRef, useState } from 'react';
import { animate, useMotionValue, useReducedMotion, frame, cancelFrame } from 'framer-motion';
import { Mail } from 'lucide-react';
import { chapters } from '../data/site';
import useMediaQuery from '../hooks/useMediaQuery';
import scrollToSection from '../lib/scrollToSection';
import * as lens from '../lib/glass';
import Choices from './ui/Choices';
import Logo from './ui/Logo';

const links = chapters.filter((chapter) => chapter.label);
const stops = chapters.filter((chapter) => chapter.id !== 'top'); // the links, then contact
const ease = (t) => t * t * (3 - 2 * t);
const clamp = (value) => Math.min(1, Math.max(0, value));

// The menu is one piece of glass: under the top edge on a computer, under the thumb on a phone.
// Its bubble is the page's playhead. Scrolling moves it from chapter to chapter,
// and dragging it scrubs the page. On a phone it folds up to the current chapter while you read on,
// and opens again when you scroll back or tap it.
export default function Navigation({ shown }) {
  const wide = useMediaQuery('(min-width: 900px)');
  const reduced = useReducedMotion();
  const [state, setState] = useState({ id: 'top', tone: 'ink' });
  const [small, setSmall] = useState(false);
  const at = useMotionValue(-1);
  const row = useRef(null);
  const fold = useRef({ run: 0, on: false }); // how far the page has moved one way, and whether the menu is folded
  const drag = useRef(null);
  const page = useRef({ tops: {}, position: () => -1 });

  const open = () => { fold.current = { run: 0, on: false }; setSmall(false); };

  useEffect(() => {
    let last = '';
    let from = window.scrollY;
    open();
    const measure = () => {
      page.current.tops = Object.fromEntries(chapters.map(({ id }) => {
        const el = document.getElementById(id);
        return [id, el ? el.getBoundingClientRect().top + window.scrollY : 0];
      }));
    };
    const position = () => {
      // The bubble rests on a chapter and moves on while the next one passes the reading line.
      const line = window.scrollY + window.innerHeight * 0.42;
      const reach = window.innerHeight * 0.16;
      const p = stops.reduce((sum, { id }) => sum + ease(clamp((line - page.current.tops[id] + reach) / (2 * reach))), -1);
      return reduced ? Math.round(p) : p;
    };
    page.current.position = position;
    // One read per frame, after Lenis has moved the page.
    const sync = () => {
      const { tops } = page.current;
      const y = window.scrollY;
      if (!drag.current?.on && !drag.current?.back) at.set(position());
      const under = y + (wide ? 43 : window.innerHeight - 40);
      const reading = y + window.innerHeight * 0.42;
      const tone = (chapters.filter(({ id }) => tops[id] <= under).pop() || chapters[0]).tone;
      const { id } = chapters.filter((chapter) => tops[chapter.id] <= reading).pop() || chapters[0];
      const key = `${id} ${tone}`;
      if (key !== last) { last = key; setState({ id, tone }); }
      const by = y - from;
      from = y;
      if (wide || !by) return;
      const now = fold.current;
      now.run = by * now.run < 0 ? by : now.run + by;
      const inside = id !== 'top' && id !== 'contact' && !drag.current?.on;
      const on = inside && (now.on ? now.run > -28 : now.run > 56);
      if (on !== now.on) { now.on = on; setSmall(on); }
    };
    const observer = new ResizeObserver(measure);
    observer.observe(document.body);
    measure();
    frame.preRender(sync, true);
    return () => { observer.disconnect(); cancelFrame(sync); };
  }, [at, wide, reduced]);

  const go = (event, id) => {
    event.preventDefault();
    window.history.replaceState(null, '', `#${id}`);
    scrollToSection(`#${id}`);
  };

  // Drag along the menu and the page follows, one chapter per name.
  const scrub = (event) => {
    const held = drag.current;
    if (!held || held.back || (!held.on && Math.abs(event.clientX - held.x) < 9)) return;
    if (!held.on) { held.on = true; event.currentTarget.setPointerCapture(event.pointerId); }
    const p = row.current.positionAt(event.clientX);
    const i = Math.min(Math.floor(p), links.length - 2);
    const { tops } = page.current;
    at.set(p);
    const y = tops[links[i].id] + (tops[links[i + 1].id] - tops[links[i].id]) * (p - i);
    if (window.__lenis) window.__lenis.scrollTo(y, { immediate: true, force: true }); else window.scrollTo(0, y);
  };
  const drop = () => {
    const held = drag.current;
    if (!held?.on) { drag.current = null; return; }
    held.on = false;
    held.back = animate(at, page.current.position(), { duration: 0.35, ease: [0.32, 0.72, 0, 1], onComplete: () => { drag.current = null; } });
  };

  const names = links.map((link) => ({ ...link, label: (!wide && link.short) || link.label }));
  const home = <a className="nav-home" href="#top" onClick={(event) => go(event, 'top')} aria-label="TATMedia, back to the top"><Logo title="" turn={shown ? 'once' : undefined} cue={state.id} /></a>;

  return (
    <header>
      {!wide && home}
      <div className="nav" data-shown={shown || undefined} data-small={small || undefined} onFocus={(event) => { if (small && event.target.matches(':focus-visible')) open(); }}>
        <div ref={lens.bar} className="nav-bar glass" data-tone={state.tone} onClick={small ? open : undefined}>
          {wide && home}
          <nav aria-label="Main" onPointerDown={(event) => { if (!small && !drag.current?.back) drag.current = { x: event.clientX }; }} onPointerMove={scrub} onPointerUp={drop} onPointerCancel={drop}
            onClickCapture={(event) => { if (drag.current?.back) { event.preventDefault(); event.stopPropagation(); } }}>
            <Choices ref={row} at={at} items={names} head>
              {names.map((link) => (
                <a key={link.id} href={`#${link.id}`} draggable={false} onClick={(event) => go(event, link.id)} aria-current={state.id === link.id ? 'true' : undefined}>
                  {link.label}
                </a>
              ))}
            </Choices>
          </nav>
          {wide && <a className="btn btn-flat nav-start" href="#contact" onClick={(event) => go(event, 'contact')}>Start a project</a>}
        </div>
        {!wide && <a ref={lens.pill} className="btn glass nav-start" data-tone={state.tone} href="#contact" onClick={(event) => go(event, 'contact')} aria-label="Start a project"><Mail size={21} strokeWidth={1.9} /></a>}
      </div>
    </header>
  );
}
