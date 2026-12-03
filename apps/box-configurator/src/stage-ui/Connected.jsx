/* StageUI wired to the configurator's existing store and handlers. */
import { useRef, useState, useEffect } from 'react';
import { observer } from 'mobx-react-lite';
import { configStore } from '../store/ConfigStore';
import { viewerStore } from '@trikomi/core';
import { stageActions } from './actions';
import { StageUI } from './App';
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
  const [moreOpen, setMoreOpen] = useState(false);
  const view = configStore.viewMode;

  useEffect(() => {
    configStore.setUnit('mm');
    const el = document.querySelector('.app-container');
    if (el) el.classList.toggle('stage-ui-more', moreOpen);
    window.dispatchEvent(new Event('resize'));
  }, [moreOpen]);

  const dimensions = ['width', 'height', 'depth'].map(key => {
    const internal = read(key);
    return {
      key,
      label: key[0].toUpperCase() + key.slice(1),
      value: Math.round(configStore.convertToDisplay(internal) * 10) / 10,
      fraction: Math.min(1, Math.max(0, (internal - MIN) / (MAX - MIN))),
    };
  });

  const zoom = (factor, in2d) => {
    if (view === '2d') (in2d === 'in' ? stageActions.zoomIn2d : stageActions.zoomOut2d)?.();
    else stageActions.zoom3d?.(factor);
  };
  const tools = [
    { key: 'home', icon: <HomeIcon/>, onClick: () => (view === '2d' ? stageActions.recenter2d?.() : stageActions.recenter3d?.()) },
    { key: 'plus', icon: <PlusIcon/>, onClick: () => zoom(0.8, 'in') },
    { key: 'minus', icon: <MinusIcon/>, onClick: () => zoom(1.2, 'out') },
    { key: 'cube', icon: <CubeIcon size={28} strokeWidth={1.8}/>, onClick: () => viewerStore.setShowGrid(!viewerStore.showGrid) },
    { key: 'expand', icon: <ExpandIcon/>, onClick: () => { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen?.(); } },
  ];
  const fileRef = useRef(null);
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
        activeView={view}
        selectedShape={configStore.activeBoxTemplateId}
        activeUnit={configStore.activeUnit}
        dimensions={dimensions}
        foldFraction={1 - configStore.unfoldProgress}
        tools={tools}
        actions={actions}
        onViewSelect={(k) => configStore.setViewMode(k)}
        onSelectShape={(id) => configStore.loadBoxTemplate(id)}
        onSelectUnit={(u) => configStore.setUnit(u)}
        onFraction={(key, f) => write(key, MIN + f * (MAX - MIN))}
        onValue={(key, v) => write(key, configStore.convertToInternal(v))}
        onMore={() => setMoreOpen(o => !o)}
        onPlay={play}
        onFold={(f) => configStore.setUnfoldProgress(1 - f)}
        onExport={() => (view === '3d' ? configStore.export3DSnapshot() : configStore.exportDielineToSVG())}
      />
      <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => { stageActions.uploadImage?.(e); e.target.value = ''; }} />
    </>
  );
});
