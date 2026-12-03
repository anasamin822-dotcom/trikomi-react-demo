import { Track } from './Track';
import { PlayIcon } from './Icons';
/* Bottom playback bar: play, fold slider, action chips.
 * actions: [{ key, label, icon }] - icon is a rendered element. */

export function BottomBar({ foldLabel = 'Fold', startLabel = 'Flat', endLabel = 'Folded', fraction = 0.503, actions = [], onPlay, onFraction = () => {} }) {
  const pct = fraction * 100 + '%';
  return (
    <div className="bar">
      <div className="play" onClick={onPlay} style={{ cursor: 'pointer' }}><PlayIcon/></div>
      <span className="bar-label">{foldLabel}</span>
      <span className="bar-end">{startLabel}</span>
      <Track className="bar-track" fraction={fraction} onChange={onFraction}>
        <div className="fill" style={{ width: pct }}></div>
        <div className="thumb-dot" style={{ left: pct }}></div>
      </Track>
      <span className="bar-end last">{endLabel}</span>
      {actions.map(a => (
        <div key={a.key} className="bar-btn" onClick={a.onClick} style={{ cursor: 'pointer' }}>
          {a.icon}
          <span>{a.label}</span>
        </div>
      ))}
    </div>
  );
}
