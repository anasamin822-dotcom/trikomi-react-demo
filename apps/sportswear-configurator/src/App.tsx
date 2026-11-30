import React, { useState } from 'react';
import { observer } from 'mobx-react-lite';
import { ThreeCanvas, AVAILABLE_MODELS } from './components/ThreeCanvas';
import { MobileConfigDock } from './components/MobileConfigDock';
import { OrderFormModal } from './components/OrderFormModal';
import { DesignDialog } from './components/DesignDialog';
import { useConfigStore } from './store/ConfiguratorStore';
import { CartIcon, CubeIcon, ShirtIcon, ImageIcon, DiamondIcon, FeatureIcons } from './components/icons';
import './fonts.css';
import './index.css';
import './app.css';

const A = import.meta.env.BASE_URL + 'assets/';
const SWATCHES = ['#0a0a0f', '#f1f1f1', '#7c3aed', '#4f46e5', '#22c8f0', '#f472b6'];
const FABRICS = [
  { id: 'mesh', label: 'Mesh', note: 'Breathable', img: 'fabric-mesh.jpg' },
  { id: 'knit', label: 'Knit', note: 'Textured', img: 'fabric-knit.jpg' },
  { id: 'smooth', label: 'Smooth', note: 'Sleek', img: 'fabric-smooth.jpg' },
] as const;
const VIEWS = [['front', 'Front'], ['back', 'Back'], ['left', 'Left'], ['right', 'Right']] as const;
const PATTERNS = ['pattern-1.png', 'pattern-2.png', 'pattern-3.png', 'pattern-4.png', 'pattern-5.png'] as const;
// Row -> layer, same mapping verified from the live SDK colour order.
// Rugby: body = layer 3, wide bands = layer 2, thin lines/cuffs = layer 1.
// Basketball/Soccer: body = layer 2, bands = layer 1, thin lines/trim = layer 3.
const ROW_LABELS = ['Jersey', 'Strips 1', 'Strips 2'];
const MODEL_ROW_LAYER = [[2, 1, 0], [1, 0, 2], [1, 0, 2]];

