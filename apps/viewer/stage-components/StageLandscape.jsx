import { useEffect, useRef } from 'react';
import './StageLandscape.css';

/**
 * 1600x900 purple podium stage, pure CSS (no image).
 * The background is drawn at its native 1600x900 pixels, then scaled to fit,
 * so the gradient strips stay on whole pixels (no blur, no banding).
 * Children render on top, filling the stage.
 */
export default function StageLandscape({ className = '', style, children, ...rest }) {
  const box = useRef(null);
  const bg = useRef(null);
  useEffect(() => {
    const fit = () => {
      if (!box.current || !bg.current) return;
      bg.current.style.transform = `scale(${box.current.clientWidth / 1600})`;
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(box.current);
    return () => ro.disconnect();
  }, []);
  return (
    <div ref={box} className={`vsl-stage ${className}`.trim()} style={style} {...rest}>
      <div ref={bg} className="vsl-stage-bg" />
      <div className="vsl-stage-content">{children}</div>
    </div>
  );
}
