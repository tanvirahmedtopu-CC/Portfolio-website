import React from 'react';

// The play triangle's place inside the wordmark, used by the loader and the player wipe.
export const PLAY = { x: 124, y: 77, box: [248, 100] };

export default function Logo({ title = 'TATMedia', className = 'logo', ...props }) {
  return (
    <svg className={className} viewBox="0 0 248 100" role={title ? 'img' : undefined} aria-label={title || undefined} aria-hidden={title ? undefined : true} {...props}>
      <g fill="currentColor">
        <path d="M0 0H64V16H40V100H24V16H0Z" />
        <path d="M72 100L116 0H132L176 100H156L124 27.3L92 100Z" />
        <path d="M184 0H248V16H224V100H208V16H184Z" />
      </g>
      <path className="logo-play" d="M114 60L144 77L114 94Z" />
    </svg>
  );
}
