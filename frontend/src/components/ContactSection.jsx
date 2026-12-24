import React, { useRef, useState } from 'react';
import { Check, Copy, Github, Instagram } from 'lucide-react';
import { contact, services } from '../data/site';
import * as lens from '../lib/glass';
import CutHeading from './ui/CutHeading';
import { Swap } from './ui/Icons';

export default function ContactSection() {
  const [copied, setCopied] = useState(false);
  const [opened, setOpened] = useState(false);
  const address = useRef(null);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(contact.email);
    } catch {
      // No clipboard access: select the address, so a manual copy still works.
      const range = document.createRange();
      range.selectNodeContents(address.current);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      if (!document.execCommand('copy')) return;
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // There is no server behind this form. It writes the email, the visitor sends it.
  const submit = (event) => {
    event.preventDefault();
    const { name, email, type, message } = Object.fromEntries(new FormData(event.currentTarget));
    const subject = `${type || 'New project'} for ${name}`;
    const body = `${message}\n\n${name}\n${email}`;
    window.location.href = `mailto:${contact.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setOpened(true);
  };

  return (
    <section id="contact" className="section" data-tone="ink" aria-labelledby="contact-heading">
      <div className="shell">
        <CutHeading id="contact-heading" lines={['What should', 'they stop for?']} />
        <div className="contact-grid">
          <div className="contact-side">
            <p className="lead soft">Tell me what you’re making and who needs to see it. Raw footage, a product or just an idea is enough to start.</p>
            <div className="contact-mail">
              <a ref={address} className="title" href={`mailto:${contact.email}`}>{contact.email}</a>
              <button type="button" className="link" onClick={copy}>
                {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
                <span aria-live="polite">{copied ? 'Copied' : 'Copy address'}</span>
              </button>
            </div>
            <div className="contact-links">
              <a href={contact.instagram.href} target="_blank" rel="noreferrer"><Instagram size={20} strokeWidth={1.75} aria-hidden="true" /> Instagram <span>{contact.instagram.label}</span></a>
              <a href={contact.github.href} target="_blank" rel="noreferrer"><Github size={20} strokeWidth={1.75} aria-hidden="true" /> GitHub <span>{contact.github.label}</span></a>
            </div>
          </div>
          <form className="form" onSubmit={submit}>
            <div className="form-pair">
              <div className="field">
                <label htmlFor="contact-name">Name</label>
                <input id="contact-name" name="name" type="text" autoComplete="name" required />
              </div>
              <div className="field">
                <label htmlFor="contact-email">Email</label>
                <input id="contact-email" name="email" type="email" autoComplete="email" required />
              </div>
            </div>
            <fieldset className="field">
              <legend>What do you need?</legend>
              <div className="chips">
                {services.map((service) => (
                  <label key={service.name} className="chip">
                    <input type="radio" name="type" value={service.name} />
                    <span>{service.name}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <div className="field">
              <label htmlFor="contact-message">Message</label>
              <textarea id="contact-message" name="message" rows={5} placeholder="The brand, the video, the deadline" required />
            </div>
            <div className="form-end">
              <button ref={lens.pill} type="submit" className="btn glass btn-main">Open email draft <Swap /></button>
              <p className="label soft" role="status">
                {opened ? `Finish sending it in your email app. If nothing opened, write to ${contact.email}. Your message is still here.` : 'Opens your email app with everything filled in.'}
              </p>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
