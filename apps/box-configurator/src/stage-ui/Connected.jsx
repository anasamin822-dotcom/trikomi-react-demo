/* StageUI wired to the configurator's existing store and handlers. */
import { useRef, useState, useEffect } from 'react';
import { observer } from 'mobx-react-lite';
import { configStore } from '../store/ConfigStore';
import { viewerStore } from '@trikomi/core';
import { stageActions } from './actions';
import { StageUI } from './App';
import { DesignPanel, DesignIcon, FinishIcon, FinishPanel, StyleIcon, StylePanel } from './StepPanels';
import { CubeIcon, ExpandIcon, HomeIcon, ImageIcon, MinusIcon, PlusIcon, TextIcon } from './Icons';

/* Which panel/dimension each box control edits (same updateNodeDimension the
 * original Structure tab uses). Depth/height edit every panel that carries them. */
const SPEC = {
  'box-tuck-end': { width: [['panel-back', 'width']], height: [['panel-back', 'height']], depth: ['panel-top', 'panel-bottom', 'panel-left', 'panel-right'].map(n => [n, 'height']) },
  'box-custom':   { width: [['panel-custom-root', 'width']], height: [['panel-custom-root', 'height']], depth: ['panel-custom-top', 'panel-custom-bottom', 'panel-custom-left', 'panel-custom-right'].map(n => [n, 'height']) },
  'box-open-tray': { width: [['panel-base', 'width']], depth: [['panel-base', 'height']], height: ['wall-top', 'wall-bottom', 'wall-left', 'wall-right'].map(n => [n, 'height']) },
  'box-mailer':   { width: [['mailer-bottom', 'width']], depth: [['mailer-bottom', 'height']], height: ['mailer-back-wall', 'mailer-front-wall', 'mailer-left-wall', 'mailer-right-wall'].map(n => [n, 'height']) },
};
const MIN = 0.25, MAX = 8; // internal units, slider range

const read = (key) => {
  const spec = SPEC[configStore.activeBoxTemplateId] || SPEC['box-tuck-end'];
  const [node, dim] = spec[key][0];
  const l = configStore.flattenedLayout[node];
  return l ? (dim === 'width' ? l.w : l.h) : MIN;
};
const write = (key, internal) => {
  const spec = SPEC[configStore.activeBoxTemplateId] || SPEC['box-tuck-end'];
  const v = Math.max(MIN / 2, internal);
  spec[key].forEach(([node, dim]) => configStore.updateNodeDimension(node, dim, v));
};

