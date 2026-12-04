/* Style / Design / Finish step bodies in the card layout from the approved mockup.
 * Every control calls the same store action the original tabs use; the original
 * tabs stay available under "More options" so no function is lost. */
import { useState } from 'react';
import { observer } from 'mobx-react-lite';
import { viewerStore } from '@trikomi/core';
import { configStore } from '../store/ConfigStore';
import { AnglesTimelineEditor, CutoutEditorCard, DimensionInput, MasterTimelineEditor } from '../components/tabs/StructureTab';
import { ActiveLayersCard, SelectedLayerEditorCard } from '../components/tabs/AppearanceTab';
import { AdvancedShadersCard, CameraViewportsCard, ViewportBackgroundsCard } from '../components/tabs/RenderTab';
import { ImageIcon, TextIcon } from './Icons';
import { CustomThumb, MailerThumb, OpenTrayThumb, TuckEndThumb } from './ShapeThumbs';

const I = (p) => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" {...p}/>
);
export const StyleIcon = () => <I><path d="M12 3 3 8l9 5 9-5-9-5z"/><path d="m3 13 9 5 9-5"/></I>;
export const DesignIcon = () => <I><path d="M12 3a9 9 0 1 0 0 18c1.4 0 2-1 1.6-2-.5-1.2.2-2.5 1.6-2.5H17a4 4 0 0 0 4-4C21 6.6 17 3 12 3z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10.5" cy="7.5" r="1"/><circle cx="15" cy="7.5" r="1"/></I>;
export const FinishIcon = () => <I><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 16v4M17 18h4"/></I>;
const BulbIcon = () => <I width="18" height="18"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/></I>;
const Chevron = ({ open }) => <I width="18" height="18" style={{ transform: open ? 'rotate(180deg)' : 'none' }}><path d="m6 9 6 6 6-6"/></I>;

const HOLES = [
  { type: 'circle', label: 'Circle', icon: <I><circle cx="12" cy="12" r="7"/></I> },
  { type: 'rectangle', label: 'Rect', icon: <I><rect x="5" y="5" width="14" height="14" rx="2"/></I> },
  { type: 'euro-hole', label: 'Euro', icon: <I><rect x="4" y="8" width="16" height="8" rx="3"/><path d="M8 12h8"/></I> },
  { type: 'custom', label: 'Custom', icon: <I><path d="M12 5v14M5 12h14"/></I> },
];
const THUMBS = { 'box-tuck-end': TuckEndThumb, 'box-open-tray': OpenTrayThumb, 'box-mailer': MailerThumb, 'box-custom': CustomThumb };

function Pills({ items, value, onChange }) {
  return (
    <div className="sp-pills">
      {items.map(([k, label]) => (
        <span key={k} className={'sp-pill' + (value === k ? ' active' : '')} onClick={() => onChange(k)}>{label}</span>
      ))}
    </div>
  );
}

function Slide({ label, left, right, ...rest }) {
  return (
    <div className="sp-slide">
      <div className="sp-slide-top"><span>{label}</span></div>
      <input type="range" {...rest}/>
      {left && <div className="sp-slide-ends"><span>{left}</span><span>{right}</span></div>}
    </div>
  );
}

function Switch({ label, checked, onChange }) {
  return (
    <div className="sp-field"><span>{label}</span>
      <label className="toggle-switch"><input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)}/><span className="toggle-slider"></span></label>
    </div>
  );
}

/* Step 2 - Style: Size | Holes | Fold. Angles per panel, timeline, shape style,
 * flip, hole editor and delete live in "Pro settings" (the original cards). */
