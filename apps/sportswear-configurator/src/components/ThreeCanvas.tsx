import React, { useEffect, useRef, useState } from 'react';
import { observer } from 'mobx-react-lite';
import { reaction } from 'mobx';
import { Box3, Sphere } from 'three';
import { ThreeViewer, EnvironmentPlugin, OrbitControlsPlugin, CenterModelPlugin, ViewerStore, StatsPlugin, useViewerStore } from '@trikomi/core';
import { useConfigStore } from '../store/ConfiguratorStore';
import { SportswearConfigurator, type SportswearModelDef } from '@trikomi/core/sportswear';

export const AVAILABLE_MODELS: SportswearModelDef[] = [
  { name: 'Rugby Jersey', url: `${import.meta.env.BASE_URL}models/RugbyJersey.gltf`, svg: `${import.meta.env.BASE_URL}textures/JSY-85 RL.svg`, mat: 'main' },
  { name: 'Basketball Singlet', url: `${import.meta.env.BASE_URL}models/BasketballSinglet.gltf`, svg: `${import.meta.env.BASE_URL}textures/BAS20_01.svg`, mat: 'main' },
  { name: 'Soccer Jersey', url: `${import.meta.env.BASE_URL}models/SoccerJersey.gltf`, svg: `${import.meta.env.BASE_URL}textures/FTB20_01.svg`, mat: 'main' },
  { name: 'Soccer Jersey Away', url: `${import.meta.env.BASE_URL}models/SoccerJersey.gltf`, svg: `${import.meta.env.BASE_URL}textures/FTB20_01.svg`, mat: 'main' }
];

