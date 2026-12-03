import React from 'react';
import backdropUrl from '../assets/stage-backdrop.jpg';

/**
 * StageBackdrop - full-bleed purple stage background.
 * Covers its positioned ancestor (absolute, inset 0) with the stage image
 * (background-size: cover) at any container size; children render on top.
 */
export const StageBackdrop = ({ children }: { children?: React.ReactNode }) => (
  <div
    className="stage-backdrop"
    style={{
      position: 'absolute',
      inset: 0,
      overflow: 'hidden',
      background: `url(${backdropUrl}) center / cover no-repeat`,
      zIndex: 0,
    }}
  >
    {children}
  </div>
);
