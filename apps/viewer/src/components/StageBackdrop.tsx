import React, { useEffect } from 'react';
import * as THREE from 'three/webgpu';
import { useViewerStore } from '@trikomi/core';
import stagePre from '../assets/stage_full.jpg';
import stageMobile from '../assets/stage_mobile.jpg';

const MOBILE_GAIN = 1;
const isPortrait = () => window.innerWidth / window.innerHeight < 1;

/* Reusable stage backdrop: the violet hall scene behind the 3D object.
   Applies the reference scene as the viewer's background. The texture is
   pre-compensated (gain baked in) so the engine's tone mapping returns the
   original colors. Re-applied per frame because the engine re-syncs the
   background only when the store changes. */
export function StageBackdrop({ src, active = true }: { src?: string; active?: boolean }) {
  const viewerStore = useViewerStore();
  const [portrait, setPortrait] = React.useState(isPortrait());
  useEffect(() => { const f = () => setPortrait(isPortrait()); window.addEventListener('resize', f); return () => window.removeEventListener('resize', f); }, []);

  useEffect(() => {
    if (!active) return;
    let raf = 0;
    let tex: THREE.Texture | null = null;
    let disposed = false;
    const cleanups: Array<() => void> = [];

    const apply = () => {
      const viewer = (viewerStore as any).viewer;
      if ((viewerStore as any).useEnvAsBackground) return; // original 'environment as background' toggle owns the background
      if (viewer && tex && viewer.scene.background !== tex) {
        viewer.scene.background = tex;
        (viewer.scene as any).backgroundIntensity = 1;
      }
    };

    const startGuard = () => {
      const guard = () => {
        apply();
        raf = requestAnimationFrame(guard);
      };
      guard();
    };
    if (portrait) {
      // phone/tablet: the 9:16 stage image, cover-cropped to the stage box so it is never stretched
      const img = new Image();
      let ro: ResizeObserver | null = null;
      img.onload = () => {
        if (disposed) return;
        const box = (document.querySelector('.stagebox') as HTMLElement) ?? document.body;
        const build = () => {
          const w = Math.max(2, Math.round(box.clientWidth)), h = Math.max(2, Math.round(box.clientHeight));
          const c = document.createElement('canvas'); c.width = w; c.height = h;
          const x = c.getContext('2d')!;
          const k = Math.max(w / img.width, h / img.height);
          const dw = img.width * k, dh = img.height * k;
          x.filter = `brightness(${MOBILE_GAIN})`;
          // keep the podium (lower part of the image) in view when the box is shorter than 9:16
          x.drawImage(img, (w - dw) / 2, (h - dh) * 0.75, dw, dh);
          const t = new THREE.CanvasTexture(c);
          t.colorSpace = THREE.SRGBColorSpace;
          t.userData.stage = true;
          const old = tex; tex = t;
          if (old) { const v = (viewerStore as any).viewer; if (v && v.scene.background === old) v.scene.background = t; old.dispose(); }
        };
        build();
        let last = '';
        ro = new ResizeObserver(() => { const k = box.clientWidth + 'x' + box.clientHeight; if (k !== last) { last = k; build(); } });
        ro.observe(box);
        startGuard();
      };
      img.src = stageMobile;
      const prevCleanup = () => { ro?.disconnect(); };
      cleanups.push(prevCleanup);
    } else
    new THREE.TextureLoader().load(src ?? stagePre, (t) => {
      if (disposed) return;
      t.colorSpace = THREE.SRGBColorSpace;
      t.userData.stage = true;
      tex = t;
      startGuard();
    });

    return () => {
      disposed = true;
      cleanups.forEach((f) => f());
      cancelAnimationFrame(raf);
      const viewer = (viewerStore as any).viewer;
      if (viewer && tex && viewer.scene.background === tex) viewer.scene.background = null;
      tex?.dispose();
    };
  }, [src, active, portrait]);

  return active && !portrait ? <img className="stage-img" src={src ?? stagePre} alt="" /> : null;
}

export default StageBackdrop;
