import { useEffect, useRef } from 'react';
import './Stage.css';

/**
 * 900x1600 purple podium stage, pure CSS (no image).
 * The background is drawn at its native 900x1600 pixels, then scaled to fit,
 * so the gradient strips stay on whole pixels (no blur, no banding).
 * Fills its parent (give the parent a height); the background covers the box
 * and is centre-cropped when the parent is not exactly 9:16. Children render on top.
 */
export default function Stage({ className = '', style, children, ...rest }) {
  const box = useRef(null);
  const bg = useRef(null);
  useEffect(() => {
    const fit = () => {
      if (!box.current || !bg.current) return;
      const w = box.current.clientWidth, h = box.current.clientHeight;
      const k = Math.max(w / 900, h / 1600); // cover: fill the box, centre-crop
      bg.current.style.transform = `translate(${(w - 900 * k) / 2}px, ${(h - 1600 * k) / 2}px) scale(${k})`;
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(box.current);
    return () => ro.disconnect();
  }, []);
  return (
    <div ref={box} className={`vs-stage ${className}`.trim()} style={style} {...rest}>
      <div ref={bg} className="vs-stage-bg" />
      <div className="vs-stage-content">{children}</div>
    </div>
  );
}