const App = observer(() => {
  const store = useConfigStore();
  const [modelIndex, setModelIndex] = useState(0);
  const [dlg, setDlg] = useState(false);
  const [view, setView] = useState<(typeof VIEWS)[number][0]>('front');
  const [panelOpen, setPanelOpen] = useState(true);
  const [pattern, setPattern] = useState(0);


  const changeView = (v: typeof view) => { setView(v); store.triggerViewChange(v); };
  const finish = () => { store.triggerGenerateScreenshots(); store.setShowOrderForm(true); };
  const items = store.logos.length;

  return (
    <div className={`app${panelOpen ? '' : ' pclosed'}`}>
      <header className="top">
        <div className="brand"><img src={`${A}trikomi-logo.png`} alt="TRIKOMI" /><span>TRIKOMI</span></div>
        <nav><a className="on">Configurator</a></nav>
      </header>

      <aside className="panel">
        <button className="ptoggle in" onClick={() => setPanelOpen(false)} aria-label="Hide panel" title="Hide panel">
          <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6" /></svg>
        </button>
        <h3>Choose Style</h3>
        <div className="styles">
          {AVAILABLE_MODELS.map((m, i) => (
            <button key={m.name} className={i === modelIndex ? 'sel' : ''} onClick={() => setModelIndex(i)} aria-label={m.name} title={m.name}>
              <img src={`${A}style-${i + 1}.png`} alt="" /><small>{m.name.split(' ')[0]}</small>
            </button>
          ))}
        </div>

        <h4>Pick Colors</h4>
        <div className="layers">
          {store.parts.length === 0 && <div className="muted">Loading layers…</div>}
          {(store.parts.length === 3 ? (MODEL_ROW_LAYER[modelIndex] || [2, 1, 0]).map(li => store.parts[li]) : store.parts).map((p, i) => (
            <div className="colors" key={p.id}>
              <label>{store.parts.length === 3 ? ROW_LABELS[i] : `Layer ${i + 1}`}</label>
              <div className="dots">
                {SWATCHES.map(c => (
                  <span key={c} role="button" aria-label={`Layer ${i + 1} ${c}`} className={`dot${p.color.toLowerCase() === c ? ' sel' : ''}`} style={{ background: c }} onClick={() => { store.setActivePart(p.id); store.setPartColor(p.id, c); }} />
                ))}
                <label className="dot picker" title="Custom colour" style={SWATCHES.includes(p.color.toLowerCase()) ? undefined : { background: p.color }}>
                  {SWATCHES.includes(p.color.toLowerCase()) ? '＋' : ''}
                  <input type="color" value={p.color} onChange={e => { store.setActivePart(p.id); store.setPartColor(p.id, e.target.value); }} />
                </label>
              </div>
            </div>
          ))}
        </div>

        <h4>Add Patterns</h4>
        <div className="patterns">
          {PATTERNS.map((img, i) => (
            <button key={img} className={i === pattern ? 'sel' : ''} onClick={() => setPattern(i)} aria-label={`Pattern ${i + 1}`} title={`Pattern ${i + 1}`}>
              <img src={`${A}${img}`} alt="" />
            </button>
          ))}
        </div>

        <h4>Fabric</h4>
        <div className="fabrics">
          {FABRICS.map(f => (
            <button key={f.id} className={store.fabricType === f.id ? 'sel' : ''} onClick={() => store.setFabricType(f.id)} style={{ backgroundImage: `linear-gradient(rgba(5,8,20,.12),rgba(5,8,20,.58)), url(${A + f.img})` }}>
              <b>{f.label}</b><small>{f.note}</small>
            </button>
          ))}
        </div>

        <h4>Add Text &amp; Logo</h4>
        <button className="addtext" onClick={() => setDlg(true)}><b>T</b><u /><ImageIcon /><span>{items ? `Text & Logo (${items})` : 'Add Text & Logo'}</span><em>›</em></button>
      </aside>

      <main className="stage">
        {!panelOpen && (
          <button className="ptoggle out" onClick={() => setPanelOpen(true)} aria-label="Show panel" title="Show panel">
            <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6" /></svg>
          </button>
        )}
        <div className="views" aria-label="Camera views">
          {VIEWS.map(([v, l]) => (
            <button key={v} className={v === view ? 'on' : ''} onClick={() => changeView(v)}>{v === 'front' ? <CubeIcon /> : <ShirtIcon />}{l}</button>
          ))}
        </div>
        <div className="canvas-host"><ThreeCanvas modelIndex={modelIndex} onModelChange={setModelIndex} /></div>
        <div className="ring" /><div className="drag">Drag to rotate</div>
      </main>

      <section className="info">
        <small className="eyebrow">BESPOKE</small>
        <h1>SPORTSWEAR<br /><span>CONFIGURATOR</span></h1>
        <p className="sub">Design. Customize. Perform.</p><i className="bar" />
        <div className="fabric"><img src={`${A}fabric.jpg`} alt="" /><div className="tag"><DiamondIcon />Premium Performance Fabric</div></div>
        <ul className="feat">
          {([['lightweight', 'Ultra', 'Lightweight'], ['breathable', 'Breathable', 'Fabric'], ['stretch', '4-Way', 'Stretch'], ['wicking', 'Moisture', 'Wicking']] as const).map(([k, a, b]) => (
            <li key={k}>{FeatureIcons[k]}{a}<br />{b}</li>))}
        </ul>
        <div className="cta">
          <button className="add" onClick={finish}><CartIcon />Generate Order Form</button>
        </div>
      </section>

      <div className="mobile-only"><MobileConfigDock /></div>
      {dlg && <DesignDialog onClose={() => setDlg(false)} />}
      <OrderFormModal />
    </div>
  );
});
export default App;
