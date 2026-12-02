import React, { useRef, useState } from 'react';
import * as THREE from 'three/webgpu';
import { createPortal } from 'react-dom';
import { observer } from 'mobx-react-lite';
import { useViewerStore, OrbitControlsPlugin, TransformGizmoPlugin, ExportPlugin, modelManager } from '@trikomi/core';
import { EighthWallSlamSDK } from '@trikomi/core/8thwall';
import { IconSprite } from './components/Icon';
import ViewerCanvas from './components/ViewerCanvas';
import { StageBackdrop } from './components/StageBackdrop';
import { Header } from './components/Header';
import { Panel } from './components/Panel';
import { Toolbar } from './components/Toolbar';
import { DEFAULT_LIGHTING, Lighting } from './components/LightingCard';

type Snap = { env: number; envPicked: number | null; mat: number; picked: number | null; light: Lighting };

const App = observer(function App() {
  const viewerStore: any = useViewerStore();
  const slamRef = useRef<any>(null);
  const qs = new URLSearchParams(window.location.search);
  const [light, setLight] = useState<Lighting>(DEFAULT_LIGHTING);
  const [tab, setTab] = useState('viewer');
  const [panelOpen, setPanelOpen] = useState(() => !qs.has('closed'));
  const urlMat = qs.get('mat');
  const [mat, setMat] = useState(() => Number(urlMat ?? 0) || 0);
  // null = untouched: knot keeps sir's original material until a swatch is clicked
  const [picked, setPicked] = useState<number | null>(() => (urlMat === null ? null : Number(urlMat) || 0));
  const urlEnv = qs.get('env');
  const [env, setEnv] = useState(() => Number(urlEnv ?? 0) || 0);
  // null = untouched: default stage backdrop + original lighting until an environment is clicked
  const [envPicked, setEnvPicked] = useState<number | null>(() => (urlEnv === null ? null : Number(urlEnv) || 0));

  const api = useRef<any>(null);
  const [toast, setToast] = useState('');
  const [autoRot, setAutoRot] = useState(true);
  const [grid, setGrid] = useState(false);
  const viewIdx = useRef(0);
  const say = (t: string) => { setToast(t); window.setTimeout(() => setToast(''), 1600); };

  // undo / redo history of the selections (material, environment, lighting)
  const cur: Snap = { env, envPicked, mat, picked, light };
  const hist = useRef<Snap[]>([]);
  const hi = useRef(-1);
  const lastPush = useRef(0);
  const pushed = useRef(false);
  const commit = (next: Snap, coalesce = false) => {
    if (!pushed.current) { hist.current = [cur]; hi.current = 0; pushed.current = true; }
    const now = Date.now();
    hist.current = hist.current.slice(0, hi.current + 1);
    if (coalesce && now - lastPush.current < 700 && hi.current > 0) hist.current[hi.current] = next;
    else { hist.current.push(next); hi.current = hist.current.length - 1; }
    lastPush.current = now;
  };
  const apply = (s: Snap) => { setEnv(s.env); setEnvPicked(s.envPicked); setMat(s.mat); setPicked(s.picked); setLight(s.light); };

  const pickEnv = (i: number) => {
    const off = envPicked === i;
    const n = { ...cur, env: off ? 0 : i, envPicked: off ? null : i };
    commit(n); apply(n);
  };
  const pickMat = (i: number) => {
    const off = picked === i;
    const n = { ...cur, mat: off ? 0 : i, picked: off ? null : i };
    commit(n); apply(n);
  };
  const changeLight = (v: Lighting) => { const n = { ...cur, light: v }; commit(n, true); setLight(v); };
  const undo = () => { if (hi.current > 0) { hi.current -= 1; apply(hist.current[hi.current]); } else say('Nothing to undo'); };
  const redo = () => { if (pushed.current && hi.current < hist.current.length - 1) { hi.current += 1; apply(hist.current[hi.current]); } else say('Nothing to redo'); };

  const V = () => viewerStore.viewer as any;
  const orbit = () => V()?.getPlugin(OrbitControlsPlugin);
  const exporter = () => V()?.getPlugin(ExportPlugin);
  const gizmo = () => V()?.getPlugin(TransformGizmoPlugin);

  // Same behaviour as the original viewer's Toolbar.tsx
  const addPrimitive = (type: 'box' | 'sphere' | 'cylinder') => {
    const viewer = V(); if (!viewer) return;
    const geometry = type === 'box' ? new THREE.BoxGeometry(2, 2, 2) : type === 'sphere' ? new THREE.SphereGeometry(1.5, 32, 32) : new THREE.CylinderGeometry(1, 1, 2, 32);
    const material = new THREE.MeshStandardMaterial({ color: Math.random() * 0xffffff, roughness: 0.2, metalness: 0.8 });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.name = type.charAt(0).toUpperCase() + type.slice(1) + '_' + Math.floor(Math.random() * 1000);
    mesh.castShadow = true; mesh.receiveShadow = true;
    mesh.position.set((Math.random() - 0.5) * 4, Math.random() * 2 + 1, (Math.random() - 0.5) * 4);
    const node = modelManager.convert(mesh);
    viewer.runtimeRoot.add(node);
    viewerStore.setCurrentModel(mesh);
  };
  const toggleAR = () => {
    const viewer = V(); if (!viewer) return;
    if (viewerStore.isArActive) {
      (slamRef.current || (window as any).__SLAM_SDK_INSTANCE__)?.stop();
      viewerStore.setIsArActive(false);
    } else {
      if (!(window as any).XR8) { alert('8th Wall WebAR engine is loading or not supported on this browser/device.'); return; }
      if (!slamRef.current) { slamRef.current = new EighthWallSlamSDK(viewer); (window as any).__SLAM_SDK_INSTANCE__ = slamRef.current; }
      slamRef.current.initialize();
      viewerStore.setIsArActive(true);
    }
  };
  const exitAR = () => {
    try { (slamRef.current || (window as any).__SLAM_SDK_INSTANCE__)?.stop(); } catch (e) { console.warn('AR stop failed', e); }
    try { viewerStore.setIsArActive(false); } catch { /* ignore */ }
    setTab('viewer');
    // The 8th Wall page (QR / camera) sits on top of the viewer and cannot be removed cleanly,
    // so Back reloads the viewer's main page. This also releases the camera.
    window.location.href = window.location.pathname;
  };
  const editMode = (m: 'translate' | 'rotate' | 'scale') => { viewerStore.setEditingMode(true); gizmo()?.setMode(m); };
  const onTab = (t: string) => {
    if (t === 'shot') { exporter()?.takeScreenshot(); return; }   // original: ExportPlugin.takeScreenshot
    if (t === 'ar') { if (!viewerStore.isArActive) toggleAR(); if (viewerStore.isArActive) setTab('ar'); return; }
    if (viewerStore.isArActive) exitAR();
    setTab('viewer');
  };

  const actions: Record<string, () => void> = {
    Move: () => editMode('translate'),                       // gizmo: translate
    Model: () => addPrimitive('box'),
    Environment: () => addPrimitive('sphere'),
    Library: () => addPrimitive('cylinder'),
    Download: () => exporter()?.exportGLTF(),                // Export scene as GLB
    Camera: () => exporter()?.takeScreenshot(),              // high-res screenshot
    Layout: () => setPanelOpen((o) => !o),                   // Toggle sidebar
    Add: () => viewerStore.setShowCameraViews(!viewerStore.showCameraViews),
    Pen: () => viewerStore.setEditingMode(!viewerStore.editingMode),
    Undo: () => api.current?.resetView(),                    // Reset camera view (same distance as start; the engine's own reset re-frames the last added shape and zooms in)
    Redo: () => viewerStore.setAutoRotate(!viewerStore.autoRotate),
    Grid: () => viewerStore.setShowGrid(!viewerStore.showGrid),
    World: () => viewerStore.setShowEnvironment(!viewerStore.showEnvironment),
    Image: () => viewerStore.setUseEnvAsBackground(!viewerStore.useEnvAsBackground),
    Layers: () => viewerStore.setFloorTransparent(!viewerStore.floorTransparent),
  };
  const activeMap = { Layout: panelOpen, Add: viewerStore.showCameraViews, Pen: viewerStore.editingMode, Redo: viewerStore.autoRotate, Grid: viewerStore.showGrid, World: viewerStore.showEnvironment, Image: viewerStore.useEnvAsBackground, Layers: viewerStore.floorTransparent };
  return (
    <>
      <IconSprite />
      <div className={panelOpen ? "app" : "app pclosed"}>
        <div className="stagebox">
          <StageBackdrop active={envPicked === null} />
          <ViewerCanvas swatch={picked} env={envPicked} centered={!panelOpen} light={light} api={api} />
        </div>
        <div className="ui">
          <Header tab={tab} onTab={onTab} />
          <Panel light={light} onLight={changeLight} open={panelOpen} onToggle={() => setPanelOpen((o) => !o)} env={env} onEnv={pickEnv} mat={mat} onMat={pickMat} />
          <button type="button" className="resetbox" onClick={() => { window.location.href = window.location.pathname; }}>Reset Design</button>
          <Toolbar actions={actions} active={activeMap} onAR={toggleAR} arOn={viewerStore.isArActive} />
          {viewerStore.showCameraViews && (
            <div className="camviews">
              <div className="cvt">Camera Views</div>
              {([['Y','Top'],['-Z','Back'],['-X','Left'],['-Y','Bot'],['Z','Front'],['X','Right']] as const).map(([ax, l]) => (
                <button key={ax} type="button" onClick={() => api.current?.setAxis(ax)}>{l}</button>
              ))}
            </div>
          )}
          {toast && <div className="toast">{toast}</div>}
        </div>
      </div>
      {viewerStore.isArActive && createPortal(
        <button type="button" className="arback" onClick={() => { exitAR(); setTab('viewer'); }}>&larr; Back</button>,
        document.body
      )}
    </>
  );
});
export default App;
