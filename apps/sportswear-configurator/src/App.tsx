import React, { useState } from 'react';
import { observer } from 'mobx-react-lite';
import { ThreeCanvas, AVAILABLE_MODELS } from './components/ThreeCanvas';
import { OrderFormModal } from './components/OrderFormModal';
import { DesignDialog } from './components/DesignDialog';
import { useConfigStore } from './store/ConfiguratorStore';
import { CartIcon, CubeIcon, ShirtIcon, ImageIcon, DiamondIcon, FeatureIcons, ShareIcon } from './components/icons';
import './fonts.css';
import './index.css';
import './app.css';

const A = import.meta.env.BASE_URL + 'assets/';
// Mockup palettes, exactly as in the HTML mockup.
const BASE_COLORS = ['#000000', '#eeeeee', '#777777', '#4f46e5', '#8b2fe6'];
const ACCENT_COLORS = ['#3b1f7a', '#f472b6', '#fb923c', '#84e043', '#22c8f0'];
const DEFAULT_BASE = '#000000';
const DEFAULT_ACCENT = '#3b1f7a';
// Add Patterns row = the mockup's fabric textures. The first three switch the real
// fabric (mesh/knit/smooth); the last two are visual only, like in the mockup.
const PATTERNS = [
  { img: 'pattern-1.jpg', fabric: 'mesh' },
  { img: 'pattern-2.jpg', fabric: 'knit' },
  { img: 'pattern-3.jpg', fabric: 'smooth' },
  { img: 'pattern-4.jpg', fabric: null },
  { img: 'pattern-5.jpg', fabric: null },
] as const;
const VIEWS = [['3d', '3D'], ['front', 'Front'], ['back', 'Back'], ['side', 'Side']] as const;
type ViewId = (typeof VIEWS)[number][0];
// Choose Style cards: photos of our own real jerseys, one per card.
const STYLE_IMGS = ['model-rugby.png', 'model-basketball.png', 'model-soccer.png', 'model-soccer-alt.png'];
// Row -> layer, same mapping verified from the live SDK colour order.
// Rugby: body = layer 3, wide bands = layer 2, thin lines/cuffs = layer 1.
// Basketball/Soccer: body = layer 2, bands = layer 1, thin lines/trim = layer 3.
const MODEL_ROW_LAYER = [[2, 1, 0], [1, 0, 2], [1, 0, 2], [1, 0, 2]];
const DEFAULT_ROW_COLORS = ['#0a0a0f', '#3d65d7', '#8b3cf0']; // approved default: black body, blue bands, violet trim

