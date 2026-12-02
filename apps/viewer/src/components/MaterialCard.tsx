import React, { useState } from 'react';
import { CardHeader, Swatch } from './controls';
import ic from '../assets/ic_mat.png';
import sw1 from '../assets/sw1.png'; import sw2 from '../assets/sw2.png'; import sw3 from '../assets/sw3.png';
import sw4 from '../assets/sw4.png'; import sw5 from '../assets/sw5.png'; import sw6 from '../assets/sw6.png';

const MATS = [['Chrome', sw1], ['Black', sw2], ['Silver', sw3], ['Gold', sw4], ['Violet', sw5], ['Grey', sw6]];

export function MaterialCard({ active, onSelect }: { active: number; onSelect: (i: number) => void }) {
  const sel = active, setSel = onSelect;
  return (
    <div className="card" id="c-mat">
      <CardHeader img={ic} title="Material" />
      <div className="sw">
        {MATS.map(([label, src], i) => (
          <Swatch key={label} src={src} label={label} on={sel === i} onClick={() => setSel(i)} />
        ))}
      </div>
    </div>
  );
}
