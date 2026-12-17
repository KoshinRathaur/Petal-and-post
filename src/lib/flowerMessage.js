// The language of flowers: what a bouquet's flowers say together, plus a few
// secret combinations that unlock a hidden message.

import { getItemDef, getItemVariant } from '../data/catalog';

// A combination matches when the bouquet holds every piece listed.
// 'rose:crimson' needs that colour; 'forgetmenot' accepts any colour.
export const SECRET_COMBINATIONS = [
  { needs: ['rose:crimson', 'tulip:pink', 'babysbreath'], line: 'I have fallen for you completely.' },
  { needs: ['rose:crimson', 'forgetmenot'], line: 'I love you, and I will never forget us.' },
  { needs: ['rose:ivory', 'pearls'], line: 'Will you start forever with me?' },
  { needs: ['tulip:white', 'olive'], line: 'I am sorry. Can we make peace?' },
  { needs: ['sunflower', 'daisy'], line: 'You make ordinary days feel like sunshine.' },
  { needs: ['peony', 'babysbreath'], line: 'Here is to a long and happy life.' },
  { needs: ['hydrangea', 'carnation'], line: 'Thank you for always understanding me.' },
  { needs: ['cherry', 'lily'], line: 'Every ending is a new beginning.' },
  { needs: ['lavender', 'forgetmenot'], line: 'I am thinking of you, even from far away.' },
];

// One entry per distinct flower and colour in the bouquet.
export function bouquetMeanings(items) {
  const seen = new Map();
  items.forEach((it) => {
    const def = getItemDef(it.type);
    const v = getItemVariant(it.type, it.variant);
    if (!def || !v) return;
    const key = `${it.type}-${v.id}`;
    if (!seen.has(key)) {
      seen.set(key, {
        key,
        name: def.variants.length > 1 ? `${v.name} ${def.name.toLowerCase()}` : def.name,
        note: v.note,
        type: it.type,
        variant: v.id,
      });
    }
  });
  return [...seen.values()];
}

// ["Gratitude", "Understanding", "A new beginning"] → "Gratitude, understanding and a new beginning"
// A meaning already inside a longer one is dropped ("Gratitude" when there's
// "Gratitude and gentle admiration"), and if any meaning has its own "and",
// semicolons keep the list readable.
export function joinMeanings(notes) {
  const kept = notes.filter((n) => !notes.some((m) => m !== n && m.toLowerCase().includes(n.toLowerCase())));
  const parts = kept.map((n, i) => (i === 0 ? n : n.charAt(0).toLowerCase() + n.slice(1)));
  if (parts.length <= 1) return parts[0] ?? '';
  const sep = parts.some((p) => p.includes(' and ')) ? '; ' : ', ';
  const last = sep === '; ' ? '; and ' : ' and ';
  return `${parts.slice(0, -1).join(sep)}${last}${parts[parts.length - 1]}`;
}

export function hiddenMessages(items) {
  const have = new Set();
  items.forEach((it) => {
    have.add(it.type);
    have.add(`${it.type}:${getItemVariant(it.type, it.variant)?.id}`);
  });
  return SECRET_COMBINATIONS.filter((c) => c.needs.every((n) => have.has(n))).map((c) => c.line);
}

export function flowerSaying(items) {
  const notes = [...new Set(bouquetMeanings(items).map((m) => m.note))];
  return { sentence: notes.length ? `${joinMeanings(notes)}.` : '', secrets: hiddenMessages(items) };
}
