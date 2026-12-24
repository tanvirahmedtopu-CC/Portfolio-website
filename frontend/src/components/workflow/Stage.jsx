import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, useMotionValue, useReducedMotion } from 'framer-motion';
import { hooks, shotList, pages, cut, film } from '../../data/workflow';
import Reel, { kinds } from './Reel';

const MOVE = [0.77, 0, 0.175, 1];
const ENTER = [0.32, 0.72, 0, 1];

// One stage, two layouts, both drawn in their own pixels and scaled to fit.
const WIDE = {
  w: 660, h: 640,
  tile: [88, 156], cols: 6, rowGap: 36, top: 40,
  row: 214, textX: 118, barY: 78, barH: 46, hookW: 158, whyY: 134,
  shot: [150, 267], shotY: 104, nameY: 383, waveY: 446, waveH: 76,
  screen: [214, 380], pagesX: 252, pageH: 58,
  capY: 414, capH: 28, clipY: 450, clipH: 80, mixY: 538, mixH: 62,
};
const PHONE = {
  w: 350, h: 372,
  tile: [44, 78], cols: 6, rowGap: 26, top: 34,
  row: 126, textX: 60, barY: 52, barH: 26, hookW: 92, whyY: 84,
  shot: [80, 142], shotY: 72, nameY: 220, waveY: 268, waveH: 46,
  screen: [121, 215], pagesX: 143, pageH: 36,
  capY: 236, capH: 14, clipY: 256, clipH: 56, mixY: 318, mixH: 38,
};

const WINNERS = [2, 10, 13]; // one per row; the middle one is the hook that gets used
const VIEWS = [0.34, 0.42, 1, 0.3, 0.46, 0.38, 0.4, 0.26, 0.44, 0.35, 1, 0.31, 0.37, 1, 0.29, 0.43, 0.33, 0.4];
const COUNT = VIEWS.length;

const Actor = ({ step, poses, className = '', children, ...rest }) => (
  <motion.div className={`actor ${className}`} initial={poses[0]} animate={poses[step + 1]} {...rest}>{children}</motion.div>
);
const fade = (opacity, delay = 0, duration = 0.3) => ({ opacity, transition: { duration, delay, ease: ENTER } });

function Research({ step, g }) {
  const [tw, th] = g.tile;
  const gapX = (g.w - g.cols * tw) / (g.cols - 1);
  return (
    <>
      <Actor step={step} className="label soft" poses={[fade(0), fade(1, 0.1), fade(0), fade(0), fade(0)]}>
        Views, next to each account’s own average
      </Actor>
      <Actor step={step} className="scan" style={{ height: g.h, top: 0 }}
        poses={[{ x: 0, opacity: 0 }, { x: [0, g.w], opacity: [0, 1, 1, 0], transition: { duration: 1.5, delay: 0.35, ease: 'linear', times: [0, 0.05, 0.95, 1] } }, fade(0), fade(0), fade(0)]} />
      {VIEWS.map((views, i) => {
        const col = i % g.cols;
        const row = Math.floor(i / g.cols);
        const x = col * (tw + gapX);
        const y = g.top + row * (th + g.rowGap);
        const rank = WINNERS.indexOf(i);
        const won = rank >= 0;
        const kind = won ? ['text', 'talk', 'product'][rank] : kinds[(i * 5 + row) % kinds.length];
        const measured = 0.35 + 1.5 * ((x + tw / 2) / g.w);
        const away = { opacity: 0, transition: { duration: 0.2 } };
        return (
          <Actor key={i} step={step} className="tile" style={{ width: tw, height: th }} data-won={won || undefined}
            poses={[
              { x, y: y + 14, opacity: 0, scale: 1 },
              {
                x, y, scale: won ? [1, 1, 1.07] : 1, opacity: [0, 1, 1, won ? 1 : 0.34],
                transition: {
                  x: { duration: 0.6, ease: MOVE }, y: { duration: 0.5, delay: i * 0.012, ease: ENTER },
                  scale: { duration: 2.4, times: [0, 0.84, 1], ease: ENTER },
                  opacity: { duration: 2.4, times: [0, 0.14, 0.84, 1] },
                },
              },
              won ? { x: 0, y: rank * g.row, scale: 1, opacity: 1, transition: { duration: 0.75, delay: rank * 0.05, ease: MOVE } } : away,
              away, away,
            ]}>
            <Reel kind={kind} />
            <motion.span className="tile-ring" initial={{ opacity: 0 }} animate={{ opacity: won && step >= 0 && step < 2 ? 1 : 0 }} transition={{ duration: 0.2, delay: step === 0 ? 2.05 : 0 }} />
            <motion.span className="tile-bar" initial={{ opacity: 0 }} animate={{ opacity: step === 0 ? 1 : 0 }} transition={{ duration: 0.2 }}>
              <motion.span className="tile-views" initial={{ scaleX: 0 }} animate={{ scaleX: step === 0 ? views : 0 }}
                transition={{ duration: 0.45, delay: step === 0 ? measured : 0, ease: ENTER }} />
            </motion.span>
          </Actor>
        );
      })}
    </>
  );
}

