/* Right-hand controls for the five tabs (Build, Brand, Motion, Appearance, Export).
 * Every control calls the same store action the original tabs use. */
import { useEffect, useRef, useState } from 'react';
import { observer } from 'mobx-react-lite';
import { OrbitControlsPlugin, viewerStore } from '@trikomi/core';
import { configStore } from '../store/ConfigStore';
import { DimensionInput, AnglesTimelineEditor, MasterTimelineEditor } from '../components/tabs/StructureTab';
import { AdvancedShadersCard } from '../components/tabs/RenderTab';
import { stageActions } from './actions';
import { GRAPHIC_PRESETS } from './presets';

const Ic = ({ d, size = 20, children, ...p }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...p}>
    {d ? <path d={d}/> : children}
  </svg>
);
const I = {
  box: <Ic><path d="M12 3 3 7.5v9L12 21l9-4.5v-9L12 3z"/><path d="m3 7.5 9 4.5 9-4.5M12 12v9"/></Ic>,
  size: <Ic><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></Ic>,
  square: <Ic><rect x="5" y="5" width="14" height="14" rx="2"/></Ic>,
  target: <Ic><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3" fill="currentColor"/></Ic>,
  layers: <Ic><path d="m12 3 9 5-9 5-9-5 9-5z"/><path d="m3 13 9 5 9-5"/></Ic>,
  drop: <Ic><path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/></Ic>,
  text: <Ic><path d="M5 5h14M12 5v14M9 19h6"/></Ic>,
  trash: <Ic><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></Ic>,
  pencil: <Ic><path d="M4 20h4L19 9l-4-4L4 16v4z"/></Ic>,
  eye: <Ic><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></Ic>,
  flip: <Ic><path d="M12 3v18M8 7 3 12l5 5V7zM16 7l5 5-5 5V7z"/></Ic>,
  chevron: <Ic size={16}><path d="m6 9 6 6 6-6"/></Ic>,
  up: <Ic size={16}><path d="m6 15 6-6 6 6"/></Ic>,
  right: <Ic size={16}><path d="m9 6 6 6-6 6"/></Ic>,
  plus: <Ic size={22}><path d="M12 5v14M5 12h14"/></Ic>,
  pulse: <Ic><path d="M3 12h4l2-6 4 12 2-6h6"/></Ic>,
  spark: <Ic><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/></Ic>,
  mountain: <Ic size={30}><path d="m3 19 6-10 4 6 2-3 6 7H3z"/></Ic>,
  camera: <Ic size={30}><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></Ic>,
  sparkBig: <Ic size={30}><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/></Ic>,
  reset: <Ic><path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5"/></Ic>,
  download: <Ic><path d="M12 3v12M7 10l5 5 5-5M4 20h16"/></Ic>,
  share: <Ic size={30}><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/></Ic>,
  print: <Ic size={30}><path d="M6 9V3h12v6M6 18H4v-8h16v8h-2M6 14h12v7H6z"/></Ic>,
  image: <Ic size={30}><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-5-5L5 21"/></Ic>,
  cube30: <Ic size={30}><path d="M12 3 3 7.5v9L12 21l9-4.5v-9L12 3z"/><path d="m3 7.5 9 4.5 9-4.5M12 12v9"/></Ic>,
  gear: <Ic><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/></Ic>,
  arrow: <Ic size={24}><path d="M5 12h14M13 6l6 6-6 6"/></Ic>,
};

const Card = ({ icon, title, right, children, className = '' }) => (
  <section className={'sx-card ' + className}>
    {(icon || title) && <header className="sx-card-h"><span className="sx-card-i">{icon}</span><h3>{title}</h3>{right}</header>}
    {children}
  </section>
);

/* Range input whose purple fill follows the value */
const Range = ({ value, min, max, step = 1, onChange, ...rest }) => (
  <input type="range" className="sx-range" min={min} max={max} step={step} value={value}
    style={{ '--p': ((value - min) / (max - min || 1)) * 100 + '%' }}
    onChange={(e) => onChange(parseFloat(e.target.value))} {...rest}/>
);

const Num = ({ value, onCommit, unit, width }) => {
  const [text, setText] = useState(null);
  const shown = text ?? String(value);
  const commit = () => { const n = parseFloat(text); if (isFinite(n)) onCommit(n); setText(null); };
  return (
    <span className="sx-num" style={width ? { width } : null}>
      <input value={shown} inputMode="decimal" onFocus={(e) => e.target.select()} onChange={(e) => setText(e.target.value)} onBlur={commit}
        onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur(); }}/>
      {unit && <em>{unit}</em>}
    </span>
  );
};

