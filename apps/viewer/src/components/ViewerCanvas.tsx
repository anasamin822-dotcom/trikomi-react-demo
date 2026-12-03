import React, { useEffect, useRef } from 'react';
import * as THREE from 'three/webgpu';
import { EXRLoader } from 'three/examples/jsm/loaders/EXRLoader.js';
import { observer } from 'mobx-react-lite';
import { Lighting, DEFAULT_LIGHTING } from './LightingCard';
import {
  ThreeViewer,
  OrbitControlsPlugin,
  EnvironmentPlugin,
  BloomPlugin,
  DOFPlugin,
  GLTFPlugin,
  ExportPlugin,
  GridHelperPlugin,
  FloorPlugin,
  TransformGizmoPlugin,
  modelManager,
  useViewerStore,
} from '@trikomi/core';

const BG_SIGN = 1;
const MOBILE_LIFT = 0.02;
const SHOT = new URLSearchParams(window.location.search).has('shot');

// Material presets for the Material card swatches (same props as sir's knot material)
// Sir's original knot material (default until a swatch is picked)
const ORIGINAL = { color: '#6366f1', metalness: 0.9, roughness: 0.1 };

export const MATERIALS = [
  { color: '#9db4ff', metalness: 1.0, roughness: 0.05 }, // Chrome
  { color: '#16161c', metalness: 0.9, roughness: 0.22 }, // Black
  { color: '#d9d9ea', metalness: 1.0, roughness: 0.15 }, // Silver
  { color: '#ffb52e', metalness: 1.0, roughness: 0.18 }, // Gold
  { color: '#6a2cff', metalness: 0.9, roughness: 0.12 }, // Violet
  { color: '#8b8ba8', metalness: 0.6, roughness: 0.4 }, // Grey
];

