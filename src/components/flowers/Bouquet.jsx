// Turns a simple list of stems into a full arrangement and draws it.
//   <Bouquet stems={[{ type: 'rose', variant: 'blush' }, ...]} paper="airmail" />
//
// The studio uses `arrangementFromStems` to load templates.

import { useMemo } from 'react';
import BouquetScene, { GATHER } from './BouquetScene.jsx';

// Fan the stems out: a taller back row and a shorter front row.
export function autoArrange(stems) {
  const back = stems.filter((_, i) => i % 2 === 0);
  const front = stems.filter((_, i) => i % 2 === 1);
  const place = (row, spread, scale, dip) =>
    row.map((stem, i) => {
      const t = row.length === 1 ? 0 : (i / (row.length - 1)) * 2 - 1; // -1 … 1
      return { ...stem, rotation: t * spread, scale: scale - Math.abs(t) * dip };
    });
  return [...place(back, 28, 1.85, 0.15), ...place(front, 21, 1.45, 0.08)];
}

let counter = 0;
export const newId = () => `i${Date.now().toString(36)}${(counter++).toString(36)}`;

export function arrangementFromStems({ stems, extras = [], paper = 'airmail', ribbon = { style: 'bow', color: 'spruce' } }) {
  const items = autoArrange(stems).map((s) => ({
    id: newId(),
    type: s.type,
    variant: s.variant,
    x: GATHER.x,
    y: GATHER.y,
    rotation: Math.round(s.rotation),
    scale: +(s.scale * 1.5).toFixed(2),
  }));
  const extraItems = extras.map((e) => ({ id: newId(), ...e }));
  return { items: [...items, ...extraItems], paper, ribbon };
}

export default function Bouquet({ stems, extras, paper, ribbon, ...rest }) {
  const key = JSON.stringify([stems, extras, paper, ribbon]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const arrangement = useMemo(() => arrangementFromStems({ stems, extras, paper, ribbon }), [key]);
  return <BouquetScene arrangement={arrangement} {...rest} />;
}
