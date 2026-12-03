import { ArrowRightIcon, ChevronDownIcon, GearIcon } from './Icons';
/* Right configurator panel and its building blocks. */

export function Steps({ steps = [], active }) {
  return (
    <div className="steps">
      {steps.map(s => (
        <div key={s.num} className={'step' + (s.num === active ? ' active' : '')}>
          <span className="step-num">{s.num}</span>
          <span className="step-label">{s.label}</span>
        </div>
      ))}
    </div>
  );
}

export function ShapeCard({ label, thumb, selected }) {
  return (
    <div className={'card' + (selected ? ' selected' : '')}>
      {thumb}
      <div className="card-label">{label}</div>
    </div>
  );
}

export function ShapeCards({ shapes = [], selected }) {
  return (
    <div className="cards">
      {shapes.map(s => (
        <ShapeCard key={s.key} label={s.label} thumb={s.thumb} selected={s.key === selected}/>
      ))}
    </div>
  );
}

export function UnitToggle({ units = ['in', 'mm', 'cm'], active = 'mm' }) {
  return (
    <div className="unit-toggle">
      {units.map(u => (
        <span key={u} className={'unit' + (u === active ? ' active' : '')}>{u}</span>
      ))}
    </div>
  );
}

/* fraction: 0..1 position of fill + thumb along the track */
export function DimensionSlider({ label, value, fraction }) {
  const pct = fraction * 100 + '%';
  return (
    <div className="slider-row">
      <span className="slider-label">{label}</span>
      <div className="track">
        <div className="fill" style={{ width: pct }}></div>
        <div className="thumb-dot" style={{ left: pct }}></div>
      </div>
      <span className="val">{value}</span>
    </div>
  );
}

export function MoreOptions({ title = 'More options', sub }) {
  return (
    <div className="more">
      <GearIcon/>
      <div className="more-text">
        <div className="more-title">{title}</div>
        <div className="more-sub">{sub}</div>
      </div>
      <ChevronDownIcon/>
    </div>
  );
}

export function NextButton({ label }) {
  return (
    <div className="next-btn">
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
}) {
  return (
    <div className="panel">
      <Steps steps={steps} active={activeStep}/>
      <div className="panel-title">{title}</div>
      <ShapeCards shapes={shapes} selected={selectedShape}/>
      <div className="dim-row">
        <span className="dim-title">Dimensions</span>
        <UnitToggle units={units} active={activeUnit}/>
      </div>
      {dimensions.map(d => (
        <DimensionSlider key={d.label} label={d.label} value={d.value} fraction={d.fraction}/>
      ))}
      <MoreOptions title={moreTitle} sub={moreSub}/>
      <NextButton label={nextLabel}/>
    </div>
  );
}
