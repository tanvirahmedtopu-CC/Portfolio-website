import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { steps, source, film } from '../data/workflow';
import useMediaQuery from '../hooks/useMediaQuery';
import * as lens from '../lib/glass';
import CutHeading from './ui/CutHeading';
import { Play } from './ui/Icons';
import Stage from './workflow/Stage';
import '../styles/workflow.css';

export default function WorkflowSection({ onWatch }) {
  const wide = useMediaQuery('(min-width: 960px)');
  const [step, setStep] = useState(-1);
  const [visible, setVisible] = useState(false);
  const stage = useRef(null);
  const items = useRef([]);

  // The step being read decides what the stage shows.
  useEffect(() => {
    const margin = wide ? '-48% 0px -48% 0px' : '-72% 0px -24% 0px';
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => { if (entry.isIntersecting) setStep(Number(entry.target.dataset.step)); });
    }, { rootMargin: margin });
    items.current.forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, [wide]);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      setVisible(entry.isIntersecting);
      if (entry.isIntersecting) setStep((now) => Math.max(0, now));
    }, { threshold: 0.45 });
    observer.observe(stage.current);
    return () => observer.disconnect();
  }, []);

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
          <div ref={stage} className="flow-stage">
            <Stage step={step} phone={!wide} visible={visible} />
          </div>
          <ol className="flow-steps">
            {steps.map((item, i) => (
              <li key={item.id} ref={(el) => { items.current[i] = el; }} className="flow-step" data-step={i} data-active={step === i || undefined}>
                <h3 className="title">{item.title}</h3>
                <p>{item.text}</p>
                <dl>
                  <div><dt>You get</dt><dd>{item.get}</dd></div>
                  <div><dt>Tools</dt><dd>{item.tools}</dd></div>
                </dl>
                {i === steps.length - 1 && (
                  <button ref={lens.pill} type="button" className="btn glass btn-main" onClick={watch}><Play /> Watch the finished film</button>
                )}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
