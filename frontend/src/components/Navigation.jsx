import React, { useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, frame, cancelFrame } from 'framer-motion';
import * as Dialog from '@radix-ui/react-dialog';
import { Menu, X } from 'lucide-react';
import { chapters, contact } from '../data/site';
import Logo from './ui/Logo';
import { Swap } from './ui/Icons';
import scrollToSection from '../lib/scrollToSection';

const links = chapters.filter((chapter) => chapter.label);

export default function Navigation() {
  const [state, setState] = useState({ id: 'top', tone: 'ink', solid: false });
  const [cuts, setCuts] = useState([]);
  const [open, setOpen] = useState(false);
  const bar = useRef(null);
  const fill = useMotionValue(0);
  const head = useMotionValue(0);

  useEffect(() => {
    let marks = [];
    let range = 1;
    let width = 1;
    let last = '';
    const measure = () => {
      range = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      width = bar.current?.clientWidth || 1;
      marks = chapters.map((chapter) => {
        const el = document.getElementById(chapter.id);
        return { ...chapter, top: el ? el.getBoundingClientRect().top + window.scrollY : 0 };
      });
      setCuts(marks.slice(1).map((mark) => mark.top / range).filter((at) => at < 0.995));
    };
    // One read per frame, after Lenis has moved the page.
    const sync = () => {
      const y = window.scrollY;
      const progress = Math.min(1, Math.max(0, y / range));
      fill.set(progress);
      head.set(6 + progress * (width - 12)); // the marker is 12 px wide and stays on screen
      const under = marks.filter((mark) => mark.top <= y + 34).pop() || chapters[0];
      const reading = marks.filter((mark) => mark.top <= y + window.innerHeight * 0.4).pop() || chapters[0];
      const next = { id: reading.id, tone: under.tone, solid: y > 24 };
      const key = Object.values(next).join();
      if (key !== last) { last = key; setState(next); }
    };
    const observer = new ResizeObserver(measure);
    observer.observe(document.body);
    measure();
    frame.preRender(sync, true);
    return () => { observer.disconnect(); cancelFrame(sync); };
  }, [fill, head]);

  const go = (event, id) => {
    event.preventDefault();
    setOpen(false);
    window.history.replaceState(null, '', `#${id}`);
    // Let the menu close and hand scrolling back first.
    requestAnimationFrame(() => scrollToSection(`#${id}`));
  };

  return (
    <header className="nav" data-tone={state.tone} data-solid={state.solid || undefined}>
      <div className="shell nav-row">
        <a className="nav-home" href="#top" onClick={(event) => go(event, 'top')} aria-label="TATMedia, back to the top"><Logo title="" /></a>
        <nav className="nav-links" aria-label="Main">
          {links.map((link) => (
            <a key={link.id} href={`#${link.id}`} onClick={(event) => go(event, link.id)} aria-current={state.id === link.id ? 'true' : undefined}>{link.label}</a>
          ))}
          <a className="btn btn-quiet" href="#contact" onClick={(event) => go(event, 'contact')}>Start a project</a>
        </nav>
        <Dialog.Root open={open} onOpenChange={setOpen}>
          <Dialog.Trigger className="nav-menu" aria-label="Open menu"><Menu size={24} /></Dialog.Trigger>
          <Dialog.Portal>
            <Dialog.Content className="menu" data-lenis-prevent aria-describedby={undefined} onCloseAutoFocus={(event) => event.preventDefault()}>
              <Dialog.Title className="sr-only">Menu</Dialog.Title>
              <div className="menu-top">
                <Logo title="" />
                <Dialog.Close className="nav-menu" aria-label="Close menu"><X size={24} /></Dialog.Close>
              </div>
              <nav aria-label="Main">
                {links.map((link) => <a key={link.id} className="display" href={`#${link.id}`} onClick={(event) => go(event, link.id)}>{link.label}</a>)}
              </nav>
              <div className="menu-foot">
                <a className="btn btn-main" href="#contact" onClick={(event) => go(event, 'contact')}>Start a project <Swap /></a>
                <a className="link" href={`mailto:${contact.email}`}>{contact.email}</a>
              </div>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
      </div>
      <div ref={bar} className="nav-line" aria-hidden="true">
        <motion.span className="nav-line-fill" style={{ scaleX: fill }} />
        {cuts.map((at) => <span key={at} className="nav-line-cut" style={{ left: `${at * 100}%` }} />)}
        <motion.span className="nav-head" style={{ x: head }} />
      </div>
    </header>
  );
}
