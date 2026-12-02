import React from 'react';
import { Icon } from './Icon';
import { Logo } from './Logo';

const TABS = [
  { id: 'viewer', cls: 't1', icon: 'i-cube', label: 'Viewer' },
  { id: 'ar', cls: 't2', icon: 'i-ar', label: 'AR' },
  { id: 'shot', cls: 't3', icon: 'i-cam', label: 'Screenshot' },
];

export function Header({ tab, onTab }: { tab: string; onTab: (t: string) => void }) {
  return (
    <header>
      <div className="brand">
        <Logo />
        <b>VictorShell</b>
        <i></i>
        <span>3D Viewer</span>
      </div>
      <nav className="tabs">
        {TABS.map((t) => (
          <button key={t.id} type="button" className={tab === t.id ? t.cls + ' on' : t.cls} onClick={() => onTab(t.id)}>
            <Icon name={t.icon} />
            {t.label}
          </button>
        ))}
      </nav>
      <div className="hr">
        <button type="button" className="fs" aria-label="Fullscreen" onClick={() => { const d: any = document; if (d.fullscreenElement) d.exitFullscreen?.(); else document.documentElement.requestFullscreen?.().catch(() => {}); }}><Icon name="i-max" /></button>
      </div>
    </header>
  );
}
