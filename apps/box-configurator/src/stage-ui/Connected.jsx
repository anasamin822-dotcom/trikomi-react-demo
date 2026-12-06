/* Stage UI wired to the configurator's existing store and handlers. */
import { useEffect, useRef, useState } from 'react';
import { observer } from 'mobx-react-lite';
import { viewerStore } from '@trikomi/core';
import { configStore } from '../store/ConfigStore';
import { stageActions } from './actions';
import { GRAPHIC_PRESETS } from './presets';
import { BrandPill } from './BrandPill';
import { DielinePanel } from './DielinePanel';
import { ExpandIcon, HomeIcon, MinusIcon, PlusIcon, CubeIcon } from './Icons';
import { AppearanceTab, BrandTab, BuildTab, EXPORT_LABEL, ExportTab, MotionTab, Next, icons, runExport } from './Tabs';

const NAV = [
  ['build', 'Build', icons.box],
  ['brand', 'Brand', <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12V4h8l10 10-8 8L3 12z"/><circle cx="7.5" cy="8.5" r="1.3"/></svg>],
  ['motion', 'Motion', <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"><path d="M7 4v16l13-8L7 4z"/></svg>],
  ['appearance', 'Appearance', icons.spark],
  ['export', 'Export', icons.download],
];
const HINTS = {
  build: 'Choose a box style and customize its size & color.',
  brand: 'Add your brand elements to make it unique.',
  export: 'Download or share your customized box.',
};
const VIEWS = [
  ['3d', '3D View', <CubeIcon size={18} color="currentColor" strokeWidth={1.8}/>],
  ['2d', '2D View', <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>],
  ['split', 'Split View', <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M12 4v16"/></svg>],
];

export const ConnectedStageUI = observer(() => {
  const view = configStore.viewMode;
  const [tab, setTab] = useState('build');
  const [opt, setOpt] = useState('model');
  const [fmt, setFmt] = useState('GLB');
  const [quality, setQuality] = useState('High');
  const [toast, setToast] = useState('');
  const [ctrlOpen, setCtrlOpen] = useState(() => typeof window === 'undefined' || window.innerWidth > 900);
  const fileRef = useRef(null);
  const paneRef = useRef(null);

  useEffect(() => { configStore.setUnit('mm'); }, []);
  /* Starter branding so the box does not open blank (real layers: edit or delete them). */
  useEffect(() => {
    if (window.__sxSeeded || configStore.designElements.length) return;
    window.__sxSeeded = true;
    setTimeout(() => {
      const p1 = Object.values(configStore.flattenedLayout).find(l => l.node.name === 'Panel 1');
      if (!p1) return;
      const K = 200, pw = p1.w * K, ph = p1.h * K;
      const cx = p1.x, cy = p1.y - ph / 2, lw = Math.round(pw * 0.45);
      stageActions.addImageSrc?.(GRAPHIC_PRESETS[0].src, lw);
      setTimeout(() => {
        const lh = lw;
        const last = configStore.designElements[configStore.designElements.length - 1];
        if (last) { last.x = cx - lw / 2; last.y = cy - lh * 0.75; }
        configStore.designElements.push({ id: 'seed-text', type: 'text', text: 'YOUR BRAND', x: cx - pw * 0.36, y: cy + lh * 0.45, scale: 1, color: '#3b2a1a', fontSize: Math.round(pw * 0.16), fontFamily: 'Poppins', rotation: 0 });
        configStore.setSelectedDesignElementId(null);
        configStore.setActivePattern('kraft'); configStore.setGlobalBoxColor('#C9A06B');
      }, 400);
    }, 900);
  }, []);
  /* Open on the closed box, centred in the pane (progress 0 = folded). */
  useEffect(() => {
    configStore.setUnfoldProgress(0);
    viewerStore.setShowGrid(false);
    const t = setTimeout(() => stageActions.recenter3d?.(), 400);
    return () => clearTimeout(t);
  }, [configStore.activeBoxTemplateId, view]);

  /* The canvases live in .main-content: pin it to the viewport pane so both stay one box. */
  useEffect(() => {
    const root = document.querySelector('.app-container');
    root?.classList.remove('sx-v-3d', 'sx-v-2d', 'sx-v-split');
    root?.classList.add('sx-v-' + view);
    let last = '';
    const place = () => {
      const el = paneRef.current;
      if (!root || !el) return;
      const r = el.getBoundingClientRect();
      const key = [r.left, r.top, r.width, r.height].join();
      if (key === last) return;
      last = key;
      root.style.setProperty('--vp-l', r.left + 'px');
      root.style.setProperty('--vp-t', r.top + 'px');
      root.style.setProperty('--vp-w', r.width + 'px');
      root.style.setProperty('--vp-h', r.height + 'px');
      window.dispatchEvent(new Event('resize'));
      setTimeout(() => window.dispatchEvent(new Event('resize')), 120);
    };
    place();
    const ro = new ResizeObserver(place);
    if (paneRef.current) ro.observe(paneRef.current);
    window.addEventListener('resize', place);
    return () => { ro.disconnect(); window.removeEventListener('resize', place); };
  }, [view]);

  const flash = (t) => { setToast(t); setTimeout(() => setToast(''), 1800); };
  const idx = NAV.findIndex(n => n[0] === tab);
  const next = NAV[idx + 1];

  const zoom = (f, d) => {
    if (view !== '3d') (d === 'in' ? stageActions.zoomIn2d : stageActions.zoomOut2d)?.();
    if (view !== '2d') stageActions.zoom3d?.(f);
  };
  const fit = () => { if (view !== '3d') stageActions.recenter2d?.(); if (view !== '2d') stageActions.recenter3d?.(); };
  const fullscreen = () => { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen?.(); };
  const tools = [
    ['Home', <HomeIcon size={20}/>, () => configStore.setLandingPageOpen(true)],
    ['Zoom in', <PlusIcon size={20}/>, () => zoom(0.8, 'in')],
    ['Zoom out', <MinusIcon size={20}/>, () => zoom(1.2, 'out')],
    ['Floor grid', <CubeIcon size={20} strokeWidth={1.8}/>, () => viewerStore.setShowGrid(!viewerStore.showGrid)],
    ['Fit to screen', <ExpandIcon size={20}/>, fit],
  ];

  return (
    <div className={'sx sx-' + view + (ctrlOpen ? '' : ' sx-closed')}>
      <div className="sx-brand"><BrandPill name="Trikomi" sub="Packaging Studio"/></div>
      <nav className="sx-nav">
        {NAV.map(([k, label, icon]) => (
          <button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{icon}<span>{label}</span></button>
        ))}
      </nav>

      {view === '3d' && <aside className="sx-dl"><DielinePanel onExpand={() => configStore.setViewMode('2d')} onDownload={() => configStore.exportDielineToSVG()}/></aside>}

      <div className="sx-rail">
        {tools.map(([label, icon, fn]) => <button key={label} title={label} aria-label={label} onClick={fn}>{icon}</button>)}
      </div>

      <div className="sx-vtoggle">
        {VIEWS.map(([k, l, ic]) => <button key={k} className={view === k ? 'on' : ''} onClick={() => configStore.setViewMode(k)}>{ic}<span>{l}</span></button>)}
      </div>

      <div className="sx-vp" ref={paneRef}>
        <div className="sx-vbar">
          {view !== '2d' && (
            <label className="sx-rot">{icons.reset}<span>Auto Rotate</span>
              <input type="checkbox" checked={viewerStore.autoRotate} onChange={(e) => viewerStore.setAutoRotate(e.target.checked)}/><i/>
            </label>
          )}
          {HINTS[tab] && <div className="sx-hint"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/></svg><span>{HINTS[tab]}</span></div>}
          <span className="sx-sp"/>
        </div>
        <div className="sx-vtools">
          <button className="sx-full" title="Full screen" aria-label="Full screen" onClick={fullscreen}><ExpandIcon size={18}/></button>
          <button className={'sx-rb' + (configStore.showMeasurements ? '' : ' off')} title="Show measurements" aria-label="Show measurements" onClick={() => configStore.setShowMeasurements(!configStore.showMeasurements)}>{icons.eye}</button>
          <button className="sx-rb" title="Save snapshot" aria-label="Save snapshot" onClick={() => configStore.export3DSnapshot()}>
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>
          </button>
        </div>
      </div>

      <button className="sx-ctoggle" aria-label={ctrlOpen ? 'Hide controls' : 'Show controls'} title={ctrlOpen ? 'Hide controls' : 'Show controls'} onClick={() => setCtrlOpen(!ctrlOpen)}>
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d={ctrlOpen ? 'M6 9l6 6 6-6' : 'M18 15l-6-6-6 6'}/></svg>
      </button>
      <aside className="sx-ctrl">
        <div className="sx-scroll">
          {tab === 'build' && <BuildTab/>}
          {tab === 'brand' && <BrandTab onPickImage={() => fileRef.current?.click()}/>}
          {tab === 'motion' && <MotionTab/>}
          {tab === 'appearance' && <AppearanceTab/>}
          {tab === 'export' && <ExportTab {...{ opt, setOpt, fmt, setFmt, quality, setQuality }}/>}
        </div>
        {tab === 'export'
          ? <Next label={EXPORT_LABEL[opt]} icon={icons.download} onClick={() => runExport(opt, flash)}/>
          : <Next label={`Next: ${next[1]}`} onClick={() => setTab(next[0])}/>}
      </aside>
      {toast && <div className="sx-toast">{toast}</div>}
      <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => { stageActions.uploadImage?.(e); e.target.value = ''; }}/>
    </div>
  );
});
