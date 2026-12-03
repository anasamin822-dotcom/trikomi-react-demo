/* Left vertical rail of round tool buttons.
 * tools: [{ key, icon }] - icon is a rendered element. */

export function ToolRail({ tools = [] }) {
  return (
    <div className="tools">
      {tools.map(t => (
        <div key={t.key} className="tool-circle">{t.icon}</div>
      ))}
    </div>
  );
}
