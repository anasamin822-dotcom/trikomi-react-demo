import React from 'react';
import { Icon } from './Icon';

type Btn = { x: number; icon: string; label: string; kind?: 'mv' | 'bx on' };
const U = (x: number) => ({ left: `calc(var(--u)*${x})` });

const BUTTONS: Btn[] = [
  { x: 18, icon: 'i-move', label: 'Move', kind: 'mv' },
  { x: 120, icon: 'i-cube', label: 'Model' },
  { x: 178, icon: 'i-globe', label: 'Environment' },
  { x: 236, icon: 'i-cyl', label: 'Library' },
  { x: 294, icon: 'i-dl', label: 'Download' },
  { x: 352, icon: 'i-cam', label: 'Camera' },
  { x: 426, icon: 'i-cols', label: 'Layout', kind: 'bx on' },
  { x: 472, icon: 'i-plus', label: 'Add', kind: 'bx on' },
  { x: 571, icon: 'i-pen', label: 'Pen' },
  { x: 630, icon: 'i-undo', label: 'Undo' },
  { x: 690, icon: 'i-redo', label: 'Redo' },
  { x: 748, icon: 'i-grid', label: 'Grid' },
  { x: 855, icon: 'i-globe', label: 'World' },
  { x: 914, icon: 'i-img', label: 'Image' },
  { x: 971, icon: 'i-layers', label: 'Layers' },
];

export function Toolbar({ actions = {}, active: activeMap = {}, onAR, arOn }: { actions?: Record<string, () => void>; active?: Record<string, boolean>; onAR?: () => void; arOn?: boolean }) {
  const [active, setActive] = React.useState('Move');
  const btn = (b: Btn) => (
    <button key={b.label} type="button" className={(b.kind ?? '') + (activeMap[b.label] ? ' act' : '')} style={U(b.x)} aria-label={b.label} title={b.label} onClick={() => { setActive(b.label); actions[b.label]?.(); }}>
      <Icon name={b.icon} />
    </button>
  );
  return (
    <div className="tbwrap"><div className="toolbar" data-active={active}>
      {btn(BUTTONS[0])}
      <span className="tdiv" style={U(89)} />
      {BUTTONS.slice(1, 6).map(btn)}
      <span className="grp" />
      {BUTTONS.slice(6, 8).map(btn)}
      {BUTTONS.slice(8, 12).map(btn)}
      <span className="tdiv" style={U(817)} />
      {BUTTONS.slice(12).map(btn)}
      <span className={"tag" + (arOn ? " act" : "")} onClick={onAR} style={{ cursor: "pointer" }}>8THAR<Icon name="i-dn" /></span>
    </div></div>
  );
}
