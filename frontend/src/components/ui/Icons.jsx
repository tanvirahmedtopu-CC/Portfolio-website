import React from 'react';
import { ArrowRight } from 'lucide-react';

// The logo's own triangle, so every play button is the mark.
export function Play({ size = 16, className = 'play' }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 30 34" fill="currentColor" aria-hidden="true">
      <path d="M0 0L30 17L0 34Z" />
    </svg>
  );
}

// Two arrows in a small window; CSS slides them on hover.
export function Swap({ icon: Icon = ArrowRight }) {
  return (
    <span className="swap" aria-hidden="true">
      <Icon size={18} strokeWidth={2} />
      <Icon size={18} strokeWidth={2} />
    </span>
  );
}