export const Next = ({ label, onClick, icon }) => (
  <button className="sx-next" onClick={onClick}>{icon}<span>{label}</span>{!icon && I.arrow}</button>
);

const PAINTS = ['#C9A06B', '#FFFFFF', '#1A1A1F', '#8B5CF6', '#3B82F6', '#22C55E', '#F97316', '#EF4444'];
const norm = (c) => (c || '').toLowerCase();

const Dots = ({ active, onPick, small }) => {
  const ref = useRef(null);
  return (
    <div className={'sx-dots' + (small ? ' sm' : '')}>
      {PAINTS.map(c => <button key={c} className={norm(active) === norm(c) ? 'on' : ''} style={{ background: c }} onClick={() => onPick(c)} aria-label={c}/>)}
      <button className="rainbow" onClick={() => ref.current?.click()} aria-label="Custom color"/>
      <input ref={ref} type="color" hidden value={/^#[0-9a-f]{6}$/i.test(active || '') ? active : '#ffffff'} onChange={(e) => onPick(e.target.value)}/>
    </div>
  );
};

/* ---------- Build ---------- */
const SPEC = {
  'box-tuck-end': { width: [['panel-back', 'width']], height: [['panel-back', 'height']], depth: ['panel-top', 'panel-bottom', 'panel-left', 'panel-right'].map(n => [n, 'height']) },
  'box-custom': { width: [['panel-custom-root', 'width']], height: [['panel-custom-root', 'height']], depth: ['panel-custom-top', 'panel-custom-bottom', 'panel-custom-left', 'panel-custom-right'].map(n => [n, 'height']) },
  'box-open-tray': { width: [['panel-base', 'width']], depth: [['panel-base', 'height']], height: ['wall-top', 'wall-bottom', 'wall-left', 'wall-right'].map(n => [n, 'height']) },
  'box-mailer': { width: [['mailer-bottom', 'width']], depth: [['mailer-bottom', 'height']], height: ['mailer-back-wall', 'mailer-front-wall', 'mailer-left-wall', 'mailer-right-wall'].map(n => [n, 'height']) },
};
const MIN = 0.25, MAX = 8;
const spec = () => SPEC[configStore.activeBoxTemplateId] || SPEC['box-tuck-end'];
const readDim = (key) => {
  const [node, dim] = spec()[key][0];
  const l = configStore.flattenedLayout[node];
  return l ? (dim === 'width' ? l.w : l.h) : MIN;
};
const writeDim = (key, v) => spec()[key].forEach(([node, dim]) => configStore.updateNodeDimension(node, dim, Math.max(MIN / 2, v)));

const BOXES = [
  ['box-tuck-end', 'Tuck End'],
  ['box-open-tray', 'Open Tray'],
  ['box-mailer', 'Mailer'],
  ['box-custom', 'Custom'],
];
const BoxThumb = ({ id }) => (
  <svg viewBox="0 0 48 40" width="40" height="34">
    <path d="M24 4 6 12v18l18 8 18-8V12L24 4z" fill="#D6A669"/>
    <path d="M24 4 6 12l18 8 18-8L24 4z" fill="#E8BF85"/>
    <path d="M24 20v18l18-8V12L24 20z" fill="#B98748"/>
    {id === 'box-open-tray' && <path d="M24 20 6 12v4l18 8 18-8v-4l-18 8z" fill="#7a5a30" opacity=".55"/>}
    {id === 'box-mailer' && <path d="M6 12l18 8 18-8" stroke="#7a5a30" strokeWidth="1.4" fill="none"/>}
    {id === 'box-custom' && <circle cx="31" cy="24" r="3.5" fill="#2a1a40"/>}
  </svg>
);

const HOLES = [
  ['circle', 'Circle', <Ic size={26}><circle cx="12" cy="12" r="8"/></Ic>],
  ['rectangle', 'Rectangle', <Ic size={26}><rect x="3" y="6" width="18" height="12" rx="2"/></Ic>],
  ['euro-hole', 'Euro', <Ic size={26}><path d="M4 20V9a3 3 0 0 1 3-3h2a3 3 0 0 1 6 0h2a3 3 0 0 1 3 3v11z"/></Ic>],
  ['custom', 'Custom', <Ic size={26}><path d="M4 13c0-4 3-7 8-7s8 3 8 7-3 5-8 5-8-1-8-5z"/></Ic>],
];
const HOLE_NAMES = { circle: 'Circle', rectangle: 'Rectangle', 'euro-hole': 'Euro', custom: 'Custom' };
const round = (v, d = 1) => Math.round(v * 10 ** d) / 10 ** d;

const HoleRow = observer(({ nodeId, hole, layout }) => {
  const set = (u) => configStore.updateHole(nodeId, hole.id, u);
  const unit = configStore.activeUnit;
  const show = (v) => round(configStore.convertToDisplay(v || 0), 2);
  const cap = Math.min(layout.w, layout.h), step = cap / 100;
  const sl = (label, v, min, max, key, k = 1) => (
    <label className="sx-hole-sl"><span>{label}</span>
      <Range value={(v || 0) * k} min={min} max={max} step={step} onChange={(x) => set({ [key]: x / k })}/>
      <b>{show(v * k)} {unit}</b></label>
  );
  return (
    <div className="sx-hole">
      <div className="sx-hole-h"><b>{HOLE_NAMES[hole.type] || 'Cutout'}</b>
        {hole.type === 'custom' && (
          <select value={hole.shapeTemplateId || ''} onChange={(e) => set({ shapeTemplateId: e.target.value })}>
            {Object.values(configStore.templates).filter(t => t.id.startsWith('temp-hole-')).map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>)}
        {hole.type === 'custom' && hole.shapeTemplateId && <button onClick={() => configStore.setEditingTemplateId(hole.shapeTemplateId)}>Edit</button>}
        <button className="del" onClick={() => configStore.removeHole(nodeId, hole.id)} aria-label="Remove cutout">{I.trash}</button>
      </div>
      {hole.type === 'circle' ? sl('Size', hole.radius, step, cap, 'radius', 2) : (<>{sl('Width', hole.width, step, cap, 'width')}{sl('Height', hole.height, step, cap, 'height')}</>)}
      {sl('Left / Right', hole.x, -layout.w / 2, layout.w / 2, 'x')}
      {sl('Up / Down', hole.y, -layout.h / 2, layout.h / 2, 'y')}
    </div>
  );
});

export const BuildTab = observer(() => {
  const [showCuts, setShowCuts] = useState(false);
  const unit = configStore.activeUnit;
  const panels = Object.values(configStore.flattenedLayout).filter(l => l.node.type === 'panel').sort((a, b) => a.node.name.localeCompare(b.node.name, undefined, { numeric: true }));
  const nodeId = configStore.selectedNodeId;
  useEffect(() => { if (!nodeId && panels[0]) configStore.setSelectedNodeId(panels[0].node.id); }, [nodeId, panels.length]);
  const layout = nodeId ? configStore.flattenedLayout[nodeId] : null;
  const rot = layout && Math.abs(layout.rotation) % 180 === 90;
  const shown = (v) => round(configStore.convertToDisplay(v), 1);
  const isRoot = nodeId === configStore.rootNode.id;
  const tid = layout?.node.shapeTemplateId;
  return (
    <>
      <div className="sx-row2">
        <Card icon={I.box} title="Box Type" className="sx-boxtype">
          <div className="sx-tiles">
            {BOXES.map(([id, label]) => (
              <button key={id} className={'sx-tile' + (configStore.activeBoxTemplateId === id ? ' on' : '')} onClick={() => configStore.loadBoxTemplate(id)}>
                <BoxThumb id={id}/><span>{label}</span>
                {configStore.activeBoxTemplateId === id && <i className="sx-check">✓</i>}
              </button>
            ))}
          </div>
        </Card>
        <Card icon={I.size} title="Dimensions" className="sx-dims" right={
          <div className="sx-seg">{['in', 'mm', 'cm'].map(u => <button key={u} className={unit === u ? 'on' : ''} onClick={() => configStore.setUnit(u)}>{u}</button>)}</div>}>
          {['width', 'height', 'depth'].map(k => {
            const v = readDim(k);
            return (
              <div className="sx-dim" key={k}>
                <span>{k[0].toUpperCase() + k.slice(1)}</span>
                <Range value={v} min={MIN} max={MAX} step={0.01} onChange={(x) => writeDim(k, x)}/>
                <Num value={shown(v)} onCommit={(n) => writeDim(k, configStore.convertToInternal(n))}/>
              </div>
            );
          })}
        </Card>
      </div>
      <Card icon={I.square} title="Panels" className="sx-panels">
        <div className="sx-chips">
          {panels.map(({ node }) => (
            <button key={node.id} className={'sx-chip' + (nodeId === node.id ? ' on' : '')} onClick={() => configStore.setSelectedNodeId(node.id)}>{node.name}</button>
          ))}
        </div>
        {layout ? (
          <>
            <div className="sx-fields">
              <label>Width <DimensionInput value={shown(rot ? layout.h : layout.w)} onChange={(v) => configStore.updateNodeDimension(nodeId, rot ? 'height' : 'width', configStore.convertToInternal(v))}/></label>
              <label>Height <DimensionInput value={shown(rot ? layout.w : layout.h)} onChange={(v) => configStore.updateNodeDimension(nodeId, rot ? 'width' : 'height', configStore.convertToInternal(v))}/></label>
              <button className="sx-btn danger" disabled={isRoot} onClick={() => configStore.deleteNode(nodeId)}>{I.trash}<span>Remove panel</span></button>
            </div>
            <div className="sx-fields shape">
              <label>Shape
                <select className="sx-select" value={tid || ''} onChange={(e) => { layout.node.shapeTemplateId = e.target.value || undefined; }}>
                  <option value="">Default Flap</option>
                  {Object.values(configStore.templates).filter(t => !t.id.startsWith('temp-hole-')).map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
              </label>
              <button className="sx-btn" disabled={!tid} onClick={() => configStore.setNodeFlipped(nodeId, !layout.node.flipped)}>{I.flip}<span>Flip</span></button>
              <button className="sx-btn" onClick={() => tid ? configStore.setEditingTemplateId(tid) : configStore.createCustomShapeTemplate(nodeId)}>{I.pencil}<span>Edit shape</span></button>
            </div>
          </>
        ) : <p className="sx-empty">Pick a panel to edit it</p>}
      </Card>
      <Card icon={I.target} title="Cutouts" className="sx-cuts" right={<small>Handle or window</small>}>
        <div className="sx-cut-tiles">
          {HOLES.map(([t, label, icon]) => (
            <button key={t} className="sx-cut" disabled={!nodeId} onClick={() => { configStore.addHole(nodeId, t); setShowCuts(true); }}>{icon}<span>{label}</span></button>
          ))}
          <button className={'sx-cut add' + (showCuts ? ' on' : '')} onClick={() => setShowCuts(s => !s)}>{I.plus}<span>+ Add</span></button>
        </div>
        {showCuts && (nodeId && layout?.node.holes?.length
          ? <div className="sx-holes">{layout.node.holes.map(h => <HoleRow key={h.id} nodeId={nodeId} hole={h} layout={layout}/>)}</div>
          : <p className="sx-empty">No cutouts on this panel yet. Tap a shape above.</p>)}
      </Card>
    </>
  );
});

/* ---------- Brand ---------- */
const THEMES = [
  ['kraft', 'Kraft', '#C9A06B', 'repeating-linear-gradient(45deg,#C9A06B 0 6px,#BE9460 6px 12px)'],
  ['none', 'White', '#FFFFFF', '#F4F4F7'],
  ['none', 'Black', '#1A1A1F', '#1A1A1F'],
  ['dots', 'Pattern', null, 'radial-gradient(#6A24FF 2px,transparent 2.5px) 0 0/10px 10px,#F4F1FF'],
];
const PATTERNS = [['none', 'Solid'], ['kraft', 'Kraft'], ['grid', 'Grid'], ['dots', 'Dots'], ['stripes', 'Stripes']];
const FONTS = [['sans-serif', 'Sans-Serif'], ['serif', 'Serif'], ['monospace', 'Monospace'], ['cursive', 'Cursive'], ['Outfit', 'Outfit'], ['Inter', 'Inter'], ['Impact', 'Impact'], ['Poppins', 'Poppins']];

const Cube = ({ c, dots }) => (
  <svg viewBox="0 0 48 40">
    <polygon points="4,12 24,21 24,38 4,29" fill={c}/>
    <polygon points="44,12 24,21 24,38 44,29" fill={c}/><polygon points="44,12 24,21 24,38 44,29" fill="#000" opacity=".22"/>
    <polygon points="24,3 44,12 24,21 4,12" fill={c}/><polygon points="24,3 44,12 24,21 4,12" fill="#fff" opacity=".18"/>
    {dots && [[24,12],[14,14],[34,14],[12,24],[18,30],[34,26],[30,32]].map(([x,y],i)=><circle key={i} cx={x} cy={y} r="1.8" fill="#6A24FF"/>)}
  </svg>
);
const addText = () => stageActions.addText?.();

export const BrandTab = observer(({ onPickImage }) => {
  const [allThemes, setAllThemes] = useState(false);
  const [allLayers, setAllLayers] = useState(false);
  const color = configStore.rootNode.color;
  const els = configStore.designElements;
  const sel = els.find(e => e.id === configStore.selectedDesignElementId) || null;
  const pick = (id) => { configStore.setSelectedDesignElementId(id); configStore.setSelectedNodeId(null); };
  const remove = (id) => {
    const i = configStore.designElements.findIndex(e => e.id === id);
    if (i >= 0) configStore.designElements.splice(i, 1);
    if (configStore.selectedDesignElementId === id) configStore.setSelectedDesignElementId(null);
  };
  const themeOn = (t) => configStore.activePattern === t[0] && (t[2] === null || norm(color) === norm(t[2]));
  const applyTheme = (t) => { configStore.setActivePattern(t[0]); if (t[2]) configStore.setGlobalBoxColor(t[2]); };
  const visible = allLayers ? els : els.slice(0, 5);
  return (
    <>
      <Card icon={I.layers} title="Material & Theme" right={<button className="sx-see" onClick={() => setAllThemes(a => !a)}>{allThemes ? 'Less' : 'See All'} {I.right}</button>}>
        <div className="sx-themes">
          {THEMES.map(t => (
            <button key={t[1]} className={'sx-theme' + (themeOn(t) ? ' on' : '')} onClick={() => applyTheme(t)}>
              <span className="sw"><Cube c={t[2] || '#F4F1FF'} dots={t[2] === null}/></span><span>{t[1]}</span>{themeOn(t) && <i className="sx-check">✓</i>}
            </button>
          ))}
        </div>
        {allThemes && (
          <div className="sx-chips pat">
            {PATTERNS.map(([k, l]) => <button key={k} className={'sx-chip' + (configStore.activePattern === k ? ' on' : '')} onClick={() => configStore.setActivePattern(k)}>{l}</button>)}
          </div>
        )}
        <h4 className="sx-sub">{I.drop}Paint Color</h4>
        <Dots active={color} onPick={(c) => configStore.setGlobalBoxColor(c)}/>
      </Card>
      <Card icon={I.layers} title="Graphics" right={<button className="sx-see" onClick={() => setAllLayers(a => !a)}>{allLayers ? 'Less' : 'View All'} {I.right}</button>}>
        <div className="sx-gfx">
          {GRAPHIC_PRESETS.map(g => (
            <button key={g.id} className="sx-g" onClick={() => stageActions.addImageSrc?.(g.src, g.id === 'leaf' ? 120 : 150)} title={'Add ' + g.label}><img src={g.src} alt={g.label}/></button>
          ))}
          <button className="sx-g add" onClick={onPickImage} aria-label="Upload image">{I.plus}</button>
        </div>
        {els.length > 0 && (
          <div className="sx-gfx lay">
            <small>Layers</small>
            {visible.map(el => (
              <button key={el.id} className={'sx-g sm' + (configStore.selectedDesignElementId === el.id ? ' on' : '')} onClick={() => pick(el.id)} title={el.type === 'text' ? el.text : 'Image'}>
                {el.type === 'logo' ? <img src={el.src} alt=""/> : <b style={{ color: el.color }}>Aa</b>}
              </button>
            ))}
          </div>
        )}
      </Card>
      <Card icon={I.text} title="Text Editor" className="sx-text" right={
        <span className="sx-te-actions">
          <span className="sx-layer">{sel ? (sel.type === 'text' ? (sel.text || 'Text') : 'Image') : 'No layer'}</span>
          <button disabled={!sel} onClick={() => document.querySelector('.sx-te-text')?.focus()} aria-label="Edit text">{I.pencil}</button>
          <button disabled={!sel} onClick={() => sel && remove(sel.id)} aria-label="Delete layer">{I.trash}</button>
        </span>}>
        <div className="sx-te">
          <div className="sx-te-f">
            {sel?.type === 'text' ? (
              <>
                <label>Text <input className="sx-te-text sx-in" value={sel.text || ''} onChange={(e) => { sel.text = e.target.value; }}/></label>
                <label>Font <select className="sx-select" value={sel.fontFamily || 'sans-serif'} onChange={(e) => { sel.fontFamily = e.target.value; }}>{FONTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
                <label>Size <Range value={sel.fontSize || 24} min={8} max={120} onChange={(v) => { sel.fontSize = v; }}/><Num value={sel.fontSize || 24} onCommit={(n) => { sel.fontSize = Math.min(120, Math.max(8, Math.round(n))); }} width="46px"/></label>
                <label>Color <Dots small active={sel.color} onPick={(c) => { sel.color = c; }}/></label>
              </>
            ) : sel ? (
              <>
                <label>Width <Range value={sel.width || 100} min={10} max={600} onChange={(v) => { const r = (sel.height || 100) / (sel.width || 100); sel.width = v; sel.height = v * r; }}/><Num value={Math.round(sel.width || 100)} onCommit={(n) => { const r = (sel.height || 100) / (sel.width || 100); sel.width = Math.max(10, n); sel.height = sel.width * r; }} width="46px"/></label>
              </>
            ) : <p className="sx-empty">Add text or pick a layer to edit it</p>}
            {sel && <label>Rotation <Range value={Math.round(((sel.rotation || 0) % 360 + 360) % 360)} min={0} max={360} onChange={(v) => { sel.rotation = v; }}/><Num value={Math.round(((sel.rotation || 0) % 360 + 360) % 360)} unit="°" onCommit={(n) => { sel.rotation = ((Math.round(n) % 360) + 360) % 360; }} width="52px"/></label>}
          </div>
          <div className="sx-te-add"><button className="sx-btn accent" onClick={addText}>{I.plus}<span>Add text / logo</span></button></div>
        </div>
      </Card>
    </>
  );
});

/* ---------- Motion ---------- */
const STAGES = [0, 0.25, 0.5, 0.75, 1];
/* t: 0 = closed box, 1 = fully unfolded */
const FoldThumb = ({ t }) => {
  const lift = 14 * t;
  return (
    <svg viewBox="0 0 40 40" width="34" height="34">
      <path d="M8 18v14l12 6 12-6V18l-12 6-12-6z" fill="#D6A669"/>
      <path d="M20 24v14l12-6V18l-12 6z" fill="#B98748"/>
      <path d={`M8 18 L20 24 L32 18 L20 12 z`} fill="#E8BF85" opacity={1 - t}/>
      <path d={`M8 18 L20 24 L${8 - 6 * t} ${18 - lift} L${6 - 6 * t} ${14 - lift} z`} fill="#E8BF85" opacity={t}/>
      <path d={`M32 18 L20 24 L${32 + 6 * t} ${18 - lift} L${34 + 6 * t} ${14 - lift} z`} fill="#C99A5E" opacity={t}/>
    </svg>
  );
};

export const MotionTab = observer(() => {
  const [open, setOpen] = useState(true);
  const [pro, setPro] = useState(false);
  const p = configStore.unfoldProgress;
  const set = (v) => configStore.setUnfoldProgress(v);
  const near = STAGES.reduce((b, s) => Math.abs(s - p) < Math.abs(b - p) ? s : b, 0);
  return (
    <>
      <Card icon={I.pulse} title="Motion Settings" right={<button className="sx-sq" onClick={() => setOpen(o => !o)} aria-label="Collapse">{open ? I.up : I.chevron}</button>}>
        {open && (
          <div className="sx-motion">
            <div className="sx-mrow"><b>Folding Progress</b><span>{Math.round(p * 100)}%</span></div>
            <Range value={p} min={0} max={1} step={0.01} onChange={set}/>
            <div className="sx-strip">
              {STAGES.map(s => (
                <button key={s} className={near === s ? 'on' : ''} onClick={() => set(s)} aria-label={`${s * 100}%`}><FoldThumb t={s}/></button>
              ))}
            </div>
            <Range value={p} min={0} max={1} step={0.01} onChange={set}/>
            <div className="sx-ticks"><span>0</span><span>1</span></div>
          </div>
        )}
      </Card>
      <Card className="sx-pro">
        <button className="sx-pro-b" onClick={() => setPro(x => !x)}><span>Advanced Timeline</span><em>Pro</em>{pro ? I.chevron : I.right}</button>
        {pro && <div className="sx-pro-body"><AnglesTimelineEditor/><MasterTimelineEditor/></div>}
      </Card>
    </>
  );
});

/* ---------- Appearance ---------- */
const FINISHES = [['Matte', 1.0, 0.0], ['Glossy', 0.2, 0.05], ['Satin', 0.55, 0.05], ['Metallic', 0.25, 0.85]];
const BGS = ['#ffffff', '#0b0b20', '#1e1548', '#c9a06b', '#3b82f6', '#22c55e', '#f97316', 'transparent'];
const ViewThumb = ({ k }) => (
  <svg viewBox="0 0 48 40" width="46" height="38">
    {k === 'top' && <><path d="M6 10h36v8H6z" fill="#E8BF85"/><path d="M6 18h36v14H6z" fill="#D6A669"/></>}
    {k === 'front' && <path d="M10 6h28v28H10z" fill="#D6A669"/>}
    {k === 'side' && <><path d="M14 6h20v28H14z" fill="#C99A5E"/><path d="M14 6h5v28h-5z" fill="#B98748"/></>}
    {k === 'iso' && <><path d="M24 4 6 12v18l18 8 18-8V12L24 4z" fill="#D6A669"/><path d="M24 4 6 12l18 8 18-8L24 4z" fill="#E8BF85"/><path d="M24 20v18l18-8V12L24 20z" fill="#B98748"/></>}
  </svg>
);
const snapCamera = (view) => {
  const viewer = configStore.viewerInstance;
  const plugin = viewer?.getPlugin(OrbitControlsPlugin);
  if (!plugin) return;
  if (view === 'reset') plugin.resetView(); else plugin.setView(view);
};
const BASE_FOV = viewerStore.cameraFov;
const applyFov = (v) => {
  viewerStore.setCameraFov(v);
  const cam = configStore.viewerInstance?.camera;
  if (cam) { cam.fov = v; cam.updateProjectionMatrix(); }
};

export const AppearanceTab = observer(() => {
  const [tab, setTab] = useState('camera');
  const [view, setView] = useState('reset');
  const zoom = Math.round((BASE_FOV / viewerStore.cameraFov) * 100);
  let body;
  if (tab === 'effects') {
    body = (
      <>
        <h4 className="sx-sub">Finish</h4>
        <div className="sx-chips">{FINISHES.map(([l, r, m]) => (
          <button key={l} className={'sx-chip' + (viewerStore.selectedMaterialRoughness === r && viewerStore.selectedMaterialMetalness === m ? ' on' : '')}
            onClick={() => { viewerStore.setSelectedMaterialRoughness(r); viewerStore.setSelectedMaterialMetalness(m); }}>{l}</button>))}</div>
        <label className="sx-ap-sl">Roughness <Range value={viewerStore.selectedMaterialRoughness} min={0} max={1} step={0.05} onChange={(v) => viewerStore.setSelectedMaterialRoughness(v)}/></label>
        <label className="sx-ap-sl">Metallic <Range value={viewerStore.selectedMaterialMetalness} min={0} max={1} step={0.05} onChange={(v) => viewerStore.setSelectedMaterialMetalness(v)}/></label>
        <AdvancedShadersCard/>
      </>
    );
  } else if (tab === 'environment') {
    body = (
      <>
        <label className="sx-ap-sl">Brightness <Range value={viewerStore.lightIntensity} min={0.5} max={4} step={0.1} onChange={(v) => viewerStore.setLightIntensity(v)}/></label>
        <label className="sx-ap-sl">Soft light <Range value={viewerStore.envIntensity} min={0} max={3} step={0.1} onChange={(v) => viewerStore.setEnvIntensity(v)}/></label>
        <label className="sx-ap-sl">Light direction <Range value={Math.round((viewerStore.envRotation * 180) / Math.PI)} min={0} max={360} step={5} onChange={(v) => viewerStore.setEnvRotation((v * Math.PI) / 180)}/></label>
        <h4 className="sx-sub">Background</h4>
        <div className="sx-dots">{BGS.map(c => <button key={c} className={viewerStore.backgroundColor === c ? 'on' : ''} style={{ background: c === 'transparent' ? 'repeating-conic-gradient(#555 0 25%,#888 0 50%) 0 0/10px 10px' : c }} onClick={() => viewerStore.setBackgroundColor(c)} aria-label={c}/>)}</div>
        <label className="sx-sw"><span>Floor grid</span><input type="checkbox" checked={viewerStore.showGrid} onChange={(e) => viewerStore.setShowGrid(e.target.checked)}/></label>
      </>
    );
  } else {
    body = (
      <>
        <h4 className="sx-sub">Camera views</h4>
        <div className="sx-views">
          {[['Y', 'Top', 'top'], ['Z', 'Front', 'front'], ['X', 'Side', 'side'], ['reset', '3D', 'iso']].map(([v, l, k]) => (
            <button key={v} className={'sx-vw' + (view === v ? ' on' : '')} onClick={() => { setView(v); snapCamera(v); }}>
              <ViewThumb k={k}/><span>{l}</span>{view === v && <i className="sx-check">✓</i>}
            </button>
          ))}
        </div>
        <h4 className="sx-sub">Zoom</h4>
        <div className="sx-zoom">
          <Range value={zoom} min={50} max={200} onChange={(z) => applyFov(Math.min(120, Math.max(10, BASE_FOV / (z / 100))))}/>
          <span className="sx-pct">{zoom}%</span>
        </div>
        <button className="sx-btn wide" onClick={() => { applyFov(BASE_FOV); snapCamera('reset'); setView('reset'); }}>{I.reset}<span>Reset view</span></button>
      </>
    );
  }
  return (
    <Card icon={I.spark} title="Appearance" className="sx-ap">
      <div className="sx-aptabs">
        {[['effects', 'Effects', I.sparkBig], ['environment', 'Environment', I.mountain], ['camera', 'Camera', I.camera]].map(([k, l, ic]) => (
          <button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{ic}<span>{l}</span></button>
        ))}
      </div>
      <div className="sx-apbody">{body}</div>
    </Card>
  );
});

/* ---------- Export ---------- */
const OPTIONS = [['model', 'Download 3D Model', I.cube30], ['share', 'Share Link', I.share], ['print', 'Print Ready', I.print], ['image', 'Export Image', I.image]];
const FORMATS = ['GLB', 'USDZ', 'GLTF', 'OBJ'];
const QUALITY = ['High', 'Medium', 'Low'];

export const runExport = (opt, flash) => {
  if (opt === 'model') configStore.export3DGLTF();
  else if (opt === 'image') configStore.export3DSnapshot();
  else if (opt === 'print') configStore.exportDielineToSVG();
  else if (opt === 'share') {
    navigator.clipboard?.writeText(window.location.href).then(() => flash?.('Link copied'), () => flash?.('Could not copy'));
  }
};
export const EXPORT_LABEL = { model: 'Download 3D Model', share: 'Copy Share Link', print: 'Download Print File', image: 'Export Image' };

export const ExportTab = ({ opt, setOpt, fmt, setFmt, quality, setQuality }) => {
  const [open, setOpen] = useState(true);
  return (
    <>
      <Card icon={I.download} title="Export Options" className="sx-expo">
        <p className="sx-hint2">Choose how you want to export</p>
        <div className="sx-opts">
          {OPTIONS.map(([k, l, ic]) => (
            <button key={k} className={'sx-opt' + (opt === k ? ' on' : '')} onClick={() => setOpt(k)}>{ic}<span>{l}</span>{opt === k && <i className="sx-check">✓</i>}</button>
          ))}
        </div>
      </Card>
      <Card icon={I.gear} title="File Settings" right={<button className="sx-sq plain" onClick={() => setOpen(o => !o)} aria-label="Toggle">{open ? I.up : I.chevron}</button>}>
        {open && (
          <div className="sx-fs">
            <div><span>Format</span><div className="sx-pills">{FORMATS.map(f => <button key={f} className={fmt === f ? 'on' : ''} onClick={() => setFmt(f)}>{f}</button>)}</div></div>
            <div><span>Quality</span><div className="sx-pills">{QUALITY.map(q => <button key={q} className={quality === q ? 'on' : ''} onClick={() => setQuality(q)}>{q}</button>)}</div></div>
          </div>
        )}
      </Card>
    </>
  );
};

export { I as icons };
