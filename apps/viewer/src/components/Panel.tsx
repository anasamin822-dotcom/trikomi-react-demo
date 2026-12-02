import React from 'react';
import { MaterialCard } from './MaterialCard';
import { EnvironmentCard } from './EnvironmentCard';
import { LightingCard, Lighting } from './LightingCard';

import { Icon } from './Icon';

export function Panel({ light, onLight, open = true, onToggle, mat, onMat, env, onEnv }: { light: Lighting; onLight: (v: Lighting) => void; open?: boolean; onToggle?: () => void; mat: number; onMat: (i: number) => void; env: number; onEnv: (i: number) => void }) {
  return (
    <aside className={open ? 'panel' : 'panel closed'}>
      <button type="button" className="phandle" aria-label={open ? 'Collapse panel' : 'Open panel'} aria-expanded={open} onClick={onToggle}><Icon name="i-dn" /></button>
      <MaterialCard active={mat} onSelect={onMat} />
      <EnvironmentCard active={env} onSelect={onEnv} />
      <LightingCard value={light} onChange={onLight} />
    </aside>
  );
}
