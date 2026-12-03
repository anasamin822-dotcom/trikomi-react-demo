/* Draggable track: reports a 0..1 fraction while the pointer is down. */
export function Track({ className, fraction, onChange, children }) {
  const read = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    onChange(Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)));
  };
  return (
    <div
      className={className}
      style={{ touchAction: 'none', cursor: 'pointer' }}
      onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); read(e); }}
      onPointerMove={(e) => { if (e.buttons) read(e); }}
    >
      {children}
    </div>
  );
}
