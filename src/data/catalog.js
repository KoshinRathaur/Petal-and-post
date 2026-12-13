// One place to look up anything that can go in a bouquet: flowers, greenery or extras.
import { FLOWERS } from './flowers';
import { DECOR } from './decor';

const ALL = [...FLOWERS.map((f) => ({ ...f, group: 'flowers' })), ...DECOR];
const BY_ID = Object.fromEntries(ALL.map((item) => [item.id, item]));

export const getItemDef = (type) => BY_ID[type] ?? null;

export const getItemVariant = (type, variantId) => {
  const def = BY_ID[type];
  if (!def) return null;
  return def.variants.find((v) => v.id === variantId) ?? def.variants[0];
};

// Where the item pivots inside its 120 x 200 drawing box.
export const pivotOf = (type) => (BY_ID[type]?.anchor === 'center' ? { x: 60, y: 62 } : { x: 60, y: 200 });

// How far the flower head sits from the pivot (used for selection handles).
export const headOffsetOf = (type) => (BY_ID[type]?.anchor === 'center' ? 0 : 138);
