import React from 'react';
import { Icon } from './Icon';
import { OptionRow, SliderRow, Toggle } from './controls';

export type Lighting = {
  on: boolean; intensity: number; rotation: number; sky: number;
  shadows: boolean; reflections: boolean; bloom: boolean; dof: boolean;
};
export const DEFAULT_LIGHTING: Lighting = {
  on: true, intensity: 82, rotation: 69, sky: 94, shadows: true, reflections: true, bloom: true, dof: false,
};

export function LightingCard({ value, onChange }: { value: Lighting; onChange: (v: Lighting) => void }) {
  const set = (patch: Partial<Lighting>) => onChange({ ...value, ...patch });
  return (
    <div className="card" id="c-light">
      <div className="lh">
        <span className="ic"><Icon name="i-sun" /></span>
        <span className="t">Lighting</span>
        <Toggle on={value.on} onToggle={() => set({ on: !value.on })} label="Lighting" />
      </div>
      <SliderRow id="sl1" label="Intensity" icon="i-sun" value={value.intensity} display={(value.intensity / 82).toFixed(1)} onChange={(v) => set({ intensity: v })} />
      <SliderRow id="sl2" label="Rotation" icon="i-rot" value={value.rotation} display={Math.round((value.rotation / 69) * 120) + '\u00b0'} onChange={(v) => set({ rotation: v })} />
      <SliderRow id="sl3" label="Sky Light" icon="i-sky" value={value.sky} display={((value.sky / 94) * 0.8).toFixed(1)} onChange={(v) => set({ sky: v })} />
      <OptionRow id="op1" icon="i-shdw" label="Shadows" on={value.shadows} onToggle={() => set({ shadows: !value.shadows })} />
      <OptionRow id="op2" icon="i-rfl" label="Reflections" on={value.reflections} onToggle={() => set({ reflections: !value.reflections })} />
      <OptionRow id="op3" icon="i-bloom" label="Bloom" on={value.bloom} onToggle={() => set({ bloom: !value.bloom })} />
      <OptionRow id="op4" icon="i-dof" label="DOF" on={value.dof} onToggle={() => set({ dof: !value.dof })} />
    </div>
  );
}
