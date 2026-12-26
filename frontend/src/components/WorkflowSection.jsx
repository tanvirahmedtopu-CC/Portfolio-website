import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { steps, source, film } from '../data/workflow';
import useMediaQuery from '../hooks/useMediaQuery';
import * as lens from '../lib/glass';
import CutHeading from './ui/CutHeading';
import { Play } from './ui/Icons';
import Stage from './workflow/Stage';
import '../styles/workflow.css';

export default function WorkflowSection({ onWatch }) {
  const wide = useMediaQuery('(min-width: 960px), (min-width: 640px) and (max-height: 500px)');
  const [step, setStep] = useState(0);
  const items = useRef([]);

  // How far the reader is, from 0 to 4: the steps pass a line on the screen, and the stage plays along.
  const read = useCallback(() => {
    const mark = window.innerHeight * (wide ? 0.5 : 0.56);
    const boxes = items.current.map((item) => item.getBoundingClientRect());
    const past = boxes.findIndex((box) => box.bottom > mark);
    if (past < 0) return boxes.length;
    const { top, height } = boxes[past];
    const rest = past === boxes.length - 1 ? window.innerHeight * (wide ? 0.5 : 0.35) : 0; // the story ends while the stage still stands
    return past + Math.min(1, Math.max(past ? 0 : -0.6, (mark - top) / (height - rest)));
  }, [wide]);

  // The step being read is lit.
  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => { if (entry.isIntersecting) setStep(Number(entry.target.dataset.step)); });
    }, { rootMargin: wide ? '-50% 0px -49% 0px' : '-56% 0px -43% 0px' });
    items.current.forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, [wide]);

  const watch = (event) => {
    const rect = event.currentTarget.querySelector('.play').getBoundingClientRect();
    onWatch(film, { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2, from: event.currentTarget });
  };

  return (
    <section id="ai" className="section flow" data-tone="ink" aria-labelledby="flow-heading">
      <div className="shell">
        <div className="section-head">
          <CutHeading id="flow-heading" lines={['AI finds the hook.', 'I make the cut.']} />
          <p className="lead soft">
            More than 60% of Reel plays are skipped within three seconds. So every video starts with what already stops people.{' '}
            <a className="source" href={source.href} target="_blank" rel="noreferrer">{source.label}<ArrowUpRight size={14} aria-hidden="true" /></a>
          </p>
        </div>
        <div className="flow-grid">
          <div className="flow-stage">
            <Stage read={read} step={step} />
          </div>
          <ol className="flow-steps">
            {steps.map((item, i) => (
              <li key={item.id} ref={(el) => { items.current[i] = el; }} className="flow-step" data-step={i} data-active={step === i || undefined}>
                <div className="flow-text">
                  <h3 className="title">{item.title}</h3>
                  <p>{item.text}</p>
                  <p className="label tools">{item.tools}</p>
                  {i === steps.length - 1 && (
                    <button ref={lens.pill} type="button" className="btn glass btn-main" onClick={watch}><Play /> Watch the finished film</button>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