const App = observer(() => {
  const store = useConfigStore();
  const [modelIndex, setModelIndex] = useState(0);
  const [dlg, setDlg] = useState(false);
  const [view, setView] = useState<ViewId>('3d');
  const [base, setBase] = useState(DEFAULT_BASE);
  const [accent, setAccent] = useState(DEFAULT_ACCENT);
  const [trim, setTrim] = useState('');
  const [patSel, setPatSel] = useState(0);
  const [drawer, setDrawer] = useState<'' | 'styles' | 'colors' | 'patterns' | 'logo'>('');

  const applyBase = (c: string, mi = modelIndex) => {
    setBase(c);
    if (store.parts.length === 3) {
      const rowLayer = MODEL_ROW_LAYER[mi] || [2, 1, 0];
      store.setPartColor(store.parts[rowLayer[0]].id, c);
    }
  };
  const applyAccent = (c: string, mi = modelIndex) => {
    setAccent(c);
    if (store.parts.length === 3) {
      const rowLayer = MODEL_ROW_LAYER[mi] || [2, 1, 0];
      store.setPartColor(store.parts[rowLayer[1]].id, c);
    }
  };
  const applyTrim = (c: string, mi = modelIndex) => {
    setTrim(c);
    if (store.parts.length === 3) {
      const rowLayer = MODEL_ROW_LAYER[mi] || [2, 1, 0];
      store.setPartColor(store.parts[rowLayer[2]].id, c);
    }
  };

  const changeView = (v: ViewId) => {
    setView(v);
    if (v === '3d') store.triggerTilt();
    else store.triggerViewChange(v === 'side' ? 'right' : v);
  };
  const resetDesign = () => {
    if (store.parts.length === 3) {
      const rowLayer = MODEL_ROW_LAYER[modelIndex] || [2, 1, 0];
      DEFAULT_ROW_COLORS.forEach((c, row) => store.setPartColor(store.parts[rowLayer[row]].id, c));
    }
    setBase(DEFAULT_BASE);
    setAccent(DEFAULT_ACCENT);
    setTrim('');
    store.clearLogos();
    store.setFabricType('mesh');
    setPatSel(0);
    changeView('3d');
  };
  const finish = () => { store.triggerGenerateScreenshots(); store.setShowOrderForm(true); };
  const items = store.logos.length;

  return (
    <div className="app">
      <header className="top">
        <div className="brand"><img src={`${A}trikomi-logo.png`} alt="TRIKOMI" /><span>TRIKOMI</span></div>
        <nav><a className="on">Configurator</a></nav>
        <span className="cart"><CartIcon /></span>
      </header>

      <aside className={`panel${drawer ? ' open' : ''}`} data-tab={drawer}>
        <button className="drawer-handle" onClick={() => setDrawer('')} aria-label="Close panel"><svg viewBox="0 0 24 24" width="26" height="26" stroke="currentColor" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9" /></svg></button>
        <div className="psec" data-s="styles">
          <h3>Choose Style</h3>
          <div className="styles">
            {AVAILABLE_MODELS.map((m, i) => (
              <button key={m.name} className={i === modelIndex ? 'sel' : ''} onClick={() => setModelIndex(i)} aria-label={m.name} title={m.name}>
                <img src={`${A}${STYLE_IMGS[i]}`} alt="" />
              </button>
            ))}
          </div>
        </div>

        <div className="psec" data-s="colors">
          <h4>Pick Colors</h4>
          <div className="layers">
            <div className="colors">
              <label>Base</label>
              <div className="dots">
                {BASE_COLORS.map(c => (
                  <span key={c} role="button" aria-label={`Base ${c}`} className={`dot${base === c ? ' sel' : ''}`} style={{ background: c }} onClick={() => applyBase(c)} />
                ))}
              </div>
            </div>
            <div className="colors">
              <label>Accent</label>
              <div className="dots">
                {ACCENT_COLORS.map(c => (
                  <span key={c} role="button" aria-label={`Accent ${c}`} className={`dot${accent === c ? ' sel' : ''}`} style={{ background: c }} onClick={() => applyAccent(c)} />
                ))}
              </div>
            </div>
            <div className="colors">
              <label>Trim</label>
              <div className="dots">
                {ACCENT_COLORS.map(c => (
                  <span key={c} role="button" aria-label={`Trim ${c}`} className={`dot${trim === c ? ' sel' : ''}`} style={{ background: c }} onClick={() => applyTrim(c)} />
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="psec" data-s="patterns">
          <h4>Add Patterns</h4>
          <div className="patterns">
            {PATTERNS.map((p, i) => (
              <button
                key={p.img}
                className={(p.fabric ? store.fabricType === p.fabric : patSel === i) ? 'sel' : ''}
                onClick={() => { setPatSel(i); if (p.fabric) store.setFabricType(p.fabric); }}
                aria-label={`Pattern ${i + 1}`} title={`Pattern ${i + 1}`}
              >
                <img src={`${A}${p.img}`} alt="" />
              </button>
            ))}
          </div>
        </div>

        <div className="psec" data-s="logo">
          <h4>Add Text &amp; Logo</h4>
          <button className="addtext" onClick={() => setDlg(true)}><b>T</b><u /><ImageIcon /><span>{items ? `Text & Logo (${items})` : 'Add Text & Logo'}</span><em>›</em></button>
        </div>

        <div className="psec" data-s="logo">
          <div className="panel-divider" />
          <button className="reset" onClick={resetDesign}>
            <svg viewBox="0 0 24 24" width="17" height="17" stroke="currentColor" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round"><polyline points="1 4 1 10 7 10" /><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" /></svg>
            Reset Design
          </button>
        </div>
      </aside>

      <main className="stage">
        <div className="views" aria-label="Camera views">
          {VIEWS.map(([v, l]) => (
            <button key={v} className={v === view ? 'on' : ''} onClick={() => changeView(v)}>{v === '3d' ? <CubeIcon /> : <ShirtIcon />}{l}</button>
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
          <button className="add" onClick={finish}><CartIcon />Add to Cart</button>
          <button className="share" aria-label="Share" title="Share"><ShareIcon /></button>
        </div>
      </section>

      <nav className="mdock" aria-label="Customize">
        {([['styles', 'Styles', <ShirtIcon key="a" />], ['colors', 'Colors', <DiamondIcon key="b" />], ['patterns', 'Patterns', <CubeIcon key="c" />], ['logo', 'Logo', <ImageIcon key="d" />]] as const).map(([k, l, ic]) => (
          <button key={k} className={drawer === k ? 'on' : ''} onClick={() => setDrawer(drawer === k ? '' : k)}>{ic}<span>{l}</span></button>
        ))}
      </nav>
      {dlg && <DesignDialog onClose={() => setDlg(false)} />}
      <OrderFormModal />
    </div>
  );
});
export default App;