export const ThreeCanvas: React.FC<{ modelIndex: number; onModelChange: (i: number) => void }> = observer(({ modelIndex, onModelChange }) => {
  const configStore = useConfigStore();
  const contextStore = useViewerStore();
  const containerRef = useRef<HTMLDivElement>(null);
  const configuratorRef = useRef<SportswearConfigurator | null>(null);
  const isInitialRef = useRef(true);
  const modelIndexRef = useRef(modelIndex);
  modelIndexRef.current = modelIndex;

  useEffect(() => {
    if (!containerRef.current) return;

    const engineStore = new ViewerStore();
    engineStore.backgroundColor = 'transparent';
    engineStore.showStats = false;

    const viewer = new ThreeViewer(containerRef.current, engineStore, {
      onAuthorized: () => {
        viewer.addPlugin(new EnvironmentPlugin());
      }
    });

    viewer.addPlugin(new OrbitControlsPlugin());
    const centerPlugin = new CenterModelPlugin({ center: true, floor: false, fitCamera: true });
    viewer.addPlugin(centerPlugin);

    viewer.camera.position.set(0, 1, 3);
    viewer.directionalLight.position.set(2, 5, 3);
    viewer.directionalLight.intensity = 1;

    const isDev = typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.DEV;
    const texBase = `${import.meta.env.BASE_URL}textures/`;

    const configurator = new SportswearConfigurator(viewer, configStore, texBase);
    configuratorRef.current = configurator;

    // App-side workaround (SDK files untouched): the SDK's WASM replaceSvgColors path silently keeps
    // the original SVG colours once the secure module finishes initialising (known bug, disclosed in PR #15),
    // which hides colour choices and the black/pink/blue default on most loads and every model switch.
    // Route colour updates through the compositor's own local replacement, which is correct.
    const compositor = configurator.compositor as any;
    compositor.updateColors = async (map: Record<string, string>) => {
      if (!compositor.originalSvgText) return;
      const json = JSON.stringify(map);
      if (compositor.lastColorsStr === json) return;
      compositor.lastColorsStr = json;
      compositor.currentSvgText = compositor.localUpdateColors(map);
      await compositor.updateSvgBaseTexture();
    };

    // React application bridge: sync store updates to GPU compositor
    configStore.onLogoTransform = (id, transform) => {
      configurator.compositor.updateOverlayTransform(
        id,
        transform.x,
        transform.y,
        transform.width,
        transform.height,
        transform.rotation
      );
      configurator.compositor.syncGizmo();
    };

    configStore.onSelectLogo = (id) => {
      configurator.compositor.selectedOverlayId = id;
      configurator.compositor.syncGizmo();
    };

    configStore.onLogosChanged = () => {
      configurator.compositor.updateOverlays(
        configStore.logos.map(l => ({ ...l })),
        configStore.selectedLogoId
      );
    };

    // Safety: ensure dragging state is always cleanly reset on pointer release
    const dom = viewer.renderer.domElement;
    const handleGlobalPointerUp = () => {
      (configurator as any)._isDraggingOverlay = false;
    };
    dom.addEventListener('pointerup', handleGlobalPointerUp);
    dom.addEventListener('pointercancel', handleGlobalPointerUp);

    // Keep a consistent, slightly closer camera distance across initial fit and all view switches
    const FIT_DIST = 1.3;
    const applyConsistentZoom = () => {
      const cam = viewer.camera;
      const orbit = viewer.getPlugin(OrbitControlsPlugin);
      const target = orbit && orbit.controls ? orbit.controls.target.clone() : cam.position.clone().set(0, 0, 0);
      // On narrow/tall stages a fixed distance crops the jersey; pull back just enough to fit its width.
      let need = FIT_DIST;
      try {
        const sphere = new Box3().setFromObject(viewer.scene).getBoundingSphere(new Sphere());
        const el = viewer.renderer.domElement;
        const aspect = (el.clientWidth || 1) / (el.clientHeight || 1);
        const vfov = ((cam as any).fov || 45) * Math.PI / 180;
        const distV = sphere.radius / Math.tan(vfov / 2);
        const distH = distV / Math.max(aspect, 0.01);
        if (isFinite(distH) && sphere.radius > 0.05 && sphere.radius < 5) {
          need = Math.max(FIT_DIST, Math.max(distV, distH) * 1.04);
        }
      } catch { /* keep FIT_DIST */ }
      const dir = cam.position.clone().sub(target);
      if (dir.lengthSq() === 0) return;
      dir.normalize().multiplyScalar(need);
      cam.position.copy(target.clone().add(dir));
      if (orbit && orbit.controls) orbit.controls.update();
    };
    let resizeTimer: ReturnType<typeof setTimeout> | undefined;
    const onResize = () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(applyConsistentZoom, 250); };
    window.addEventListener('resize', onResize);
    // Mockup look: the jersey rests at a slight left tilt (3D view) instead of flat front-on.
    const TILT_AZ = 0.30; // radians around the vertical axis from the front view
    const applyTilt = () => {
      const cam = viewer.camera;
      const orbit = viewer.getPlugin(OrbitControlsPlugin);
      const target = orbit && orbit.controls ? orbit.controls.target.clone() : new (cam.position.constructor as any)();
      const off = cam.position.clone().sub(target);
      const r = Math.hypot(off.x, off.z);
      if (r === 0) return;
      off.x = r * Math.sin(TILT_AZ);
      off.z = r * Math.cos(TILT_AZ);
      cam.position.copy(target.clone().add(off));
      if (orbit && orbit.controls) orbit.controls.update();
    };
    // Registered after the configurator's own reactions, so they run after the SDK applies its fixed view position
    const zoomDisposers = [
      reaction(() => configStore.viewTrigger, (t) => { if (t) applyConsistentZoom(); }),
      reaction(() => configStore.isLoading, (loading) => { if (!loading) { applyConsistentZoom(); } }),
      reaction(() => configStore.tiltTrigger, () => { applyConsistentZoom(); applyTilt(); }),
    ];

    // Default jersey colours matched to his reference jersey (black / blue / violet). Applied per model because the
    // body/bands/lines layer order differs (rugby body=2, basketball/soccer body=1).
    const DEFAULT_ROW_COLORS = ['#0a0a0f', '#3d65d7', '#8b3cf0']; // body, bands, trim - sampled from his reference jersey
    const AWAY_ROW_COLORS = ['#000000', '#84e043', '#84e043']; // style 4: black with green accents, like the mockup's 4th card
    const MODEL_ROW_LAYER = [[2, 1, 0], [1, 0, 2], [1, 0, 2], [1, 0, 2]];
    const defaultsDisposer = reaction(() => configStore.parts, (parts) => {
      if (!parts || parts.length !== 3) return;
      const mi = modelIndexRef.current;
      const rowLayer = MODEL_ROW_LAYER[mi] || [2, 1, 0];
      const defaults = mi === 3 ? AWAY_ROW_COLORS : DEFAULT_ROW_COLORS;
      defaults.forEach((c, row) => {
        const part = parts[rowLayer[row]];
        if (part && part.color.toLowerCase() !== c) configStore.setPartColor(part.id, c);
      });
    });

    const currentModelDef = AVAILABLE_MODELS[0];
    const url = contextStore?.options?.model || currentModelDef.url;
    const svgUrl = currentModelDef.svg;

    configurator.loadModel({ ...currentModelDef, url, svg: svgUrl }, centerPlugin).then(() => {
      // Default to the mockup's slight left tilt once the first model is in.
      setTimeout(() => { applyConsistentZoom(); applyTilt(); }, 600);
    });

    return () => {
      configStore.onLogoTransform = undefined;
      configStore.onSelectLogo = undefined;
      configStore.onLogosChanged = undefined;
      dom.removeEventListener('pointerup', handleGlobalPointerUp);
      dom.removeEventListener('pointercancel', handleGlobalPointerUp);
      zoomDisposers.forEach(d => d());
      defaultsDisposer();
      configurator.dispose();
      viewer.dispose();
    };
  }, []);

  useEffect(() => {
    if (isInitialRef.current) {
      isInitialRef.current = false;
      return;
    }
    if (!configuratorRef.current) return;
    const isDev = typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.DEV;
    const currentModelDef = AVAILABLE_MODELS[modelIndex];
    const url = currentModelDef.url;
    const svgUrl = currentModelDef.svg;

    const centerPlugin = configuratorRef.current.viewer.getPlugin(CenterModelPlugin);
    configuratorRef.current.loadModel({ ...currentModelDef, url, svg: svgUrl }, centerPlugin || undefined);
  }, [modelIndex]);

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      <div ref={containerRef} className="viewer-box" style={{ width: "100%", height: "100%" }} />

    </div>
  );
});
