import React from 'react';
import { Icon } from './Icon';

const S = (p: string) => <svg className="ti" viewBox="0 0 24 24" dangerouslySetInnerHTML={{ __html: p }} />;
const T: Record<string, string> = {
  orbit: '<circle cx="12" cy="12" r="3"/><path d="M4 12a8 4 0 0 0 16 0M4 12a8 4 0 0 1 16 0"/>',
  shape: '<path d="M12 2.5l8 4.5v9l-8 4.5-8-4.5V7l8-4.5z"/><path d="M4 7l8 4.5L20 7M12 11.5v9"/>',
  pan: '<path d="M8 12V6a1.5 1.5 0 0 1 3 0v5M11 11V4.5a1.5 1.5 0 0 1 3 0V11M14 11V6a1.5 1.5 0 0 1 3 0v8c0 4-2 6-5 6s-4-1-6-4l-2-3a1.5 1.5 0 0 1 2.5-1.5L8 14"/>',
  zoom: '<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5M8 10.5h5M10.5 8v5"/>',
  frame: '<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>',
  transform: '<path d="M12 3v18M3 12h18M12 3l-2.5 2.5M12 3l2.5 2.5M12 21l-2.5-2.5M12 21l2.5-2.5M3 12l2.5-2.5M3 12l2.5 2.5M21 12l-2.5-2.5M21 12l-2.5 2.5"/>',
  reset: '<path d="M4 12a8 8 0 1 0 3-6.2M4 4v5h5"/>',
  view: '<path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3"/><circle cx="12" cy="12" r="3.5"/>',
  measure: '<path d="M3 17L17 3l4 4L7 21z"/><path d="M7 13l2 2M10 10l2 2M13 7l2 2"/>',
  hide: '<path d="M3 12s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6z"/><circle cx="12" cy="12" r="2.5"/><path d="M4 4l16 16"/>',
  more: '<circle cx="5" cy="12" r="1.4" fill="currentColor"/><circle cx="12" cy="12" r="1.4" fill="currentColor"/><circle cx="19" cy="12" r="1.4" fill="currentColor"/>',
};

type Pop = null | 'shape' | 'zoom' | 'transform' | 'view' | 'more';
export type ToolbarProps = {
  mode: 'orbit' | 'pan';
  onMode: (m: 'orbit' | 'pan') => void;
  gizmo: 'translate' | 'rotate' | 'scale' | null;
  onGizmo: (m: 'translate' | 'rotate' | 'scale') => void;
  onZoom: (k: number) => void;
  shapes: { label: string; icon: string; run: () => void }[];
  onFrame: () => void;
  onFullscreen: () => void;
  fullscreen: boolean;
  onReset: () => void;
  onMeasure: () => void;
  measuring?: boolean;
  onHide: () => void;
  hidden: boolean;
  view: { label: string; old: string; icon: string; on: boolean; run: () => void }[];
  more: { group: string; label: string; old: string; icon: string; on?: boolean; cls?: string; run: () => void }[];
};

export function Toolbar(p: ToolbarProps) {
  const [pop, setPop] = React.useState<Pop>(null);
  const ref = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    if (!pop) return;
    const h = (e: PointerEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setPop(null); };
    document.addEventListener('pointerdown', h);
    return () => document.removeEventListener('pointerdown', h);
  }, [pop]);
  const tog = (n: Exclude<Pop, null>) => setPop((c) => (c === n ? null : n));
  const B = (id: string, label: string, on: boolean, click: () => void, sel = false) => (
    <button key={id} type="button" className={'tb' + (on ? ' on' : '') + (sel ? ' sel' : '')} aria-label={label} title={label} onClick={click}>
      {S(T[id])}<span>{label}</span>
    </button>
  );
  const rows = (items: ToolbarProps['more']) => {
    let g = '';
    return items.map((r) => {
      const head = r.group !== g ? <h4 key={'h' + r.group}>{r.group}</h4> : null;
      g = r.group;
      return (
        <React.Fragment key={r.label}>
          {head}
          <button type="button" className={'pr' + (r.on ? ' on' : '') + (r.cls ? ' ' + r.cls : '')} onClick={() => { r.run(); setPop(null); }}>
            <Icon name={r.icon} /><span>{r.label}</span><em>was: {r.old}</em>
          </button>
        </React.Fragment>
      );
    });
  };
  return (
    <div className="tbx" ref={ref}>
      <div className="tbar">
        {B('orbit', 'Orbit', p.mode === 'orbit', () => { p.onMode('orbit'); setPop(null); })}
        {B('shape', 'Shape', false, () => tog('shape'), pop === 'shape')}
        {B('zoom', 'Zoom', false, () => tog('zoom'), pop === 'zoom')}
        {B('frame', 'Fullscreen', p.fullscreen, () => { p.onFullscreen(); setPop(null); })}
        <span className="td" />
        {B('transform', 'Transform', p.gizmo !== null, () => tog('transform'), pop === 'transform')}
        {B('reset', 'Reset', false, () => { p.onReset(); setPop(null); })}
        <span className="td" />
        {B('view', 'View', false, () => tog('view'), pop === 'view')}
        {B('measure', 'Measure', !!p.measuring, () => { p.onMeasure(); setPop(null); })}
        {B('hide', 'Hide', p.hidden, () => { p.onHide(); setPop(null); })}
        {B('more', 'More', false, () => tog('more'), pop === 'more')}
      </div>
      {pop === 'shape' && (
        <div className="pop ps" role="menu">
          {p.shapes.map((r) => (
            <button key={r.label} type="button" className="pr" onClick={() => { r.run(); setPop(null); }}><Icon name={r.icon} /><span>{r.label}</span></button>
          ))}
        </div>
      )}
      {pop === 'zoom' && (
        <div className="pop pz" role="menu">
          <button type="button" className="pr" onClick={() => p.onZoom(1.25)}><span>Zoom out</span></button>
          <button type="button" className="pr" onClick={() => p.onZoom(0.8)}><span>Zoom in</span></button>
          <button type="button" className="pr" onClick={() => { p.onFrame(); setPop(null); }}><span>Fit to view</span></button>
        </div>
      )}
      {pop === 'transform' && (
        <div className="pop pt" role="menu">
          {(['translate', 'rotate', 'scale'] as const).map((m) => (
            <button key={m} type="button" className={'pr' + (p.gizmo === m ? ' on' : '')} onClick={() => { p.onGizmo(m); setPop(null); }}>
              <span>{m === 'translate' ? 'Move' : m === 'rotate' ? 'Rotate' : 'Scale'}</span>{m === 'translate' && <em>was: Move</em>}
            </button>
          ))}
        </div>
      )}
      {pop === 'view' && (
        <div className="pop pv" role="menu"><h4>VIEW</h4>
          {p.view.map((r) => (
            <button key={r.label} type="button" className={'pr' + (r.on ? ' on' : '')} onClick={r.run}><Icon name={r.icon} /><span>{r.label}</span><em>was: {r.old}</em></button>
          ))}
        </div>
      )}
      {pop === 'more' && <div className="pop pm" role="menu">{rows(p.more)}</div>}
    </div>
  );
}
