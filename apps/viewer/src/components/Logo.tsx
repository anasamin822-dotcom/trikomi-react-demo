import React from 'react';
import original from '../assets/trikomi.png';

/* VictorShell logo. 'mark' is the violet V from the mockup.
   'original' (default) is the original VictorShell logo from sir's repo. */
export function Logo({ variant = 'original' }: { variant?: 'mark' | 'original' }) {
  if (variant === 'original') return <img className="vlogo-img" src={original} alt="VictorShell" />;
  return (
    <svg className="vlogo" viewBox="0 0 100 75" role="img" aria-label="VictorShell">
      <defs>
        <linearGradient id="lg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8f69ff" />
          <stop offset="1" stopColor="#6a3cf6" />
        </linearGradient>
      </defs>
      <polygon
        points="33,18.5 45.2,18.5 51.6,38.6 57.6,18.5 69.2,18.5 57.6,51 46.6,51"
        fill="url(#lg)"
        stroke="url(#lg)"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
    </svg>
  );
}
