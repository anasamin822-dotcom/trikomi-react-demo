/* Trikomi logo mark (faceted T). */

export function TrikomiLogo({ width = 34, height = 38 }) {
  return (
    <svg className="logo" viewBox="0 0 34 38" width={width} height={height}>
      <path d="M3 2.5 L17 2.5 L14 14 L3.5 14 Q1 14 1.2 11.5 L1.8 5 Q2 2.5 3 2.5 Z" fill="#9F8BFA" stroke="#9F8BFA" strokeWidth="1.5" strokeLinejoin="round"/>
      <path d="M17 2.5 L30.5 2.5 Q32.5 2.5 32.3 5 L31.5 11.5 Q31 14 28.5 14 L20 14 Z" fill="#5A21E0" stroke="#5A21E0" strokeWidth="1.5" strokeLinejoin="round"/>
      <path d="M12.5 14.5 L21.5 14.5 L24 28 L17 36.5 L10 28 Z" fill="#712BF5" stroke="#712BF5" strokeWidth="1.5" strokeLinejoin="round"/>
    </svg>
  );
}