export const StylePanel = observer(() => {
  const [tab, setTab] = useState('size');
  const nodeId = configStore.selectedNodeId;
  const layout = nodeId ? configStore.flattenedLayout[nodeId] : null;
  const Thumb = THUMBS[configStore.activeBoxTemplateId] || MailerThumb;
  let body;
  if (tab === 'size') {
    if (!layout) body = <div className="sp-empty">Tap a panel on the box to edit it</div>;
    else {
      const rot = Math.abs(layout.rotation) % 180 === 90;
      const dw = Math.round(configStore.convertToDisplay(rot ? layout.h : layout.w) * 10) / 10;
      const dh = Math.round(configStore.convertToDisplay(rot ? layout.w : layout.h) * 10) / 10;
      const setW = (v) => configStore.updateNodeDimension(nodeId, rot ? 'height' : 'width', configStore.convertToInternal(v));
      const setH = (v) => configStore.updateNodeDimension(nodeId, rot ? 'width' : 'height', configStore.convertToInternal(v));
      body = (
        <div className="sp-row">
          <div className="sp-thumb"><Thumb/></div>
          <div className="sp-col">
            <div className="sp-title">{layout.node.name}</div>
            <div className="sp-field"><span>Width</span><DimensionInput value={dw} onChange={setW}/></div>
            <div className="sp-field"><span>Height</span><DimensionInput value={dh} onChange={setH}/></div>
            <div className="sp-field"><span>Color</span>
              <input type="color" className="sp-color" value={layout.node.color || '#ffffff'} onChange={(e) => configStore.setNodeColor(nodeId, e.target.value)}/>
            </div>
          </div>
        </div>
      );
      if (nodeId !== configStore.rootNode.id) {
        const tid = layout.node.shapeTemplateId;
        body = (
          <>
            {body}
            <div className="sp-divider"/>
            <div className="sp-field"><span>Shape style</span>
              <span className="sp-inline">
                <select className="sp-select" value={tid || ''} onChange={(e) => { layout.node.shapeTemplateId = e.target.value || undefined; }}>
                  <option value="">Default Flap</option>
                  {Object.values(configStore.templates).filter(t => !t.id.startsWith('temp-hole-')).map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
                <button className="sp-mini" title="Create Custom Shape" onClick={() => configStore.createCustomShapeTemplate(nodeId)}>+</button>
              </span>
            </div>
            {tid && <Switch label="Flip style" checked={!!layout.node.flipped} onChange={(v) => configStore.setNodeFlipped(nodeId, v)}/>}
            <div className="sp-tiles two">
              {tid && <button className="sp-tile wide" onClick={() => configStore.setEditingTemplateId(tid)}><span>Edit shape</span></button>}
              <button className="sp-tile wide" onClick={() => configStore.deleteNode(nodeId)}><span>Remove panel</span></button>
            </div>
          </>
        );
      }
    }
  } else if (tab === 'holes') {
    const n = layout?.node.holes?.length || 0;
    body = (
      <>
        <div className="sp-tiles four">
          {HOLES.map(h => (
            <button key={h.type} className="sp-tile" disabled={!nodeId} onClick={() => configStore.addHole(nodeId, h.type)}>
              {h.icon}<span>{h.label}</span>
            </button>
          ))}
        </div>
        {nodeId ? <div className="sp-nocard sp-hide-first"><CutoutEditorCard/></div> : <div className="sp-empty">Tap a panel on the box first</div>}
      </>
    );
  } else if (tab === 'fold') {
    body = (
      <>
        <Slide label="Fold" left="Flat" right="Folded" min="0" max="1" step="0.01" value={1 - configStore.unfoldProgress} onChange={(e) => configStore.setUnfoldProgress(1 - parseFloat(e.target.value))}/>
        <MasterTimelineEditor/>
      </>
    );
  } else {
    body = <AnglesTimelineEditor/>;
  }
  return (
    <>
      <Pills items={[['size', 'Size'], ['holes', 'Holes'], ['fold', 'Fold'], ['angles', 'Angles']]} value={tab} onChange={setTab}/>
      <div className="sp-card">{body}</div>
    </>
  );
});

const THEMES = [
  { id: 'kraft', label: 'Kraft', bg: 'repeating-linear-gradient(45deg,#C9A06B 0 6px,#BE9460 6px 12px)' },
  { id: 'none', label: 'Solid', bg: null },
  { id: 'grid', label: 'Grid', bg: 'linear-gradient(#2B3A8A 1px,transparent 1px) 0 0/10px 10px,linear-gradient(90deg,#2B3A8A 1px,transparent 1px) 0 0/10px 10px,#E9EEFF' },
  { id: 'dots', label: 'Dots', bg: 'radial-gradient(#6A24FF 2px,transparent 2.5px) 0 0/10px 10px,#F4F1FF' },
  { id: 'stripes', label: 'Stripes', bg: 'repeating-linear-gradient(45deg,#6A24FF 0 5px,#EEE9FF 5px 10px)' },
];


/* Step 3 - Design: Look | Add. Layer list and the text/image layer editor sit in Pro settings. */
export const DesignPanel = observer(({ onAddText, onAddImage }) => {
  const [tab, setTab] = useState('look');
  const n = configStore.designElements.length;
  return (
    <>
      <Pills items={[['look', 'Look'], ['add', 'Add']]} value={tab} onChange={setTab}/>
      <div className="sp-card">
        {tab === 'look' ? (
          <>
            <div className="sp-themes">
              {THEMES.map(t => (
                <div key={t.id} className={'sp-theme' + (configStore.activePattern === t.id ? ' active' : '')} onClick={() => configStore.setActivePattern(t.id)}>
                  <span className="sp-swatch" style={{ background: t.bg || configStore.rootNode.color || '#fff' }}/>
                  <span>{t.label}</span>
                </div>
              ))}
            </div>
            <div className="sp-field"><span>Box color</span>
              <input type="color" className="sp-color" value={configStore.rootNode.color || '#ffffff'} onChange={(e) => configStore.setGlobalBoxColor(e.target.value)}/>
            </div>
          </>
        ) : (
          <>
            <div className="sp-tiles two">
              <button className="sp-tile wide" onClick={onAddText}><TextIcon/><span>Text</span></button>
              <button className="sp-tile wide" onClick={onAddImage}><ImageIcon/><span>Image</span></button>
            </div>
            <div className="sp-empty">{n} layer{n === 1 ? '' : 's'} on the box</div>
            <ActiveLayersCard/>
            <SelectedLayerEditorCard/>
          </>
        )}
      </div>
    </>
  );
});

const FINISHES = [
  { label: 'Matte', r: 1.0, m: 0.0, bg: 'radial-gradient(circle at 35% 30%,#fff,#B9B6C9 55%,#6D6A80)' },
  { label: 'Glossy', r: 0.2, m: 0.05, bg: 'radial-gradient(circle at 35% 30%,#fff,#8F8CA6 40%,#2A2840)' },
  { label: 'Satin', r: 0.55, m: 0.05, bg: 'radial-gradient(circle at 35% 30%,#F4F2FF,#A9A6BD 50%,#4A4862)' },
  { label: 'Metallic', r: 0.25, m: 0.85, bg: 'radial-gradient(circle at 35% 30%,#fff,#9A9BB0 35%,#1B1B2B)' },
];


/* Step 4 - Finish: Light | Finish | View. Shaders, backgrounds, camera views sit in Pro settings. */
export const FinishPanel = observer(() => {
  const [tab, setTab] = useState('light');
  const [picked, setPicked] = useState(null);
  let body;
  if (tab === 'light') {
    body = (
      <>
        <Slide label="Brightness" min="0.5" max="4" step="0.1" value={viewerStore.lightIntensity} onChange={(e) => viewerStore.setLightIntensity(parseFloat(e.target.value))}/>
        <Slide label="Soft light" min="0" max="3" step="0.1" value={viewerStore.envIntensity} onChange={(e) => viewerStore.setEnvIntensity(parseFloat(e.target.value))}/>
        <Slide label="Light direction" min="0" max="360" step="5" value={Math.round((viewerStore.envRotation * 180) / Math.PI)} onChange={(e) => viewerStore.setEnvRotation((parseFloat(e.target.value) * Math.PI) / 180)}/>
      </>
    );
  } else if (tab === 'finish') {
    body = (
      <>
        <div className="sp-tiles four">
          {FINISHES.map(f => {
            const on = picked ? picked === f.label : (viewerStore.selectedMaterialRoughness === f.r && viewerStore.selectedMaterialMetalness === f.m);
            return (
              <button key={f.label} className={'sp-tile' + (on ? ' active' : '')} onClick={() => { setPicked(f.label); viewerStore.setSelectedMaterialRoughness(f.r); viewerStore.setSelectedMaterialMetalness(f.m); }}>
                <span className="sp-ball" style={{ background: f.bg }}/><span>{f.label}</span>
              </button>
            );
          })}
        </div>
        <Slide label="Roughness" min="0" max="1" step="0.05" value={viewerStore.selectedMaterialRoughness} onChange={(e) => viewerStore.setSelectedMaterialRoughness(parseFloat(e.target.value))}/>
        <Slide label="Metallic" min="0" max="1" step="0.05" value={viewerStore.selectedMaterialMetalness} onChange={(e) => viewerStore.setSelectedMaterialMetalness(parseFloat(e.target.value))}/>
        <AdvancedShadersCard/>
      </>
    );
  } else {
    body = (
      <>
        <Switch label="Auto-rotate" checked={viewerStore.autoRotate} onChange={(v) => viewerStore.setAutoRotate(v)}/>
        <Switch label="Floor grid" checked={viewerStore.showGrid} onChange={(v) => viewerStore.setShowGrid(v)}/>
        <Slide label="Zoom lens (field of view)" min="20" max="90" step="1" value={viewerStore.cameraFov} onChange={(e) => {
          const v = parseInt(e.target.value);
          viewerStore.setCameraFov(v);
          const viewer = configStore.viewerInstance;
          if (viewer && viewer.camera) { viewer.camera.fov = v; viewer.camera.updateProjectionMatrix(); }
        }}/>
        <ViewportBackgroundsCard/>
        <CameraViewportsCard/>
      </>
    );
  }
  return (
    <>
      <Pills items={[['light', 'Light'], ['finish', 'Finish'], ['view', 'View']]} value={tab} onChange={setTab}/>
      <div className="sp-card">{body}</div>
    </>
  );
});
