import React from 'react';
import scrollToSection from '../lib/scrollToSection';
import Logo from './ui/Logo';

export default function Footer() {
  return (
    <footer className="footer" data-tone="ink">
      <div className="shell">
        <div className="footer-row">
          <span>© {new Date().getFullYear()} TATMedia</span>
          <span>Powered by AI. Directed by instinct.</span>
        </div>
        <button type="button" className="footer-mark" onClick={() => scrollToSection('#top')} aria-label="Back to the top">
          <Logo title="" className="" />
        </button>
      </div>
    </footer>
  );
}
