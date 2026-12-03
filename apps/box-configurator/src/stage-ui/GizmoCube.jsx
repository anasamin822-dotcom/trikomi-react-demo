/* Orientation cube gizmo (top-right of canvas). */

export function GizmoCube({ top = 'Top', front = 'Front', right = 'Right', size = 104, onTop, onFront, onRight }) {
  return (
    <svg className="gizmo" viewBox="0 0 104 108" width={size} height={Math.round(size * 108 / 104)}>
      <defs>
        <linearGradient id="gz-top" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8E6BFF"/>
          <stop offset="1" stopColor="#6A3FF0"/>
        </linearGradient>
        <linearGradient id="gz-front" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4F44C4"/>
          <stop offset="1" stopColor="#3A3199"/>
        </linearGradient>
        <linearGradient id="gz-right" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#372DA3"/>
          <stop offset="1" stopColor="#262072"/>
        </linearGradient>
      </defs>
      {/* soft glow behind the cube */}
      <path d="M52 8 L94 31 L94 75 L52 98 L10 75 L10 31 Z" fill="#6A24FF" opacity="0.22"/>
      <path d="M52 4 L98 29 L52 54 L6 29 Z" fill="url(#gz-top)" stroke="#6A3FF0" strokeWidth="8" strokeLinejoin="round" onClick={onTop} style={{ cursor: 'pointer' }}/>
      <path d="M6 29 L52 54 L52 102 L6 77 Z" fill="url(#gz-front)" stroke="#3A3199" strokeWidth="8" strokeLinejoin="round" onClick={onFront} style={{ cursor: 'pointer' }}/>
      <path d="M52 54 L98 29 L98 77 L52 102 Z" fill="url(#gz-right)" stroke="#262072" strokeWidth="8" strokeLinejoin="round" onClick={onRight} style={{ cursor: 'pointer' }}/>
      {/* crisp edges so the three faces read clearly */}
      <g stroke="#B9A8FF" strokeWidth="1.4" strokeLinecap="round" opacity="0.9" pointerEvents="none" fill="none">
        <path d="M52 54 L52 100"/>
        <path d="M52 54 L8 30.5"/>
        <path d="M52 54 L96 30.5"/>
        <path d="M52 6 L96 30.5"/>
        <path d="M52 6 L8 30.5"/>
        <path d="M8 30.5 L8 75"/>
        <path d="M96 30.5 L96 75"/>
        <path d="M8 75 L52 100"/>
        <path d="M96 75 L52 100"/>
      </g>
      <text pointerEvents="none" x="52" y="31" textAnchor="middle" fontSize="12.5" fontWeight="600" fill="#F4F1FF" stroke="#2A1B5E" strokeWidth="3" paintOrder="stroke">{top}</text>
      <text pointerEvents="none" x="29" y="74" textAnchor="middle" fontSize="14" fontWeight="600" fill="#F4F1FF" stroke="#211852" strokeWidth="3" paintOrder="stroke">{front}</text>
      <text pointerEvents="none" x="75" y="74" textAnchor="middle" fontSize="14" fontWeight="600" fill="#F4F1FF" stroke="#1B1445" strokeWidth="3" paintOrder="stroke">{right}</text>
    </svg>
  );
}
