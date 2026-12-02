import React from 'react';
import { Icon } from './Icon';

export function Toggle({ on, onToggle, label }: { on: boolean; onToggle: () => void; label?: string }) {
  return <button type="button" className={on ? 'tg on' : 'tg'} aria-label={label} onClick={onToggle} />;
}

export function Swatch({ src, label, on, onClick }: { src: string; label: string; on: boolean; onClick: () => void }) {
  return <button type="button" className={on ? 'on' : ''} style={{ backgroundImage: `url(${src})` }} aria-label={label} onClick={onClick} />;
}

export const EnvThumb = Swatch;

export function SliderRow({
  id, label, icon, value, display, onChange,
}: { id: string; label: string; icon: string; value: number; display: string; onChange: (v: number) => void }) {
  return (
    <div className="sl" id={id}>
      <div className="lb">{label}</div>
      <div className="row">
        <Icon name={icon} className="i ic" />
        <input
          type="range" min={0} max={100} value={value}
          style={{ ['--p' as any]: value + '%' }}
          onChange={(e) => onChange(+e.target.value)}
        />
        <output>{display}</output>
      </div>
    </div>
  );
}

export function OptionRow({ id, icon, label, on, onToggle }: { id: string; icon: string; label: string; on: boolean; onToggle: () => void }) {
  return (
    <div className="opt" id={id}>
      <span className="chip"><Icon name={icon} /></span>
      <span className="t">{label}</span>
      <Toggle on={on} onToggle={onToggle} label={label} />
    </div>
  );
}

export function CardHeader({ icon, img, title }: { icon?: string; img?: string; title: string }) {
  return (
    <h3>
      <span className="ic">{img ? <img src={img} alt="" /> : <Icon name={icon!} />}</span>
      <span className="t">{title}</span>
    </h3>
  );
}
