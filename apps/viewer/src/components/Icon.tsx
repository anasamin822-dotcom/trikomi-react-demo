/* Icon sprite + Icon atom */
import React from 'react';

const ICONS: Record<string, string> = {
  'i-cube': `<path d="M12 2l8 4.5v9L12 20l-8-4.5v-9L12 2z"/><path d="M12 11L4 6.5M12 11l8-4.5M12 11v9"/>`,
  'i-ar': `<path d="M3 8V6a2 2 0 012-2h14a2 2 0 012 2v2"/><path d="M3 8h18v5a3 3 0 01-3 3h-2l-2-3h-8l-2 3H6a3 3 0 01-3-3V8z"/>`,
  'i-cam': `<rect x="3" y="7" width="18" height="13" rx="2"/><circle cx="12" cy="13.5" r="3.5"/><path d="M8 7l1.5-3h5L16 7"/>`,
  'i-max': `<path d="M8 3H3v5M16 3h5v5M8 21H3v-5M16 21h5v-5"/>`,
  'i-gear': `<circle cx="12" cy="12" r="3.2"/><path d="M12 2.5v2.6M12 18.9v2.6M2.5 12h2.6M18.9 12h2.6M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M18.7 5.3l-1.8 1.8M7.1 16.9l-1.8 1.8"/>`,
  'i-sun': `<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5 5l1.7 1.7M17.3 17.3L19 19M19 5l-1.7 1.7M6.7 17.3L5 19"/>`,
  'i-rot': `<path d="M20 12a8 8 0 11-2.34-5.66"/><path d="M20 3v4h-4"/>`,
  'i-sky': `<path d="M12 3a7 7 0 017 7H5a7 7 0 017-7z"/><path d="M12 10v8M9 21h6"/>`,
  'i-shdw': `<path d="M12 2l8 4.5v9L12 20l-8-4.5v-9L12 2z"/><path d="M12 11L4 6.5M12 11l8-4.5M12 11v9"/>`,
  'i-rfl': `<path d="M12 2l8 4.5v9L12 20l-8-4.5v-9L12 2z"/><path d="M12 2v18" opacity=".5"/>`,
  'i-bloom': `<circle cx="12" cy="12" r="3.4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4"/>`,
  'i-dof': `<path d="M12 3l7.8 4.5v9L12 21l-7.8-4.5v-9L12 3z"/>`,
  'i-list': `<path d="M8 6h12M8 12h12M8 18h12"/><circle cx="4" cy="6" r=".8"/><circle cx="4" cy="12" r=".8"/><circle cx="4" cy="18" r=".8"/>`,
  'i-up': `<path d="M6 15l6-6 6 6"/>`,
  'i-lt': `<path d="M15 6l-6 6 6 6"/>`,
  'i-rt': `<path d="M9 6l6 6-6 6"/>`,
  'i-dn': `<path d="M6 9l6 6 6-6"/>`,
  'i-move': `<path d="M12 2v20M12 2L8.5 5.5M12 2l3.5 3.5M12 22l-3.5-3.5M12 22l3.5-3.5M2 12h20M2 12l3.5-3.5M2 12l3.5 3.5M22 12l-3.5-3.5M22 12l-3.5 3.5"/>`,
  'i-globe': `<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.8 2.6 4 5.6 4 9s-1.2 6.4-4 9c-2.8-2.6-4-5.6-4-9s1.2-6.4 4-9z"/>`,
  'i-cyl': `<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6"/>`,
  'i-dl': `<path d="M12 4v10M12 14l-4-4M12 14l4-4"/><path d="M4 17v2a1 1 0 001 1h14a1 1 0 001-1v-2"/>`,
  'i-cols': `<rect x="4" y="4" width="7" height="16" rx="1.5"/><rect x="13" y="4" width="7" height="16" rx="1.5"/>`,
  'i-plus': `<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M12 8v8M8 12h8"/>`,
  'i-wand': `<path d="M6 21L21 6l-3-3L3 18l3 3z"/><path d="M14 7l3 3"/>`,
  'i-pen': `<path d="M4 20l1-4L16.5 4.5a2.1 2.1 0 013 3L8 19l-4 1z"/>`,
  'i-undo': `<path d="M4 10h9a6 6 0 016 6v1"/><path d="M8 6l-4 4 4 4"/>`,
  'i-grid': `<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M4 12h16M12 4v16"/>`,
  'i-redo': `<path d="M20 10h-9a6 6 0 00-6 6v1"/><path d="M16 6l4 4-4 4"/>`,
  'i-img': `<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="1.8"/><path d="M4 18l5-5 4 4 3-3 4 4"/>`,
  'i-layers': `<path d="M12 3l9 5-9 5-9-5 9-5z"/><path d="M3 13l9 5 9-5"/>`,
};

export function IconSprite() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
      <defs>
        {Object.entries(ICONS).map(([id, inner]) => (
          <symbol key={id} id={id} viewBox="0 0 24 24" dangerouslySetInnerHTML={{ __html: inner }} />
        ))}
      </defs>
    </svg>
  );
}

export function Icon({ name, className }: { name: string; className?: string }) {
  return (
    <svg className={className ?? 'i'} aria-hidden="true">
      <use href={'#' + name} />
    </svg>
  );
}
