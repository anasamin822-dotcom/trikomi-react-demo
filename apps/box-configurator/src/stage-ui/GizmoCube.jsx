/* Orientation cube gizmo (top-right of canvas): frosted-glass cube, soft glowing edges. */

export function GizmoCube({ top = 'Top', front = 'Front', right = 'Right', size = 104, onTop, onFront, onRight }) {
  return (
    <svg className="gizmo" viewBox="0 0 104 108" width={size} height={Math.round(size * 108 / 104)}>
      <defs>
        <linearGradient id="gz-glass-top" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#B9A8FF" stopOpacity="0.34"/>
          <stop offset="1" stopColor="#8E7CF0" stopOpacity="0.16"/>
        </linearGradient>
        <linearGradient id="gz-glass-front" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#9B8AF5" stopOpacity="0.22"/>
          <stop offset="1" stopColor="#6E5CD0" stopOpacity="0.10"/>
        </linearGradient>
        <linearGradient id="gz-glass-right" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7E6BE0" stopOpacity="0.16"/>
          <stop offset="1" stopColor="#5347A8" stopOpacity="0.08"/>
        </linearGradient>
        <filter id="gz-edge-glow" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="1.6" result="b"/>
          <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
      </defs>
      {/* glass faces (click targets) */}
      <path d="M52 6 L96 30 L52 54 L8 30 Z" fill="url(#gz-glass-top)" onClick={onTop} style={{ cursor: 'pointer' }}/>
      <path d="M8 30 L52 54 L52 102 L8 78 Z" fill="url(#gz-glass-front)" onClick={onFront} style={{ cursor: 'pointer' }}/>
      <path d="M52 54 L96 30 L96 78 L52 102 Z" fill="url(#gz-glass-right)" onClick={onRight} style={{ cursor: 'pointer' }}/>
      {/* soft glowing edges */}
      <g fill="none" stroke-linecap="round" stroke-linejoin="round" filter="url(#gz-edge-glow)" pointerEvents="none">
        <path d="M52 6 L96 30 L52 54 L8 30 Z" stroke="#CFC4FF" strokeWidth="1.7" opacity="0.95"/>
        <path d="M8 30 L8 78 M96 30 L96 78 M52 54 L52 102" stroke="#AFA0F2" strokeWidth="1.4" opacity="0.8"/>
        <path d="M8 78 L52 102 L96 78" stroke="#8E7DE0" strokeWidth="1.3" opacity="0.65"/>
      </g>
      {/* sheen on the top face */}
      <path d="M52 12 L86 30 L52 48 L18 30 Z" fill="#FFFFFF" opacity="0.07" pointerEvents="none"/>
      {/* labels sheared onto each face plane */}
      <text pointerEvents="none" textAnchor="middle" fontSize="16" fontWeight="600" fill="#EDEAFF" transform="matrix(0.527 0.287 -0.527 0.287 52 33)">{top}</text>
      <text pointerEvents="none" textAnchor="middle" fontSize="14.5" fontWeight="600" fill="#F2F0FF" transform="matrix(0.878 0.479 0 1 30 72)">{front}</text>
      <text pointerEvents="none" textAnchor="middle" fontSize="14.5" fontWeight="600" fill="#E4E0FC" transform="matrix(0.878 -0.479 0 1 74 72)">{right}</text>
    </svg>
  );
}
