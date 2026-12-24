import React from 'react';

// The film's real loudness, drawn as one mirrored shape under its frames.
const wavePath = (wave) => wave.map((level, i) => {
  const half = (level / 100) * 9;
  return `M${i + 0.5} ${10 - half}V${10 + half}`;
}).join('');

export default function Clip({ film, src, active, innerRef, ...props }) {
  return (
    <button ref={innerRef} type="button" className="clip" data-film={film.id} data-active={active || undefined} {...props}>
      <span className="clip-frames" style={{ backgroundImage: `url("${src}")` }} />
      <svg className="clip-wave" viewBox={`0 0 ${film.wave.length} 20`} preserveAspectRatio="none" aria-hidden="true">
        <path d={wavePath(film.wave)} stroke="currentColor" strokeWidth="1.4" vectorEffect="non-scaling-stroke" />
      </svg>
    </button>
  );
}
