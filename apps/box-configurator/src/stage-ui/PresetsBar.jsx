import { useRef, useState } from 'react';
import { ChevronDownIcon, ChevronRightIcon } from './Icons';
/* Bottom-left presets strip: quick shape switcher.
 * shapes: [{ key, label, thumb }]; picking from the dropdown or a thumb
 * loads that template (same action as the shape cards in the panel). */

export function PresetsBar({ shapes = [], selected, onSelect = () => {} }) {
  const [open, setOpen] = useState(false);
  const rowRef = useRef(null);
  return (
    <div className="presets-bar">
      <div className="presets-drop">
        <div className="presets-drop-btn" onClick={() => setOpen(o => !o)}>
          <span className="presets-star">✦</span>
          <span>Presets</span>
          <ChevronDownIcon size={20}/>
        </div>
        {open && (
          <div className="presets-menu">
            {shapes.map(s => (
              <div key={s.key} className={'presets-item' + (s.key === selected ? ' active' : '')} onClick={() => { onSelect(s.key); setOpen(false); }}>
                {s.label}
              </div>
            ))}
          </div>
        )}
      </div>
      <div className="presets-row" ref={rowRef}>
        {shapes.map(s => (
          <div key={s.key} className={'presets-thumb' + (s.key === selected ? ' selected' : '')} title={s.label} onClick={() => onSelect(s.key)}>
            {s.thumb}
          </div>
        ))}
      </div>
      <div className="presets-next" onClick={() => rowRef.current?.scrollBy({ left: 200, behavior: 'smooth' })}>
        <ChevronRightIcon size={22} color="#C6C4E4"/>
      </div>
    </div>
  );
}
