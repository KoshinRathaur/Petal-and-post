// The flower register.
// Each flower has a general meaning, and each colour variant can carry its own
// nuance (the Victorian "language of flowers"). Later, in Phase 4, this same
// list gets copied into the Supabase FLOWERS table, but the app can always fall
// back to this local file, so the homepage never depends on the network.

export const FLOWERS = [
  {
    id: 'rose',
    name: 'Rose',
    latin: 'Rosa',
    meaning: 'Love, in all its quiet and loud forms.',
    category: 'love',
    variants: [
      { id: 'crimson', name: 'Crimson', petal: '#C2364D', deep: '#8A1F33', light: '#E5788A', note: 'Deep, certain love' },
      { id: 'blush', name: 'Blush', petal: '#F0A3AE', deep: '#D46F80', light: '#FAD0D6', note: 'Gratitude and gentle admiration' },
      { id: 'ivory', name: 'Ivory', petal: '#F3EEE4', deep: '#D2C6AE', light: '#FFFFFF', note: 'A new beginning' },
      { id: 'honey', name: 'Honey', petal: '#F4C34F', deep: '#D99A1F', light: '#FAE08C', note: 'Friendship and joy' },
    ],
  },
  {
    id: 'tulip',
    name: 'Tulip',
    latin: 'Tulipa',
    meaning: 'Uncomplicated, open-hearted affection.',
    category: 'love',
    variants: [
      { id: 'pink', name: 'Pink', petal: '#F07FA0', deep: '#CE4E77', light: '#FBC3D3', note: 'Care and good wishes' },
      { id: 'butter', name: 'Butter', petal: '#F6D445', deep: '#D9AE16', light: '#FBE992', note: 'Cheerful thoughts' },
      { id: 'white', name: 'White', petal: '#F4F1EA', deep: '#D2CAB8', light: '#FFFFFF', note: 'Forgiveness' },
    ],
  },
  {
    id: 'sunflower',
    name: 'Sunflower',
    latin: 'Helianthus',
    meaning: 'Loyalty, and turning towards the people who warm you.',
    category: 'joy',
    variants: [
      { id: 'golden', name: 'Golden', petal: '#F5B700', deep: '#D98A00', light: '#FFD84D', note: 'Adoration' },
    ],
  },
  {
    id: 'daisy',
    name: 'Daisy',
    latin: 'Bellis perennis',
    meaning: 'Innocence, cheer, and loyal friendship.',
    category: 'friendship',
    variants: [
      { id: 'white', name: 'White', petal: '#FBFAF6', deep: '#D3CFC3', light: '#FFFFFF', note: 'A fresh start' },
    ],
  },
  {
    id: 'peony',
    name: 'Peony',
    latin: 'Paeonia',
    meaning: 'A happy life and good fortune to come.',
    category: 'joy',
    variants: [
      { id: 'blush', name: 'Blush', petal: '#F4A7BA', deep: '#DC7491', light: '#FCD5DF', note: 'Bashful romance' },
      { id: 'coral', name: 'Coral', petal: '#F7866E', deep: '#DD5A45', light: '#FCC0B1', note: 'Warm wishes' },
      { id: 'ivory', name: 'Ivory', petal: '#F5F0E6', deep: '#D6CBB4', light: '#FFFFFF', note: 'A happy life' },
    ],
  },
  {
    id: 'lily',
    name: 'Lily',
    latin: 'Lilium',
    meaning: 'Renewal, and a fresh page.',
    category: 'calm',
    variants: [
      { id: 'white', name: 'White', petal: '#F7F4EE', deep: '#D3C8B6', light: '#FFFFFF', note: 'Renewal and sympathy' },
      { id: 'stargazer', name: 'Stargazer', petal: '#EE6E9D', deep: '#C23A6E', light: '#F9BBD1', note: 'Ambition and encouragement' },
    ],
  },
  {
    id: 'lavender',
    name: 'Lavender',
    latin: 'Lavandula',
    meaning: 'Devotion, calm, and a deep breath.',
    category: 'calm',
    variants: [
      { id: 'purple', name: 'Purple', petal: '#8E76D1', deep: '#5E45AE', light: '#BBAAEB', note: 'Serenity' },
    ],
  },
  {
    id: 'cherry',
    name: 'Cherry blossom',
    latin: 'Prunus serrulata',
    meaning: 'The beauty of moments that do not last.',
    category: 'remembrance',
    variants: [
      { id: 'pale', name: 'Pale pink', petal: '#F7B5C6', deep: '#E57F9D', light: '#FDE1E8', note: 'Fleeting beauty' },
    ],
  },
  {
    id: 'forgetmenot',
    name: 'Forget-me-not',
    latin: 'Myosotis',
    meaning: 'Remembrance. I will hold on to this.',
    category: 'remembrance',
    variants: [
      { id: 'blue', name: 'Sky blue', petal: '#6FA0F0', deep: '#3D6FD1', light: '#B4CEF8', note: 'True remembrance' },
    ],
  },
  {
    id: 'babysbreath',
    name: "Baby's breath",
    latin: 'Gypsophila',
    meaning: 'Everlasting, sincere affection.',
    category: 'love',
    variants: [
      { id: 'white', name: 'White', petal: '#FDFCF8', deep: '#CFCBBF', light: '#FFFFFF', note: 'Purity of heart' },
    ],
  },
  {
    id: 'hydrangea',
    name: 'Hydrangea',
    latin: 'Hydrangea macrophylla',
    meaning: 'Heartfelt gratitude for being understood.',
    category: 'gratitude',
    variants: [
      { id: 'blue', name: 'Blue', petal: '#7E9CEB', deep: '#5470D0', light: '#BCCBF6', note: 'Understanding' },
      { id: 'pink', name: 'Pink', petal: '#EE90BA', deep: '#D05D93', light: '#F8CBDF', note: 'Heartfelt feeling' },
      { id: 'lilac', name: 'Lilac', petal: '#A88BE0', deep: '#7D5CC5', light: '#D3C4F2', note: 'Gratitude' },
    ],
  },
  {
    id: 'carnation',
    name: 'Carnation',
    latin: 'Dianthus caryophyllus',
    meaning: 'Admiration that has lasted a long time.',
    category: 'gratitude',
    variants: [
      { id: 'pink', name: 'Pink', petal: '#F28AAA', deep: '#D35A80', light: '#FBC2D3', note: "A mother's love" },
      { id: 'red', name: 'Red', petal: '#D63650', deep: '#A21F37', light: '#EC7A8C', note: 'Admiration' },
      { id: 'white', name: 'White', petal: '#F7F3EC', deep: '#D4CAB8', light: '#FFFFFF', note: 'Good luck' },
    ],
  },
];

export const getFlower = (id) => FLOWERS.find((f) => f.id === id);

export const getVariant = (flowerId, variantId) => {
  const flower = getFlower(flowerId);
  if (!flower) return null;
  return flower.variants.find((v) => v.id === variantId) ?? flower.variants[0];
};
