import React from 'react';
import { Icon } from './Icon';
import t0 from '../assets/thumb_m0.png'; import t1 from '../assets/thumb_m1.png'; import t2 from '../assets/thumb_m2.png';
import t3 from '../assets/thumb_m3.png'; import t4 from '../assets/thumb_m4.png'; import t5 from '../assets/thumb_m5.png';
const MT: [string, string][] = [['Chrome', t0], ['Black', t1], ['Silver', t2], ['Gold', t3], ['Violet', t4], ['Grey', t5]];

export type SceneItem = { id: string; name: string; kind: 'box' | 'sphere' | 'cylinder' };
const TPL: { kind: 'box' | 'sphere' | 'cylinder'; name: string }[] = [
  { kind: 'box', name: 'Cube' }, { kind: 'sphere', name: 'Sphere' }, { kind: 'cylinder', name: 'Cylinder' },
];

export function LeftPanel({ tab, onTab, items, selected, onSelect, onAdd, open, onClose, picked, onMat }: {
  tab: 'models' | 'graph'; onTab: (t: 'models' | 'graph') => void; items: SceneItem[]; selected: string;
  onSelect: (id: string) => void; onAdd: (k: 'box' | 'sphere' | 'cylinder') => void; open: boolean; onClose: () => void; picked: number | null; onMat: (i: number) => void;
}) {
  const list = React.useRef<HTMLDivElement>(null);
  return (
    <aside className={'lpanel' + (open ? ' open' : '')} aria-label="Models and scene graph">
      <div className="ltabs">
        <button type="button" className={tab === 'models' ? 'a' : ''} onClick={() => onTab('models')}><Icon name="i-cube" />Models</button>
        <button type="button" className={tab === 'graph' ? 'a' : ''} onClick={() => onTab('graph')}><Icon name="i-list" />Scene Graph</button>
      </div>
      <div className={'lbox' + (tab === 'graph' ? ' wide' : '')}>
        <div className="llist" ref={list}>
          {tab === 'models' && (
            <>
              {MT.map(([n, src], i) => (
                <button key={n} type="button" className={'tile' + (picked === i ? ' a' : '')} title={n + ' knot'} aria-label={n + ' material'} aria-pressed={picked === i} onClick={() => { onSelect('knot'); onMat(i); onClose(); }}>
                  <img src={src} alt="" />
                </button>
              ))}
            </>
          )}
          {tab === 'graph' && (
            <>
              <button type="button" className={'grow' + (selected === 'knot' ? ' a' : '')} onClick={() => onSelect('knot')}><i className="dot knot" />Trefoil knot</button>
              {items.map((m) => (
                <button key={m.id} type="button" className={'grow' + (selected === m.id ? ' a' : '')} onClick={() => onSelect(m.id)}><i className={'dot ' + m.kind} />{m.name}</button>
              ))}
              {items.length === 0 && <div className="gn">Added shapes appear here.</div>}
            </>
          )}
        </div>
        <button type="button" className="lmore" aria-label="Scroll down" onClick={() => list.current?.scrollBy({ top: 120, behavior: 'smooth' })}><Icon name="i-dn" /></button>
      </div>
    </aside>
  );
}
