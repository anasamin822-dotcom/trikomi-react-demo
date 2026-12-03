/* Shared SVG icon set. Size / stroke colour are props; geometry matches the mockup. */

export function CubeIcon({ size = 26, color = '#fff', strokeWidth = 1.8 }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke={color} strokeWidth={strokeWidth} strokeLinejoin="round">
      <path d="M12 2.5 L21 7.5 L21 16.5 L12 21.5 L3 16.5 L3 7.5 Z"/>
      <path d="M3 7.5 L12 12.5 L21 7.5"/>
      <path d="M12 12.5 L12 21.5"/>
    </svg>
  );
}

export function GridIcon({ size = 26, color = '#C6C4E4' }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke={color} strokeWidth="1.8" strokeLinejoin="round">
      <rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/>
      <rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/>
      <rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/>
      <rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/>
    </svg>
  );
}

export function SplitIcon({ size = 26, color = '#C6C4E4' }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke={color} strokeWidth="1.8" strokeLinejoin="round">
      <rect x="3" y="4.5" width="18" height="15" rx="2.5"/>
      <path d="M12 4.5 L12 19.5"/>
    </svg>
  );
}

export function HomeIcon({ size = 28, color = '#fff' }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke={color} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 11.5 L12 4.5 L20 11.5"/>
      <path d="M6.5 9.5 L6.5 19.5 L17.5 19.5 L17.5 9.5"/>
    </svg>
  );
}

export function PlusIcon({ size = 28, color = '#fff' }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke={color} strokeWidth="1.9" strokeLinecap="round">
      <path d="M12 5 L12 19"/><path d="M5 12 L19 12"/>
    </svg>
  );
}

export function MinusIcon({ size = 28, color = '#fff' }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke={color} strokeWidth="1.9" strokeLinecap="round">
      <path d="M5 12 L19 12"/>
    </svg>
  );
}

export function ExpandIcon({ size = 28, color = '#fff' }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke={color} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 4 L4 4 L4 9"/><path d="M15 4 L20 4 L20 9"/>
      <path d="M9 20 L4 20 L4 15"/><path d="M15 20 L20 20 L20 15"/>
    </svg>
  );
}

export function GearIcon({ size = 30, color = '#E8E6F8' }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke={color} strokeWidth="1.7" strokeLinecap="round">
      <circle cx="12" cy="12" r="3.4"/>
      <path strokeWidth="2.6" d="M12 3.4 L12 6 M12 18 L12 20.6 M3.4 12 L6 12 M18 12 L20.6 12 M5.9 5.9 L7.7 7.7 M16.3 16.3 L18.1 18.1 M18.1 5.9 L16.3 7.7 M7.7 16.3 L5.9 18.1"/>
    </svg>
  );
}

export function ChevronDownIcon({ size = 24, color = '#C6C4E4' }) {
  return (
    <svg className="more-chev" viewBox="0 0 24 24" width={size} height={size} fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 9.5 L12 15.5 L18 9.5"/>
    </svg>
  );
}

export function ChevronLeftIcon({ size = 24, color = '#C6C4E4' }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14.5 6 L8.5 12 L14.5 18"/>
    </svg>
  );
}

export function ChevronRightIcon({ size = 24, color = '#C6C4E4' }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9.5 6 L15.5 12 L9.5 18"/>
    </svg>
  );
}

export function ArrowRightIcon({ size = 26, color = '#fff' }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke={color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 12 L20 12 M14 6 L20 12 L14 18"/>
    </svg>
  );
}

export function PlayIcon({ size = 26 }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size}><path d="M8 5.2 L19 12 L8 18.8 Z" fill="#fff"/></svg>
  );
}

export function TextIcon({ size = 26, color = '#EDEDFB' }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round">
      <path d="M6.5 5.5 L17.5 5.5 M12 5.5 L12 19"/>
    </svg>
  );
}

export function ImageIcon({ size = 26, color = '#EDEDFB' }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke={color} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4.5" width="18" height="15" rx="2.5"/>
      <circle cx="9" cy="10" r="1.6"/>
      <path d="M4.5 17 L10 12 L14 15.5 L17 12.8 L20 16"/>
    </svg>
  );
}

export function DownloadIcon({ size = 26, color = '#fff' }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 4 L12 14 M7.5 9.5 L12 14 L16.5 9.5"/>
      <path d="M4.5 15.5 L4.5 18.5 Q4.5 20 6 20 L18 20 Q19.5 20 19.5 18.5 L19.5 15.5"/>
    </svg>
  );
}
