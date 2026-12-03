/* Top-center segmented view switch.
 * views: [{ key, label, icon }] - icon is a function receiving { active }. */

export function ViewSwitcher({ views = [], active }) {
  return (
    <div className="seg">
      {views.map(v => (
        <div key={v.key} className={'seg-item' + (v.key === active ? ' active' : '')}>
          {v.icon({ active: v.key === active })}
          <span>{v.label}</span>
        </div>
      ))}
    </div>
  );
}
