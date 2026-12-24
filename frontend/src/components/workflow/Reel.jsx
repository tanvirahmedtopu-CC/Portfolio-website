import React from 'react';

// Stand-ins for other people's Reels: recognizable formats, nobody's actual video.
const drawings = {
  talk: <><circle cx="44" cy="60" r="19" className="r3" /><path d="M10 134c2-28 16-42 34-42s32 14 34 42z" className="r2" /><rect x="22" y="112" width="44" height="8" rx="4" className="r4" /></>,
  text: <><rect x="13" y="50" width="60" height="13" rx="3" className="r4" /><rect x="13" y="70" width="44" height="13" rx="3" className="r4" /><rect x="13" y="90" width="53" height="13" rx="3" className="r3" /></>,
  product: <><path d="M0 116h88v40H0z" className="r2" /><rect x="30" y="58" width="28" height="64" rx="7" className="r4" /><rect x="37" y="44" width="14" height="14" rx="3" className="r3" /></>,
  split: <><path d="M0 0h88v77H0z" className="r2" /><circle cx="44" cy="40" r="15" className="r4" /><circle cx="44" cy="116" r="15" className="r3" /></>,
  table: <><circle cx="44" cy="86" r="27" className="r2" /><circle cx="44" cy="86" r="17" className="r3" /><path d="M58 42l12-14" className="r-line" /><circle cx="54" cy="47" r="7" className="r4" /></>,
  place: <><circle cx="62" cy="42" r="10" className="r4" /><path d="M0 128l30-44 22 28 14-16 22 32v28H0z" className="r2" /></>,
};
export const kinds = Object.keys(drawings);

export default function Reel({ kind }) {
  return <svg className="reel" viewBox="0 0 88 156" aria-hidden="true">{drawings[kind]}</svg>;
}