function Hooks({ step, g }) {
  const restW = g.w - g.textX - g.hookW;
  return hooks.map((hook, r) => {
    const y = r * g.row;
    const late = r * 0.1;
    const gone = fade(0, 0, 0.2);
    return (
      <React.Fragment key={hook.line}>
        <Actor step={step} className="hook lead" data-chosen={(hook.chosen && step >= 1) || undefined}
          style={{ width: hook.chosen && step >= 2 ? g.w : g.w - g.textX }}
          poses={[
            { x: g.textX, y: y + 10, opacity: 0 },
            { x: g.textX, y: y + 10, opacity: 0, transition: { duration: 0.2 } },
            { x: g.textX, y, opacity: 1, transition: { opacity: { duration: 0.35, delay: 1.35 + late }, y: { duration: 0.35, delay: 1.35 + late, ease: ENTER } } },
            hook.chosen ? { x: 0, y: 0, opacity: 1, transition: { duration: 0.7, ease: MOVE } } : gone,
            gone,
          ]}>
          {hook.line}
        </Actor>
        <Actor step={step} className="bar bar-hook" data-chosen={hook.chosen || undefined} style={{ width: g.hookW, height: g.barH, originX: 0 }}
          poses={[
            { x: g.textX, y: y + g.barY, scaleX: 0, opacity: 1 },
            { scaleX: 0, opacity: 1, transition: { duration: 0.2 } },
            { x: g.textX, y: y + g.barY, scaleX: 1, opacity: 1, transition: { duration: 0.25, delay: 0.55 + late, ease: 'linear' } },
            gone, gone,
          ]}>
          <span className="label tc">0:00 to 0:03</span>
          {hook.chosen && <motion.span className="bar-win" initial={{ opacity: 0 }} animate={{ opacity: step === 1 ? 1 : 0 }} transition={{ duration: 0.2, delay: step === 1 ? 2.3 : 0 }}><span className="label tc">0:00 to 0:03</span></motion.span>}
        </Actor>
        <Actor step={step} className="bar" style={{ width: restW, height: g.barH, originX: 0 }}
          poses={[
            { x: g.textX + g.hookW, y: y + g.barY, scaleX: 0, opacity: 1 },
            { x: g.textX + g.hookW, scaleX: 0, opacity: 1, transition: { duration: 0.2 } },
            {
              x: [g.textX + g.hookW, g.textX + g.hookW, g.textX + g.hookW + 18], y: y + g.barY, scaleX: [0, 1, 1], opacity: [1, 1, 0.3],
              transition: { duration: 0.95, delay: 0.8 + late, times: [0, 0.45, 1], ease: [ENTER, ENTER] },
            },
            gone, gone,
          ]} />
        <Actor step={step} className="label soft" poses={[
          { x: g.textX, y: y + g.whyY, opacity: 0 }, fade(0), { x: g.textX, y: y + g.whyY, ...fade(1, 1.7 + late) }, gone, gone,
        ]}>{hook.why}</Actor>
      </React.Fragment>
    );
  });
}