export const ViewerCanvas = observer(({ swatch = null, env = null, centered = false, light = DEFAULT_LIGHTING, api }: { api?: React.MutableRefObject<any>; swatch?: number | null; env?: number | null; centered?: boolean; light?: Lighting }) => {
  const matsRef = useRef<THREE.MeshStandardMaterial[]>([]);
  const knotMeshes = useRef<any[]>([]);
  const envRef = useRef<number | null>(env);
  envRef.current = env;
  const envTexCache = useRef<Record<number, THREE.Texture>>({});
  const lightRef = useRef(light);
  lightRef.current = light;
  const centeredRef = useRef(centered);
  centeredRef.current = centered;
  const swatchRef = useRef(swatch);
  swatchRef.current = swatch;
  const viewerStore = useViewerStore();
  const containerRef = useRef<HTMLDivElement>(null);
  const viewerRef = useRef<ThreeViewer | null>(null);
  const lightsRef = useRef<THREE.Object3D[]>([]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Default rendering flags on the shared store (jewellery/sportswear pattern)
    viewerStore.setBloomEnabled(true);
    viewerStore.setDofEnabled(false);
    viewerStore.setShowGrid(false);
    viewerStore.setShowCameraViews(false);
    viewerStore.setFloorTransparent(false);
    viewerStore.setShowEnvironment(true);
    viewerStore.setUseEnvAsBackground(false);
    (viewerStore as any).backgroundColor = null; // stage backdrop lives in the DOM (StageBackdrop)

    const viewer = new ThreeViewer(container, viewerStore, {
      onAuthorized: () => {
        viewer.addPlugin(new ExportPlugin());
      },
    });
    viewerStore.viewer = viewer;
    viewerRef.current = viewer;

    viewer.addPlugin(new OrbitControlsPlugin());
    viewer.addPlugin(new GridHelperPlugin());
    viewer.addPlugin(new GLTFPlugin());
    viewer.addPlugin(new EnvironmentPlugin());
    viewer.addPlugin(new BloomPlugin());
    viewer.addPlugin(new DOFPlugin());
    viewer.addPlugin(new FloorPlugin());
    viewer.addPlugin(new TransformGizmoPlugin());

    // Camera rig panned +x so the scene centers in the free area left of the panel
    const PAN_FULL = 0.45;
    const panFor = () => (window.innerWidth / window.innerHeight < 1 || centeredRef.current ? 0 : PAN_FULL);
    let PAN_X = panFor(); // pan fraction state is kept in panFrac below
    const LOOK_Y = 2.2;
    const az = (Number(new URLSearchParams(window.location.search).get('az') ?? 0) * Math.PI) / 180;
    const camOff = new THREE.Vector3(0, 4.4 - 1.7, 12.5);
    camOff.applyAxisAngle(new THREE.Vector3(0, 1, 0), az);
    if (window.innerWidth / window.innerHeight < 1) camOff.multiplyScalar(1.5); // phones: knot a little smaller so it sits on the podium
    else camOff.multiplyScalar(window.innerWidth / window.innerHeight < 1.4 ? 0.92 : 0.82); // laptop/desktop: start closer so the knot fills more of the stage
    viewer.camera.position.set(camOff.x, 1.7 + camOff.y, camOff.z);
    viewer.camera.lookAt(0, LOOK_Y, 0);
    const orbit = viewer.getPlugin(OrbitControlsPlugin);
    const az0 = az; // azimuth of the starting camera (the backdrop is aligned there)
    if (orbit && orbit.controls) {
      orbit.controls.target.set(0, LOOK_Y, 0);
      (orbit.controls as any).enablePan = false;
      (orbit.controls as any).minDistance = window.innerWidth / window.innerHeight < 1 ? 11.5 : 8.5;
      (orbit.controls as any).maxDistance = 16;
      orbit.controls.update();
    }

    const onResize = () => {};
    window.addEventListener('resize', onResize);
    // the stage box can change size without the window changing (phone panel open/close): tell the engine
    let lastBox = '';
    const boxRO = new ResizeObserver(() => {
      const k = container.clientWidth + 'x' + container.clientHeight;
      if (k !== lastBox) { lastBox = k; window.dispatchEvent(new Event('resize')); }
    });
    boxRO.observe(container);

    // Violet stage lighting (page surroundings; the object itself is untouched)
    const key = new THREE.SpotLight(0xffffff, 55, 40, Math.PI / 5, 0.45, 1.8);
    key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 14; key.shadow.blurSamples = 25; key.shadow.bias = -0.0004; key.shadow.intensity = 0.55;
    key.position.set(3.5, 8, 4);
    viewer.scene.add(key);
    const rim = new THREE.DirectionalLight(0x9d8cff, 0.7);
    rim.position.set(-4, 3, -3);
    viewer.scene.add(rim);
    const hemi = new THREE.HemisphereLight(0x8f86d9, 0x0a0a12, 0.25);
    viewer.scene.add(hemi);
    lightsRef.current = [key, rim, hemi];

    // Default model: sir's original torus knot, exactly as in his viewer (no changes)
    const geometry = new THREE.TorusKnotGeometry(1.2, 0.4, 150, 16);
    const material = new THREE.MeshStandardMaterial({
      color: '#6366f1',
      metalness: 0.9,
      roughness: 0.1,
    });
    const torusKnot = new THREE.Mesh(geometry, material);
    torusKnot.name = 'TorusKnot';
    torusKnot.position.y = 1.8;
    torusKnot.castShadow = true;
    torusKnot.receiveShadow = true;

    viewer.runtimeRoot.clear();
    const knotNode = modelManager.convert(torusKnot);
    viewer.runtimeRoot.add(knotNode);
    viewerStore.setCurrentModel(torusKnot);
    // Material card wiring: set the knot node's material props (color/roughness/metalness)
    const findMeshNode = (n: any): any => {
      if (n && n.material && typeof n.updateMaterial === 'function') return n;
      for (const c of n?.children ?? []) {
        const r = findMeshNode(c);
        if (r) return r;
      }
      return null;
    };
    const meshNode = findMeshNode(knotNode);
    console.log('[mat] meshNode', !!meshNode);
    (matsRef as any).apply = (idx: number | null) => {
      const p = idx === null ? ORIGINAL : MATERIALS[idx] ?? MATERIALS[0];
      if (meshNode) meshNode.material = { color: p.color, roughness: p.roughness, metalness: p.metalness };
    };
    if (swatchRef.current !== null) (matsRef as any).apply(swatchRef.current);

    const autoRotate = { current: true };
    const CAM0 = new THREE.Vector3(0, 1.7 + camOff.y, camOff.z);
    const ctl = () => (orbit && (orbit as any).controls) as any;
    const setCam = (x: number, y: number, z: number) => {
      viewer.camera.position.set(x, y, z);
      const c = ctl(); if (c) { c.target.set(0, LOOK_Y, 0); c.update(); } else viewer.camera.lookAt(0, LOOK_Y, 0);
    };
    let shotCb: ((url: string) => void) | null = null;
    if (api) api.current = {
      resetView: () => setCam(CAM0.x, CAM0.y, CAM0.z),
      setAutoRotate: (v: boolean) => { autoRotate.current = v; },
      frame: () => {
        const c = ctl(); const tg = c ? c.target : new THREE.Vector3(0, LOOK_Y, 0);
        const L = Math.hypot(CAM0.x, CAM0.y - LOOK_Y, CAM0.z);
        const d = viewer.camera.position.clone().sub(tg); if (d.lengthSq() < 1e-6) d.set(0, 0.3, 1);
        d.setLength(L); tg.set(0, LOOK_Y, 0); viewer.camera.position.copy(tg).add(d); if (c) { c.target.copy(tg); c.update(); } else viewer.camera.lookAt(tg);
      },
      zoomBy: (k: number) => {
        const c = ctl(); const t = c ? c.target : new THREE.Vector3(0, LOOK_Y, 0);
        const d = viewer.camera.position.clone().sub(t); const len = Math.min(16, Math.max(8.5, d.length() * k));
        d.setLength(len); viewer.camera.position.copy(t).add(d); if (c) c.update();
      },
      setView: (i: number) => { const v = [[0, 4.4, 12.5], [12.5, 4.4, 0.01], [0.01, 13, 0.5], [-9, 5, 9]][i % 4]; setCam(v[0], v[1], v[2]); },
      setAxis: (ax: string) => {
        const D: Record<string, number[]> = { Y: [0, 1, 0.001], '-Y': [0, -1, 0.001], Z: [0, 0.3, 1], '-Z': [0, 0.3, -1], X: [1, 0.3, 0], '-X': [-1, 0.3, 0] };
        const c = ctl(); const t = c ? c.target : new THREE.Vector3(0, LOOK_Y, 0);
        const len = Math.min(16, Math.max(8.5, viewer.camera.position.distanceTo(t)));
        const d = new THREE.Vector3(...(D[ax] || D.Z)).setLength(len);
        viewer.camera.position.copy(t).add(d); if (c) c.update(); else viewer.camera.lookAt(t);
      },
      setGrid: (v: boolean) => viewerStore.setShowGrid(v),
      snapshot: (cb: (url: string) => void) => { shotCb = cb; },
    };
    const ENV0 = (viewer.scene as any).environmentIntensity ?? 1;
    let raf = 0;
    let frames = 0;
    const clock = new THREE.Clock();
    const tick = () => {
      const dt = clock.getDelta();
      // Screen offset of the stage (panel open: knot sits left of the panel; closed: exact centre).
      // Done with a camera view offset, so the orbit/zoom pivot stays on the knot (rotation and zoom never drift).
      {
        const target = panFor() === 0 ? 0 : 1;
        const stepK = (target - PAN_X) * (1 - Math.exp(-Math.min(dt, 0.05) * 6));
        PAN_X = Math.abs(target - PAN_X) < 0.0005 ? target : PAN_X + stepK;
        const cam: any = viewer.camera;
        const el = viewer.renderer.domElement;
        const w = el.clientWidth || container.clientWidth, h = el.clientHeight || container.clientHeight;
        const visW0 = 2 * 12.8 * Math.tan((cam.fov * Math.PI) / 360) * (w / h);
        const fracFull = PAN_FULL / visW0;
        const shiftPx = PAN_X * fracFull * w;
        const portraitNow = w / h < 1;
        const shiftY = portraitNow ? h * MOBILE_LIFT : 0; // phones: raise the knot so it stands on the podium
        if (portraitNow && Math.abs(cam.zoom - 0.84) > 0.001) { cam.zoom = 0.84; cam.updateProjectionMatrix(); } // phones: knot sized to sit on the podium
        if (w > 0 && cam.setViewOffset) {
          if (shiftPx > 0.01 || shiftY > 0.01) cam.setViewOffset(w, h, shiftPx, shiftY, w, h);
          else if (cam.view && cam.view.enabled) cam.clearViewOffset();
        }
        const bg: any = viewer.scene.background;
        if (bg && bg.userData && bg.userData.stage) {
          bg.offset.x = w / h < 1 ? 0 : PAN_X * fracFull * BG_SIGN * 1.0; // new stage: podium centred at rest, slides left with the knot when the panel opens
          // the backdrop turns with the orbit: it slides sideways as the camera goes around the model
          if (bg.wrapS !== THREE.MirroredRepeatWrapping) { bg.wrapS = THREE.MirroredRepeatWrapping; bg.needsUpdate = true; }
          else bg.needsUpdate = false;
          const oc: any = orbit && (orbit as any).controls;
          if (oc && oc.getAzimuthalAngle) bg.offset.x += (oc.getAzimuthalAngle() - az0) / (2 * Math.PI) * 0.5;
        }
      }
      { const fl: any = (viewer.getPlugin(FloorPlugin) as any)?.floor; if (fl) fl.visible = !!viewerStore.floorTransparent; } // Layers: shadow-catching floor on/off (hidden by default = approved look)
      // Lighting card wiring (app-level only: scene lights, env intensity/rotation, store flags)
      {
        const L = lightRef.current;
        const f = L.on ? L.intensity / 82 : 0;
        const sk = L.sky / 94;
        const ang = ((L.rotation / 69) * 120 - 120) * (Math.PI / 180);
        const sc: any = viewer.scene;
        key.intensity = 55 * f;
        rim.intensity = 0.7 * f;
        hemi.intensity = L.on ? 0.25 * sk : 0;
        key.position.set(3.5 * Math.cos(ang) + 4 * Math.sin(ang), 8, 4 * Math.cos(ang) - 3.5 * Math.sin(ang));
        rim.position.set(-4 * Math.cos(ang) - 3 * Math.sin(ang), 3, -3 * Math.cos(ang) + 4 * Math.sin(ang));
        key.castShadow = L.on && L.shadows;
        sc.environmentIntensity = L.on && L.reflections ? (envRef.current === null ? ENV0 : 1) * f * (0.5 + 0.5 * sk) : 0;
        if (sc.environmentRotation) sc.environmentRotation.y = ang;
        const bgIsEnv = !!sc.background && !(sc.background.userData && sc.background.userData.stage);
        if (sc.backgroundRotation) sc.backgroundRotation.y = bgIsEnv ? ang : 0;
        // keep the original store controls in step with the card (the engine's own directional light reads lightIntensity)
        const li = +(2 * f).toFixed(2);
        if (viewerStore.lightIntensity !== li) viewerStore.setLightIntensity(li);
        const er = ((ang % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
        if (Math.abs(viewerStore.envRotation - er) > 0.01) viewerStore.setEnvRotation(er);
        if (viewerStore.bloomEnabled !== L.bloom) viewerStore.setBloomEnabled(L.bloom);
        if (viewerStore.dofEnabled !== L.dof) viewerStore.setDofEnabled(L.dof);
      }
      if (shotCb) {
        try { const u = viewer.renderer.domElement.toDataURL('image/png'); const cb = shotCb; shotCb = null; cb(u); } catch { shotCb = null; }
      }
      if (SHOT) {
        torusKnot.rotation.set(0.5, 0.9, -0.12);
        frames += 1;
        if (frames >= 6 && !(window as any).__vsswapped) {
          (window as any).__vsswapped = true;
          const img = new Image();
          img.src = viewer.renderer.domElement.toDataURL('image/png');
          img.style.cssText = 'width:100%;height:100%;display:block';
          container.replaceChildren(img);
        }
        if (frames >= 6) return; // let virtual time run out so the screenshot fires
      } else {
        if (autoRotate.current) torusKnot.rotation.y += dt * 0.25;
      }
      raf = requestAnimationFrame(tick);
    };
    tick();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
      boxRO.disconnect();
      viewerStore.viewer = null;
      viewerRef.current = null;
      viewer.dispose();
    };
  }, []);

  // Environment card wiring: HDRI -> scene background (follows orbit) + knot reflections
  const origEnv = useRef<any>(undefined);
  useEffect(() => {
    const viewer: any = (viewerStore as any).viewer;
    if (!viewer) return;
    if (env === null) {
      // back to default: restore the engine's own environment (backdrop is restored by StageBackdrop)
      if (origEnv.current !== undefined) viewer.scene.environment = origEnv.current;
      return;
    }
    if (origEnv.current === undefined) origEnv.current = viewer.scene.environment;
    const FILES = ['fireplace_2k.exr', 'dresden_station_night_2k.exr', 'cowboy_town_hall_2k.exr', 'castle_zavelstein_cellar_2k.exr'];
    let raf = 0;
    let disposed = false;
    const use = (tex: THREE.Texture) => {
      const guard = () => {
        if (disposed) return;
        const sc: any = viewer.scene;
        if (sc.background !== tex) sc.background = tex;
        const wantEnv = viewerStore.showEnvironment ? tex : null;
        if (sc.environment !== wantEnv) sc.environment = wantEnv;
        sc.backgroundIntensity = 1;
        sc.backgroundBlurriness = 0;
        raf = requestAnimationFrame(guard);
      };
      guard();
    };
    const cached = envTexCache.current[env];
    if (cached) use(cached);
    else
      new EXRLoader().load(import.meta.env.BASE_URL + 'environments/' + FILES[env], (t: any) => {
        if (disposed) return;
        t.mapping = THREE.EquirectangularReflectionMapping;
        envTexCache.current[env] = t;
        use(t);
      });
    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
    };
  }, [env]);

  // Material card wiring: swatch -> knot material props
  useEffect(() => {
    (matsRef as any).apply?.(swatch);
  }, [swatch]);

  return <div ref={containerRef} style={{ position: 'absolute', inset: 0 }} />;
});

export default ViewerCanvas;
