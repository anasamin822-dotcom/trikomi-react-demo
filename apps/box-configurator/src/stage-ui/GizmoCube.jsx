/* Orientation cube gizmo (top-right of canvas). */

export function GizmoCube({ top = 'Top', front = 'Front', right = 'Right', size = 104, onTop, onFront, onRight }) {
  return (
    <svg className="gizmo" viewBox="0 0 104 108" width={size} height={Math.round(size * 108 / 104)}>
      <path d="M52 4 L98 29 L52 54 L6 29 Z" fill="#4B489E" stroke="#4B489E" strokeWidth="9" strokeLinejoin="round" onClick={onTop} style={{ cursor: 'pointer' }}/>
      <path d="M6 29 L52 54 L52 102 L6 77 Z" fill="#403D8E" stroke="#403D8E" strokeWidth="9" strokeLinejoin="round" onClick={onFront} style={{ cursor: 'pointer' }}/>
      <path d="M52 54 L98 29 L98 77 L52 102 Z" fill="#39367F" stroke="#39367F" strokeWidth="9" strokeLinejoin="round" onClick={onRight} style={{ cursor: 'pointer' }}/>
      <path d="M52 4 L98 29 L52 54 L6 29 Z" fill="none" stroke="#6360B8" strokeWidth="1.5" pointerEvents="none"/>
      <text pointerEvents="none" x="52" y="30" textAnchor="middle" fontSize="12" fill="#D2CFF5">{top}</text>
      <text pointerEvents="none" x="29" y="73" textAnchor="middle" fontSize="14.5" fill="#EEECFF">{front}</text>
      <text pointerEvents="none" x="75" y="73" textAnchor="middle" fontSize="14.5" fill="#E4E1FC">{right}</text>
    </svg>
  );
}