function Footage({ step, g }) {
  const [sw, sh] = g.shot;
  const gap = (g.w - 4 * sw) / 3;
  const clipW = (g.w - 9) / 4;
  const small = g.clipH / sh;
  return shotList.map((shot, i) => {
    const x = i * (sw + gap);
    const clipX = i * (clipW + 3);
    const start = 0.55 + i * 0.4;
    const layer = (from) => ({ opacity: step >= 2 ? [1, 1, 0] : 1, transition: { duration: 0.01, delay: step === 2 ? start + from : 0 } });
    return (
      <React.Fragment key={shot.name}>
        {/* The rest of the clip rolls out from behind the frame that lands there. */}
        <Actor step={step} className="clipfill" style={{ width: clipW, height: g.clipH, originX: 0, backgroundImage: `url("${shot.src}")` }}
          poses={[
            { x: clipX, y: g.clipY, scaleX: 0, opacity: 0 }, { opacity: 0, transition: { duration: 0.1 } }, { opacity: 0, transition: { duration: 0.1 } },
            { x: clipX, y: g.clipY, scaleX: 0, opacity: 0, transition: { duration: 0.1 } },
            { x: clipX, y: g.clipY, scaleX: 1, opacity: 1, transition: { opacity: { duration: 0.01, delay: 0.7 + i * 0.05 }, scaleX: { duration: 0.35, delay: 0.7 + i * 0.05, ease: ENTER } } },
          ]} />
        <Actor step={step} className="shot" style={{ width: sw, height: sh, originX: 0, originY: 0 }}
          poses={[
            { x, y: g.shotY, scale: 1, opacity: 0 }, { x, y: g.shotY, scale: 1, ...fade(0) }, { x, y: g.shotY, scale: 1, ...fade(0) },
            { x, y: g.shotY, scale: 1, opacity: 1, transition: { duration: 0.75, ease: MOVE, opacity: { duration: 0.01, delay: step === 2 ? start : 0 } } },
            { x: clipX, y: g.clipY, scale: small, opacity: 1, transition: { duration: 0.75, delay: i * 0.05, ease: MOVE } },
          ]}>
          <img src={shot.src} alt="" width={sw} height={sh} />
          <motion.img className="mosaic" src={shot.mosaic[1]} alt="" initial={false} animate={layer(0.5)} />
          <motion.img className="mosaic" src={shot.mosaic[0]} alt="" initial={false} animate={layer(0.25)} />
        </Actor>
        <Actor step={step} className="label soft" poses={[{ x, y: g.nameY, opacity: 0 }, fade(0), fade(0), { x, y: g.nameY, ...fade(1, start + 0.5) }, fade(0, 0, 0.15)]}>{shot.name}</Actor>
      </React.Fragment>
    );
  });
}

function Voice({ step, page, g }) {
  const path = useMemo(() => film.wave.map((level, i) => {
    const half = (level / 100) * 30;
    return `M${i + 0.5} ${32 - half}V${32 + half}`;
  }).join(''), []);
  const mixed = step === 3 && page >= 2;
  return (
    <Actor step={step} className="voice" style={{ width: g.w, height: g.waveH, originY: 0 }}
      poses={[
        { y: g.waveY, scaleY: 1, opacity: 0 }, fade(0), fade(0),
        { y: g.waveY, scaleY: 1, opacity: 1, transition: { duration: 0.6, ease: MOVE, opacity: { duration: 0.2, delay: step === 2 ? 2 : 0 } } },
        { y: g.mixY, scaleY: g.mixH / g.waveH, opacity: 1, transition: { duration: 0.7, ease: MOVE } },
      ]}>
      <motion.svg viewBox={`0 0 ${film.wave.length} 64`} preserveAspectRatio="none" style={{ originY: 0.5 }}
        animate={{ scaleY: step === 3 && !mixed ? 0.55 : 1, color: mixed ? '#f3f4f6' : '#9ba1ae' }} transition={{ duration: 0.5, ease: ENTER }}>
        <path d={path} stroke="currentColor" strokeWidth="1.6" vectorEffect="non-scaling-stroke" />
      </motion.svg>
      <motion.span className="voice-cover" initial={{ scaleX: 1 }} animate={{ scaleX: step >= 2 ? 0 : 1 }} transition={{ duration: step === 2 ? 1 : 0.01, delay: step === 2 ? 2 : 0, ease: 'linear' }} style={{ originX: 1 }} />
    </Actor>
  );
}

