import React, { useState } from 'react';
import { CardHeader, EnvThumb } from './controls';
import e1 from '../assets/env1.png'; import e2 from '../assets/env2.png'; import e3 from '../assets/env3.png'; import e4 from '../assets/env4.png';

const ENVS = [['Fireplace', e1], ['Dresden Station Night', e2], ['Cowboy Town Hall', e3], ['Castle Cellar', e4]];

export function EnvironmentCard({ active, onSelect }: { active: number; onSelect: (i: number) => void }) {
  const sel = active, setSel = onSelect;
  return (
    <div className="card" id="c-env">
      <CardHeader icon="i-cube" title="Environment" />
      <div className="env">
        {ENVS.map(([label, src], i) => (
          <EnvThumb key={label} src={src} label={label} on={sel === i} onClick={() => setSel(i)} />
        ))}
      </div>
    </div>
  );
}
