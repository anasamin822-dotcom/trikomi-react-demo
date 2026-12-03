import { TrikomiLogo } from './Logo';
/* Top-left brand pill: logo + product name + subtitle. */

export function BrandPill({ name = 'Trikomi', sub = 'Packaging Studio' }) {
  return (
    <div className="brand">
      <TrikomiLogo/>
      <span className="brand-name">{name}</span>
      <span className="brand-divider"></span>
      <span className="brand-sub">{sub}</span>
    </div>
  );
}
