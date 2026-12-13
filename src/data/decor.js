// Greenery and little extras for the studio. Same shape as a flower entry,
// so the drawing code and the studio treat them the same way.
//
// anchor: 'stem'   -> the item pivots and is positioned at the bottom of its stem
// anchor: 'center' -> the item pivots and is positioned at its middle (no stem)

export const DECOR = [
  {
    id: 'eucalyptus',
    name: 'Eucalyptus',
    meaning: 'Protection and a fresh breath of air.',
    group: 'greenery',
    variants: [{ id: 'silver', name: 'Silver dollar', petal: '#8DB8A8', deep: '#5F9282', light: '#B9D6CB', note: 'Protection' }],
  },
  {
    id: 'fern',
    name: 'Fern',
    meaning: 'Sincerity, and shelter.',
    group: 'greenery',
    variants: [{ id: 'green', name: 'Green', petal: '#5FA05A', deep: '#3F7D3D', light: '#8CC587', note: 'Sincerity' }],
  },
  {
    id: 'olive',
    name: 'Olive branch',
    meaning: 'Peace, and making up.',
    group: 'greenery',
    variants: [{ id: 'silver', name: 'Silver green', petal: '#A3B88A', deep: '#6E8457', light: '#C9D7B4', note: 'Peace' }],
  },
  {
    id: 'pearls',
    name: 'Pearl spray',
    meaning: 'A little shine, just because.',
    group: 'extras',
    variants: [
      { id: 'white', name: 'Pearl', petal: '#FBF8F1', deep: '#A99D84', light: '#FFFFFF', note: 'A little shine' },
      { id: 'gold', name: 'Gold', petal: '#E9C46A', deep: '#B98A2C', light: '#F7E2A6', note: 'A little shine' },
    ],
  },
  {
    id: 'butterfly',
    name: 'Butterfly',
    meaning: 'Change, and lightness of heart.',
    group: 'extras',
    anchor: 'center',
    variants: [
      { id: 'blue', name: 'Blue', petal: '#6FA0F0', deep: '#2E5BB8', light: '#C8DAFA', note: 'Lightness of heart' },
      { id: 'butter', name: 'Butter', petal: '#F6D445', deep: '#B88A10', light: '#FBEBA0', note: 'Lightness of heart' },
      { id: 'rose', name: 'Rose', petal: '#F28AAA', deep: '#B8436A', light: '#FBD0DD', note: 'Lightness of heart' },
    ],
  },
];