function Resolve({ step, page, g, phone, visible, still }) {
  const [sw, sh] = g.screen;
  const video = useRef(null);
  const x = useMotionValue(0);
  const on = step === 3;

  // The playhead reads the video's own clock.
  useEffect(() => {
    const el = video.current;
    if (!on || !visible || still) { el.pause(); return undefined; }
    let raf;
    const tick = () => { x.set((el.currentTime / cut.seconds) * g.w); raf = requestAnimationFrame(tick); };
    el.play().catch(() => {});
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); el.pause(); };
  }, [on, visible, still, g, x]);

  const clipW = (g.w - 9) / 4;
  const hidden = [fade(0), fade(0), fade(0), fade(0, 0, 0.2)];
  return (
    <>
      <Actor step={step} className="screen" style={{ width: sw, height: sh }} poses={[...hidden, fade(1, 0.35)]}>
        <video ref={video} src={step >= 2 ? cut.src : undefined} poster={shotList[0].src} muted loop playsInline preload="auto" />
        <motion.span className="flat" initial={{ x: '0%' }} animate={{ x: on && page >= 1 ? '101%' : '0%' }} transition={{ duration: on ? 1 : 0.01, ease: MOVE }} />
      </Actor>
      <Actor step={step} className="pages" style={{ left: g.pagesX, width: g.w - g.pagesX }} poses={[...hidden, fade(1, 0.45)]}>
        <span className="label soft">DaVinci Resolve</span>
        {pages.map((entry, i) => (
          <span key={entry.name} className="page title" data-state={i === page ? 'now' : i < page ? 'done' : 'next'} style={{ height: g.pageH }}>{entry.name}</span>
        ))}
        <span className="page-note">{pages[page].note}</span>
      </Actor>
      {shotList.map((shot, i) => (
        <Actor key={shot.name} step={step} className="cap label" style={{ width: clipW - 8, height: g.capH }}
          poses={[{ x: i * (clipW + 3) + 4, y: g.capY + 8, opacity: 0 }, fade(0), fade(0), { x: i * (clipW + 3) + 4, y: g.capY + 8, ...fade(0, 0, 0.1) }, { x: i * (clipW + 3) + 4, y: g.capY, opacity: 1, transition: { duration: 0.25, delay: 1 + i * 0.09, ease: ENTER } }]}>
          {!phone && shot.caption}
        </Actor>
      ))}
      <Actor step={step} className="stage-head" style={{ top: g.capY - 8, height: g.mixY + g.mixH - g.capY + 16 }} poses={[...hidden, fade(1, 1.2)]}>
        <motion.span className="playhead" style={{ x }} />
      </Actor>
    </>
  );
}

// step: -1 waiting, 0 research, 1 hooks, 2 footage, 3 edit
export default function Stage({ step, phone, visible }) {
  const g = phone ? PHONE : WIDE;
  const reduced = useReducedMotion();
  const box = useRef(null);
  const [scale, setScale] = useState(1);
  const [page, setPage] = useState(0);

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setScale(entry.contentRect.width / g.w));
    observer.observe(box.current);
    return () => observer.disconnect();
  }, [g]);

  // Edit, Color, Fairlight, Deliver: a beat on each, then it rests on the finished cut.
  useEffect(() => {
    if (step !== 3) { setPage(0); return undefined; }
    if (reduced) { setPage(3); return undefined; }
    const timers = [2600, 5000, 7400].map((at, i) => setTimeout(() => setPage(i + 1), at));
    return () => timers.forEach(clearTimeout);
  }, [step, reduced]);

  const shared = { step, g };
  return (
    <div ref={box} className="stage" style={{ aspectRatio: `${g.w} / ${g.h}` }} aria-hidden="true">
      <div className="stage-in" key={phone ? 'phone' : 'wide'} style={{ width: g.w, height: g.h, transform: `scale(${scale})` }}>
        <Research {...shared} />
        <Hooks {...shared} />
        <Voice {...shared} page={page} />
        <Footage {...shared} />
        <Resolve {...shared} page={page} phone={phone} visible={visible} still={reduced} />
      </div>
    </div>
  );
}
