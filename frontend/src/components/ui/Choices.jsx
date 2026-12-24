import React, { useImperativeHandle, useLayoutEffect, useRef } from 'react';

const mix = (a, b, t) => a + (b - a) * t;

// A row of choices with one bubble over it. `at` is a motion value: 1 is on the second choice, 1.5 is halfway
// to the third. -1 and items.length are just past either end, where the bubble closes to nothing.
export default function Choices({ ref, at, items, className = '', head = false, children }) {
  const root = useRef(null);
  const spots = useRef([]); // left and right edge of every choice

  useImperativeHandle(ref, () => ({
    // Which position a point on the screen stands for, for dragging the bubble.
    positionAt(clientX) {
      const x = clientX - root.current.getBoundingClientRect().left;
      const centers = spots.current.map(([left, right]) => (left + right) / 2);
      const last = centers.length - 1;
      if (x <= centers[0]) return 0;
      if (x >= centers[last]) return last;
      const i = centers.findIndex((center) => center > x) - 1;
      return i + (x - centers[i]) / (centers[i + 1] - centers[i]);
    },
  }), []);

  useLayoutEffect(() => {
    const el = root.current;
    const row = el.firstElementChild;
    const draw = () => {
      const list = spots.current;
      if (!list.length) return;
      const n = list.length;
      const p = Math.min(n, Math.max(-1, at.get()));
      const i = Math.floor(p);
      const t = p - i;
      const from = list[i] || (i < 0 ? [list[0][0], list[0][0]] : [list[n - 1][1], list[n - 1][1]]);
      const to = list[i + 1] || [list[n - 1][1], list[n - 1][1]];
      // The leading edge runs ahead and the trailing one catches up, so the bubble stretches as it travels.
      const lead = 1 - (1 - t) ** 2;
      const trail = t ** 2;
      const left = mix(from[0], to[0], trail);
      const right = mix(from[1], to[1], lead);
      el.style.setProperty('--l', `${left.toFixed(2)}px`);
      el.style.setProperty('--r', `${right.toFixed(2)}px`);
      if (head) el.style.setProperty('--head', right - left > 12 ? 1 : 0);
    };
    const measure = () => {
      spots.current = [...row.children].map((item) => [item.offsetLeft, item.offsetLeft + item.offsetWidth]);
      draw();
    };
    const observer = new ResizeObserver(measure);
    observer.observe(row);
    const stop = at.on('change', draw);
    measure();
    return () => { observer.disconnect(); stop(); };
  }, [at, head]);

  return (
    <div ref={root} className={`choices ${className}`}>
      <div className="choices-row">{children}</div>
      <div className="choices-lens" aria-hidden="true">
        <div className="choices-row">{items.map((item) => <span key={item.id}>{item.label}</span>)}</div>
      </div>
      {head && <span className="choices-head" aria-hidden="true" />}
    </div>
  );
}
