import React from 'react';
import { services } from '../data/site';
import scrollToSection from '../lib/scrollToSection';
import CutHeading from './ui/CutHeading';
import { Swap } from './ui/Icons';

export default function ServicesSection({ onPick }) {
  const go = (event, service) => {
    event.preventDefault();
    if (service.kind) onPick(service.kind);
    scrollToSection(service.href || '#portfolio');
  };

  return (
    <section id="services" className="section" data-tone="ink" aria-labelledby="services-heading">
      <div className="shell">
        <CutHeading id="services-heading" lines={['What you can', 'hire me for.']} />
        <ul className="service-list">
          {services.map((service) => (
            <li key={service.name} className="service">
              <h3 className="title">{service.name}</h3>
              <p>{service.text}</p>
              <a className="link" href={service.href || '#portfolio'} onClick={(event) => go(event, service)}
                aria-label={service.kind ? `See examples of ${service.name}` : undefined}>{service.link || 'See examples'} <Swap /></a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
