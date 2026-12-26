import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

const line = {
  down: { y: '130%' },
  up: (i) => ({ y: 0, transition: { duration: 0.7, delay: i * 0.08, ease: [0.32, 0.72, 0, 1] } }),
};

// One sentence per line, always: a line only ends where a sentence ends.
// A display heading whose lines rise from behind their own baseline, once.
// The heading itself is watched, because a hidden line never counts as "in view".
export default function CutHeading({ lines, id }) {
  const reduced = useReducedMotion();
  return (
    <motion.h2 id={id} className="display" initial={reduced ? false : 'down'} whileInView="up" viewport={{ once: true, margin: '0px 0px -4% 0px' }}>
      {lines.map((text, i) => (
        <React.Fragment key={text}>
          <span className="cut-line"><motion.span variants={line} custom={i}>{text}</motion.span></span>{' '}
        </React.Fragment>
      ))}
    </motion.h2>
  );
}
