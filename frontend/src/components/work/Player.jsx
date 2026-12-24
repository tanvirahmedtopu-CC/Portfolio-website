import React, { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { animate, useReducedMotion } from 'framer-motion';
import * as Dialog from '@radix-ui/react-dialog';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import { ordered, spoken } from '../../data/films';
import { triangleWindow } from '../../lib/triangle';

const step = (film, by) => ordered[(ordered.findIndex((entry) => entry.id === film.id) + by + ordered.length) % ordered.length];

// The full film, with sound. It opens through the play triangle that was pressed.
export default function Player({ opened, onChange, onClose }) {
  const [panel, setPanel] = useState(null); // state, because the dialog mounts it a moment later
  const wipe = useRef(null);
  const edge = useRef(null); // the cyan triangle that leads the wipe
  const from = useRef(null); // the button to hand focus back to
  const [failed, setFailed] = useState(false);
  const reduced = useReducedMotion();
  const film = opened?.film;
  const origin = opened?.origin;
  if (origin) from.current = origin.from;

  const run = useCallback((from, to, duration, after) => {
    wipe.current?.stop();
    if (reduced) {
      wipe.current = animate(panel, { opacity: [from, to] }, { duration: 0.15, onComplete: after });
      return;
    }
    wipe.current = animate(from, to, {
      duration,
      ease: [0.5, 0, 0.15, 1],
      onUpdate: (p) => {
        panel.style.clipPath = triangleWindow(origin.x, origin.y, 9, p);
        if (edge.current) edge.current.style.clipPath = triangleWindow(origin.x, origin.y, 9, p + 0.045);
      },
      onComplete: () => { if (to === 1) panel.style.clipPath = 'none'; after?.(); },
    });
  }, [panel, origin, reduced]);

  // Runs once per opening, not when stepping between films.
  useLayoutEffect(() => {
    if (!panel) return undefined;
    window.__lenis?.stop();
    run(0, 1, 0.55);
    return () => { wipe.current?.stop(); window.__lenis?.start(); };
  }, [panel, run]);

  const closing = useRef(false);
  const close = () => {
    if (closing.current) return;
    closing.current = true;
    panel.querySelector('video').pause();
    run(1, 0, 0.4, () => { closing.current = false; onClose(); });
  };
  const show = (next) => { setFailed(false); onChange(next); };

  return (
    <Dialog.Root open={!!opened} onOpenChange={(open) => { if (!open) close(); }}>
      <Dialog.Portal>
        <Dialog.Overlay ref={edge} className="player-edge" />
        <Dialog.Content ref={setPanel} className="player" data-tone="ink" data-lenis-prevent
          onCloseAutoFocus={(event) => { event.preventDefault(); from.current?.focus({ preventScroll: true }); }}>
          {film && (
            <>
              <div className="player-info">
                <Dialog.Title className="title">{film.title}</Dialog.Title>
                <Dialog.Description className="soft">{film.category}, {spoken(film.seconds)}</Dialog.Description>
                {failed && <a className="link" href={film.full} target="_blank" rel="noreferrer">This film did not load here. Open the file</a>}
              </div>
              <div className="player-screen" data-wide={film.ratio > 1 || undefined}>
                <video key={film.id} src={film.full} poster={film.poster} controls autoPlay playsInline onError={() => setFailed(true)} />
              </div>
              <Dialog.Close className="btn btn-quiet btn-round player-close" aria-label="Close film"><X size={20} /></Dialog.Close>
              <div className="player-steps">
                <button type="button" className="btn btn-quiet btn-round" onClick={() => show(step(film, -1))} aria-label="Previous film"><ArrowLeft size={20} /></button>
                <button type="button" className="btn btn-quiet btn-round" onClick={() => show(step(film, 1))} aria-label="Next film"><ArrowRight size={20} /></button>
              </div>
            </>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
