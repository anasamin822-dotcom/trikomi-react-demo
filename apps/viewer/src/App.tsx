import React, { useRef, useState } from 'react';
import * as THREE from 'three/webgpu';
import { createPortal } from 'react-dom';
import { observer } from 'mobx-react-lite';
import { useViewerStore, OrbitControlsPlugin, TransformGizmoPlugin, ExportPlugin, modelManager } from '@trikomi/core';
import { EighthWallSlamSDK } from '@trikomi/core/8thwall';
import { IconSprite } from './components/Icon';
import ViewerCanvas from './components/ViewerCanvas';
import { StageBackdrop } from './components/StageBackdrop';
import { Icon } from './components/Icon';
import { Header } from './components/Header';
import { Panel } from './components/Panel';
import { Toolbar } from './components/Toolbar';
import { LeftPanel, SceneItem } from './components/LeftPanel';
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
  const [items, setItems] = useState<SceneItem[]>([]);
  const meshes = useRef<Record<string, any>>({});
  const [selected, setSelected] = useState('knot');
  const [leftTab, setLeftTab] = useState<'models' | 'graph'>('models');
  const [leftOpen, setLeftOpen] = useState(() => window.innerWidth > window.innerHeight);
  const [mode, setMode] = useState<'orbit' | 'pan'>('orbit');
  const [gizmoMode, setGizmoMode] = useState<'translate' | 'rotate' | 'scale' | null>(null);
  const [uiHidden, setUiHidden] = useState(false);
  const [isFs, setIsFs] = useState(false);
  React.useEffect(() => {
    const f = () => setIsFs(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', f);
    return () => document.removeEventListener('fullscreenchange', f);
  }, []);
  const toggleFs = () => {
    const d: any = document;
    if (d.fullscreenElement) { d.exitFullscreen?.(); return; }
    const el: any = document.documentElement;
    if (!el.requestFullscreen) { say('Fullscreen is not supported on this browser'); return; }
    el.requestFullscreen().catch(() => say('Fullscreen was blocked by the browser'));
  };
  const [measure, setMeasure] = useState(false);
  const [mInfo, setMInfo] = useState('');
  const mLabel = useRef<HTMLDivElement>(null);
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
    const id = 'm' + Date.now() + Math.floor(Math.random() * 1000);
    meshes.current[id] = mesh;
    setItems((l) => [...l, { id, name: mesh.name, kind: type }]);
    setSelected(id);
  };
  const selectItem = (id: string) => {
    setSelected(id);
    if (id !== 'knot' && meshes.current[id]) viewerStore.setCurrentModel(meshes.current[id]);
  };
  const setNav = (m: 'orbit' | 'pan') => {
    setMode(m);
    const c: any = orbit()?.controls; if (!c) return;
    // the model always rotates in place around its own centre: panning stays off, so it never moves across the screen
    c.enablePan = false;
    c.mouseButtons = { LEFT: 0, MIDDLE: 1, RIGHT: 0 };
    c.touches = { ONE: 0, TWO: 2 };
  };

  // Measure tool: click two points on a model, get the straight-line distance (scene units)
  React.useEffect(() => {
    if (!measure) return;
    const viewer: any = V(); if (!viewer) return;
    const el: HTMLCanvasElement = viewer.renderer.domElement;
    const objs: any[] = []; const pts: THREE.Vector3[] = [];
    const clear = () => { objs.splice(0).forEach((o) => { viewer.scene.remove(o); o.geometry?.dispose(); o.material?.dispose(); }); pts.length = 0; };
    const ray = new THREE.Raycaster();
    let down: { x: number; y: number } | null = null;
    const onDown = (e: PointerEvent) => { down = { x: e.clientX, y: e.clientY }; };
    const onUp = (e: PointerEvent) => {
      if (!down || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 5) { down = null; return; }
      down = null;
      const r = el.getBoundingClientRect();
      ray.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), viewer.camera);
      const hits: any[] = [];
      viewer.scene.traverse((o: any) => {
        if (!o.isMesh || !o.visible || !o.geometry || !o.layers || objs.includes(o) || o.material?.isShadowMaterial || o.material?.isMeshBasicMaterial) return;
        try { hits.push(...ray.intersectObject(o, false)); } catch { /* skip meshes that cannot be raycast */ }
      });
      hits.sort((a, b) => a.distance - b.distance);
      const hit = hits[0];
      if (!hit) { setMInfo('Click on the model to place a point'); return; }
      if (pts.length >= 2) clear();
      pts.push(hit.point.clone());
      const size = viewer.camera.position.distanceTo(hit.point) * 0.007;
      const dot = new THREE.Mesh(new THREE.SphereGeometry(size, 16, 16), new THREE.MeshBasicMaterial({ color: 0xffd34d, depthTest: false }));
      dot.position.copy(hit.point); dot.renderOrder = 999; viewer.scene.add(dot); objs.push(dot);
      if (pts.length === 1) { setMInfo('Click a second point'); return; }
      const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0xffd34d, depthTest: false }));
      line.renderOrder = 998; viewer.scene.add(line); objs.push(line);
      setMInfo('Distance: ' + pts[0].distanceTo(pts[1]).toFixed(3) + ' units');
    };
    el.addEventListener('pointerdown', onDown); el.addEventListener('pointerup', onUp);
    const prevCursor = el.style.cursor; el.style.cursor = 'crosshair';
    setMInfo('Click two points on the model');
    let raf = 0;
    const tick = () => {
      const lab = mLabel.current;
      if (lab) {
        if (pts.length === 2) {
          const mid = pts[0].clone().add(pts[1]).multiplyScalar(0.5).project(viewer.camera);
          const r = el.getBoundingClientRect();
          lab.style.display = 'block';
          lab.style.left = r.left + ((mid.x + 1) / 2) * r.width + 'px';
          lab.style.top = r.top + ((1 - mid.y) / 2) * r.height - 14 + 'px';
          lab.textContent = pts[0].distanceTo(pts[1]).toFixed(3);
        } else lab.style.display = 'none';
      }
      raf = requestAnimationFrame(tick);
    };
    tick();
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') setMeasure(false); };
    window.addEventListener('keydown', key);
    return () => {
      cancelAnimationFrame(raf); el.removeEventListener('pointerdown', onDown); el.removeEventListener('pointerup', onUp);
      window.removeEventListener('keydown', key); el.style.cursor = prevCursor; clear(); setMInfo(''); if (mLabel.current) mLabel.current.style.display = 'none';
    };
  }, [measure]);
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
  const editMode = (m: 'translate' | 'rotate' | 'scale') => { viewerStore.setEditingMode(true); gizmo()?.setMode(m); setGizmoMode(m); };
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
          <ViewerCanvas swatch={picked} env={envPicked} centered={!panelOpen || uiHidden} light={light} api={api} />
        </div>
        <div className={uiHidden ? "ui uihide" : "ui"}>
          <Header tab={tab} onTab={onTab} />
          <Panel light={light} onLight={changeLight} open={panelOpen} onToggle={() => setPanelOpen((o) => !o)} env={env} onEnv={pickEnv} mat={mat} onMat={pickMat} />
          <LeftPanel tab={leftTab} onTab={setLeftTab} items={items} selected={selected} onSelect={selectItem} onAdd={addPrimitive} open={leftOpen} onClose={() => window.innerWidth <= window.innerHeight && setLeftOpen(false)} picked={picked} onMat={pickMat} />
          <button type="button" className={"lhandle" + (leftOpen ? " lopen" : "")} aria-label={leftOpen ? "Close models panel" : "Open models panel"} aria-expanded={leftOpen} onClick={() => setLeftOpen((o) => !o)}><Icon name={leftOpen ? "i-lt" : "i-rt"} /></button>
          <div className="prem"><b>Premium 3D Experience</b><span>Real-time Ray Tracing</span></div>
          <button type="button" className="capbtn" onClick={() => { window.location.href = window.location.pathname; }}><Icon name="i-rot" />Reset design</button>
          <Toolbar
            mode={mode} onMode={setNav} gizmo={viewerStore.editingMode ? gizmoMode ?? 'translate' : null} onGizmo={editMode}
            shapes={[
              { label: 'Add cube', icon: 'i-cube', run: actions.Model },
              { label: 'Add sphere', icon: 'i-globe', run: actions.Environment },
              { label: 'Add cylinder', icon: 'i-cyl', run: actions.Library },
            ]}
            onZoom={(k) => api.current?.zoomBy(k)} onFrame={() => api.current?.frame()} onFullscreen={toggleFs} fullscreen={isFs} onReset={() => api.current?.resetView()}
            onMeasure={() => setMeasure((m) => !m)} measuring={measure}
            onHide={() => setUiHidden((h) => !h)} hidden={uiHidden}
            view={[
              { label: 'Camera views', old: 'Add', icon: 'i-plus', on: viewerStore.showCameraViews, run: actions.Add },
              { label: 'Auto-rotate', old: 'Redo', icon: 'i-redo', on: viewerStore.autoRotate, run: actions.Redo },
              { label: 'Environment', old: 'World', icon: 'i-globe', on: viewerStore.showEnvironment, run: actions.World },
              { label: 'Env as background', old: 'Image', icon: 'i-img', on: viewerStore.useEnvAsBackground, run: actions.Image },
              { label: 'Floor transparent', old: 'Layers', icon: 'i-layers', on: viewerStore.floorTransparent, run: actions.Layers },
              { label: 'Side panel', old: 'Layout', icon: 'i-cols', on: panelOpen, run: actions.Layout },
            ]}
            more={[
              { group: 'EXPORT', label: 'Download GLB', old: 'Download', icon: 'i-dl', run: actions.Download },
              { group: 'TOOLS', label: 'Grid', old: 'Grid', icon: 'i-grid', on: viewerStore.showGrid, run: actions.Grid },
              { group: 'TOOLS', label: 'Edit mode', old: 'Pen', icon: 'i-pen', on: viewerStore.editingMode, run: actions.Pen },
              { group: 'TOOLS', label: 'Reset design', old: 'Reset Design', icon: 'i-rot', cls: 'po', run: () => { window.location.href = window.location.pathname; } },
            ]}
          />
          {viewerStore.showCameraViews && (
            <div className="camviews">
              <div className="cvt">Camera Views</div>
              {([['Y','Top'],['-Z','Back'],['-X','Left'],['-Y','Bot'],['Z','Front'],['X','Right']] as const).map(([ax, l]) => (
                <button key={ax} type="button" onClick={() => api.current?.setAxis(ax)}>{l}</button>
              ))}
            </div>
          )}
          {measure && <div className="minfo" role="status">{mInfo}<button type="button" onClick={() => setMeasure(false)}>Done</button></div>}
          <div className="mlabel" ref={mLabel} />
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
