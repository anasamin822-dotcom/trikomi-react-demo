/* Trikomi logo (the repo's real logo asset). */
import logoUrl from '../assets/trikomi-logo.png';

export function TrikomiLogo({ width = 46, height = 46 }) {
  return <img className="logo" src={logoUrl} width={width} height={height} alt="Trikomi" style={{ objectFit: 'contain' }} />;
}
