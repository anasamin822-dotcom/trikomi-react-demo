import { Track } from './Track';
import { useEffect, useState } from 'react';
import { ArrowRightIcon, ChevronDownIcon, GearIcon } from './Icons';
/* Right configurator panel and its building blocks. */

export function Steps({ steps = [], active, onSelect = () => {} }) {
  return (
    <div className="steps">
      {steps.map(s => (
        <div key={s.num} className={'step' + (s.num === active ? ' active' : '')} onClick={() => onSelect(s.num)} style={{ cursor: 'pointer' }}>
          <span className="step-num">{s.num}</span>
          <span className="step-label">{s.label}</span>
        </div>
      ))}
    </div>
  );
}

export function ShapeCard({ label, thumb, selected, onClick }) {
  return (
    <div className={'card' + (selected ? ' selected' : '')} onClick={onClick} style={{ cursor: 'pointer' }}>
      {thumb}
      <div className="card-label">{label}</div>
    </div>
  );
}

export function ShapeCards({ shapes = [], selected, onSelect = () => {} }) {
  return (
    <div className="cards">
      {shapes.map(s => (
        <ShapeCard key={s.key} label={s.label} thumb={s.thumb} selected={s.key === selected} onClick={() => onSelect(s.key)}/>
      ))}
    </div>
  );
}

export function UnitToggle({ units = ['in', 'mm', 'cm'], active = 'mm', onSelect = () => {} }) {
  return (
    <div className="unit-toggle">
      {units.map(u => (
        <span key={u} className={'unit' + (u === active ? ' active' : '')} onClick={() => onSelect(u)} style={{ cursor: 'pointer' }}>{u}</span>
      ))}
    </div>
  );
}

/* fraction: 0..1 position of fill + thumb along the track.
 * onFraction: called while dragging; onValue: called with the typed value. */
function DimensionSlider({ label, value, fraction, onFraction = () => {}, onValue = () => {} }) {
  const pct = fraction * 100 + '%';
  const [text, setText] = useState(String(value));
  useEffect(() => { setText(String(value)); }, [value]);
  const commit = () => { const n = parseFloat(text); if (isFinite(n)) onValue(n); else setText(String(value)); };
  return (
    <div className="slider-row">
      <span className="slider-label">{label}</span>
      <Track className="track" fraction={fraction} onChange={onFraction}>
        <div className="fill" style={{ width: pct }}></div>
        <div className="thumb-dot" style={{ left: pct }}></div>
      </Track>
      <input
        className="val"
        value={text}
        inputMode="decimal"
        onChange={e => setText(e.target.value)}
        onBlur={commit}
        onKeyDown={e => { if (e.key === 'Enter') e.currentTarget.blur(); }}
      />
    </div>
  );
}

function MoreOptions({ title = 'More options', sub, onClick }) {
  return (
    <div className="more" onClick={onClick} style={{ cursor: 'pointer' }}>
      <GearIcon/>
      <div className="more-text">
        <div className="more-title">{title}</div>
        <div className="more-sub">{sub}</div>
      </div>
      <ChevronDownIcon/>
    </div>
  );
}

export function NextButton({ label, onClick }) {
  return (
    <div className="next-btn" onClick={onClick} style={{ cursor: 'pointer' }}>
      <span>{label}</span>
      <ArrowRightIcon/>
    </div>
  );
}

export function ControlPanel({
  steps, activeStep, title,
  shapes, selectedShape,
  units, activeUnit,
  dimensions,
  moreTitle, moreSub,
  nextLabel,
  open = true, showBody = true, extra, onStep, onNext,
  onSelectShape, onSelectUnit, onFraction, onValue, onMore,
}) {
  return (
    <div className={'panel' + (open ? '' : ' closed')}>
      <Steps steps={steps} active={activeStep} onSelect={onStep}/>
      <div className="panel-title">{title}</div>
      {extra && <div className="panel-extra sidebar-content">{extra}</div>}
      {showBody && !extra && (<>
      <ShapeCards shapes={shapes} selected={selectedShape} onSelect={onSelectShape}/>
      <div className="dim-row">
        <span className="dim-title">Dimensions</span>
        <UnitToggle units={units} active={activeUnit} onSelect={onSelectUnit}/>
      </div>
      {dimensions.map(d => (
        <DimensionSlider key={d.label} label={d.label} value={d.value} fraction={d.fraction} onFraction={f => onFraction(d.key, f)} onValue={v => onValue(d.key, v)}/>
      ))}
      </>)}
      {showBody && <MoreOptions title={moreTitle} sub={moreSub} onClick={onMore}/>}
      <NextButton label={nextLabel} onClick={onNext}/>
    </div>
  );
}