export const ConnectedStageUI = observer(() => {
  const anim = useRef(null);
  const [step, setStep] = useState(1);
  const [panelOpen, setPanelOpen] = useState(true);
  const view = configStore.viewMode;

  useEffect(() => {
    configStore.setUnit('mm');
  }, []);

  /* Steps map onto the original sidebar tabs: Style is Structure (panel settings,
   * cutouts, cloth lining, printing), Design is Appearance, Finish is Render. */
  const goStep = (n) => {
    setStep(n);
  };
  const STEP_INFO = {
    1: ['Choose Box Shape', 'Next: Style'],
    2: ['Choose Style', 'Next: Design'],
    3: ['Add Design', 'Next: Finish'],
    4: ['Finish & Render', 'Export Design'],
  };
  const onNext = () => {
    if (step < 4) goStep(step + 1);
    else (view === '3d' ? configStore.export3DSnapshot() : configStore.exportDielineToSVG());
  };
  const snap = { top: [0, 1, 0.001], front: [0, 0, 1], right: [1, 0, 0] };

  /* Keep the panel toggle glued to the panel's left edge, vertically centred
   * (panel height fits its content, so it moves with the step). */
  useEffect(() => {
    const place = () => {
      const t = document.querySelector('.stage-ui-root .panel-toggle');
      const p = document.querySelector('.stage-ui-root .panel');
      if (!t) return;
      const portrait = window.matchMedia('(max-width: 900px) and (orientation: portrait)').matches;
      if (!panelOpen || portrait || !p) { t.style.top = ''; return; }
      const r = p.getBoundingClientRect();
      t.style.top = Math.round(r.top + r.height / 2 - t.offsetHeight / 2) + 'px';
    };
    place();
    window.addEventListener('resize', place);
    return () => window.removeEventListener('resize', place);
  }, [step, panelOpen]);

  /* Close/open the right panel: the canvas margin transitions in CSS, canvases
   * are told to resize while it moves. */
  useEffect(() => {
    document.querySelector('.app-container')?.classList.toggle('stage-ui-panel-closed', !panelOpen);
    const t0 = performance.now();
    let raf;
    const tick = (t) => {
      window.dispatchEvent(new Event('resize'));
      if (t - t0 < 450) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [panelOpen]);

  const dimensions = ['width', 'height', 'depth'].map(key => {
    const internal = read(key);
    return {
      key,
      label: key[0].toUpperCase() + key.slice(1),
      value: Math.round(configStore.convertToDisplay(internal) * 10) / 10,
      fraction: Math.min(1, Math.max(0, (internal - MIN) / (MAX - MIN))),
    };
  });

  /* In Split the rail drives both panes, otherwise the visible one. */
  const zoom = (factor, in2d) => {
    if (view !== '3d') (in2d === 'in' ? stageActions.zoomIn2d : stageActions.zoomOut2d)?.();
    if (view !== '2d') stageActions.zoom3d?.(factor);
  };
  const tools = [
    { key: 'home', icon: <HomeIcon/>, onClick: () => configStore.setLandingPageOpen(true) },
    { key: 'plus', icon: <PlusIcon/>, onClick: () => zoom(0.8, 'in') },
    { key: 'minus', icon: <MinusIcon/>, onClick: () => zoom(1.2, 'out') },
    { key: 'cube', icon: <CubeIcon size={28} strokeWidth={1.8}/>, onClick: () => viewerStore.setShowGrid(!viewerStore.showGrid) },
    { key: 'expand', icon: <ExpandIcon/>, onClick: () => { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen?.(); } },
  ];
  const fileRef = useRef(null);
  const colorRef = useRef(null);
  const BOX_COLORS = ['#8B5CF6', '#3B82F6', '#14B8A6', '#22C55E', '#F97316', '#EF4444', '#FFFFFF'];
  const actions = [
    { key: 'add-text', label: 'Add Text', icon: <TextIcon/>, onClick: () => stageActions.addText?.() },
    { key: 'add-image', label: 'Add Image', icon: <ImageIcon/>, onClick: () => fileRef.current?.click() },
  ];

  const play = () => {
    if (anim.current) { cancelAnimationFrame(anim.current); anim.current = null; return; }
    const target = configStore.unfoldProgress > 0.5 ? 0 : 1;
    const from = configStore.unfoldProgress;
    const t0 = performance.now();
    const step = (t) => {
      const p = Math.min(1, (t - t0) / 2000);
      configStore.setUnfoldProgress(from + (target - from) * p);
      anim.current = p < 1 ? requestAnimationFrame(step) : null;
    };
    anim.current = requestAnimationFrame(step);
  };

  return (
    <>
      <StageUI
        panelOpen={panelOpen}
        onTogglePanel={() => setPanelOpen(o => !o)}
        activeStep={step}
        panelTitle={STEP_INFO[step][0]}
        nextLabel={STEP_INFO[step][1]}
        panelBody={step === 1}
        panelExtra={step === 2 ? <StylePanel/> : step === 3 ? <DesignPanel onAddText={() => stageActions.addText?.()} onAddImage={() => fileRef.current?.click()}/> : step === 4 ? <FinishPanel/> : null}
        panelHeader={step > 1 ? { icon: [null, null, <StyleIcon/>, <DesignIcon/>, <FinishIcon/>][step], title: ['', '', 'Style', 'Design', 'Finish'][step], step } : null}
        onStep={goStep}
        onNext={onNext}
        hideNextOnPortrait={step === 4}
        onGizmo={(k) => stageActions.snap3d?.(snap[k])}
        activeView={view}
        selectedShape={configStore.activeBoxTemplateId}
        activeUnit={configStore.activeUnit}
        dimensions={dimensions}
        foldFraction={1 - configStore.unfoldProgress}
        tools={tools}
        actions={step === 1 ? actions : []}
        onViewSelect={(k) => configStore.setViewMode(k)}
        onSelectShape={(id) => configStore.loadBoxTemplate(id)}
        onSelectUnit={(u) => configStore.setUnit(u)}
        onFraction={(key, f) => write(key, MIN + f * (MAX - MIN))}
        onValue={(key, v) => write(key, configStore.convertToInternal(v))}
        onPlay={play}
        onFold={(f) => configStore.setUnfoldProgress(1 - f)}
        onExport={() => (view === '3d' ? configStore.export3DSnapshot() : configStore.exportDielineToSVG())}
        boxColors={BOX_COLORS}
        activeColor={configStore.rootNode?.color}
        onColor={(c) => configStore.setGlobalBoxColor(c)}
        onCustomColor={() => colorRef.current?.click()}
        onDielineExpand={() => configStore.setViewMode('2d')}
        onDielineDownload={() => configStore.exportDielineToSVG()}
      />
      <input ref={colorRef} type="color" hidden onChange={(e) => configStore.setGlobalBoxColor(e.target.value)} />
      <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => { stageActions.uploadImage?.(e); e.target.value = ''; }} />
    </>
  );
});
