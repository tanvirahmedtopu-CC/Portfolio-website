import React, { useEffect, useRef, useState } from 'react';

// TAT, with a play button in the A. The one mark on the site, and the one way it moves:
//   turn="once"  the triangle makes a full turn and lands on play
//   turn="loop"  it keeps turning, for as long as something is loading
//   arrive       it makes that one turn whenever the mark comes into view
//   cue          it makes one every time this value changes
// On a link or a button it points up while you hover or press, because the mark leads back to the top (site.css).
export default function Logo({ title = 'TATMedia', turn, arrive = false, cue, className = '', ...props }) {
  const mark = useRef(null);
  const cued = useRef(cue);
  const [now, setNow] = useState(turn);

  useEffect(() => { setNow(turn); }, [turn]);
  useEffect(() => { if (cued.current !== cue) { cued.current = cue; setNow('once'); } }, [cue]);

  useEffect(() => {
    if (!arrive) return undefined;
    const observer = new IntersectionObserver((list) => { const entry = list[list.length - 1]; if (entry.isIntersecting) setNow('once'); }, { threshold: 0.6 });
    observer.observe(mark.current);
    return () => observer.disconnect();
  }, [arrive]);

  return (
    <svg ref={mark} className={`logo ${className}`} data-turn={now} viewBox="0 0 248 100" role={title ? 'img' : undefined} aria-label={title || undefined} aria-hidden={title ? undefined : true} {...props}>
      <g fill="currentColor">
        <path d="M0 0H64V16H40V100H24V16H0Z" />
        <path d="M72 100L116 0H132L176 100H156L124 27.3L92 100Z" />
        <path d="M184 0H248V16H224V100H208V16H184Z" />
      </g>
      <path className="logo-play" d="M114 60L144 77L114 94Z" onAnimationEnd={() => setNow(undefined)} />
    </svg>
  );
}
