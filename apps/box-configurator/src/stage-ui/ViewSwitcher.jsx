/* Top-center segmented view switch.
 * views: [{ key, label, icon }] - icon is a function receiving { active }. */

export function ViewSwitcher({ views = [], active, onSelect = () => {} }) {
  return (
    <div className="seg">
      {views.map(v => (
        <div key={v.key} className={'seg-item' + (v.key === active ? ' active' : '')} onClick={() => onSelect(v.key)} style={{ cursor: 'pointer' }}>
          {v.icon({ active: v.key === active })}
          <span className="seg-label-full">{v.label}</span>
          <span className="seg-label-short">{v.short || v.label}</span>
        </div>
      ))}
    </div>
  );
}
