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
      { id: 'crimson', name: 'Crimson', petal: '#B5485A', deep: '#82293B', light: '#D9808C', note: 'Deep, certain love' },
      { id: 'blush', name: 'Blush', petal: '#E8B4B8', deep: '#C98A92', light: '#F6DADB', note: 'Gratitude and gentle admiration' },
      { id: 'ivory', name: 'Ivory', petal: '#F3EEE4', deep: '#D2C6AE', light: '#FFFFFF', note: 'A new beginning' },
      { id: 'honey', name: 'Honey', petal: '#EDCB76', deep: '#C99A3E', light: '#F7E3A8', note: 'Friendship and joy' },
    ],
  },
  {
    id: 'tulip',
    name: 'Tulip',
    latin: 'Tulipa',
    meaning: 'Uncomplicated, open-hearted affection.',
    category: 'love',
    variants: [
      { id: 'pink', name: 'Pink', petal: '#E39AAE', deep: '#C06E86', light: '#F4C9D4', note: 'Care and good wishes' },
      { id: 'butter', name: 'Butter', petal: '#F0D774', deep: '#CDAE3F', light: '#F8EAB0', note: 'Cheerful thoughts' },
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
      { id: 'golden', name: 'Golden', petal: '#E8B931', deep: '#C98E1C', light: '#F3D36B', note: 'Adoration' },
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
      { id: 'blush', name: 'Blush', petal: '#EEB9C3', deep: '#D08B9B', light: '#F8DCE2', note: 'Bashful romance' },
      { id: 'coral', name: 'Coral', petal: '#EE9F8C', deep: '#CC7564', light: '#F7CCC0', note: 'Warm wishes' },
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
      { id: 'stargazer', name: 'Stargazer', petal: '#E58FAE', deep: '#B85479', light: '#F6CFDD', note: 'Ambition and encouragement' },
    ],
  },
  {
    id: 'lavender',
    name: 'Lavender',
    latin: 'Lavandula',
    meaning: 'Devotion, calm, and a deep breath.',
    category: 'calm',
    variants: [
      { id: 'purple', name: 'Purple', petal: '#9C8DC8', deep: '#6F5FA6', light: '#C3B8E2', note: 'Serenity' },
    ],
  },
  {
    id: 'cherry',
    name: 'Cherry blossom',
    latin: 'Prunus serrulata',
    meaning: 'The beauty of moments that do not last.',
    category: 'remembrance',
    variants: [
      { id: 'pale', name: 'Pale pink', petal: '#F4C7D1', deep: '#D98FA3', light: '#FBE6EB', note: 'Fleeting beauty' },
    ],
  },
  {
    id: 'forgetmenot',
    name: 'Forget-me-not',
    latin: 'Myosotis',
    meaning: 'Remembrance. I will hold on to this.',
    category: 'remembrance',
    variants: [
      { id: 'blue', name: 'Sky blue', petal: '#8FB2E3', deep: '#5B82C2', light: '#C2D6F2', note: 'True remembrance' },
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
      { id: 'blue', name: 'Blue', petal: '#93A9DA', deep: '#6C83BE', light: '#C4D0EE', note: 'Understanding' },
      { id: 'pink', name: 'Pink', petal: '#E3A9C3', deep: '#C27C9E', light: '#F2D2E1', note: 'Heartfelt feeling' },
      { id: 'lilac', name: 'Lilac', petal: '#B6A3D6', deep: '#8D78B8', light: '#D9CDEC', note: 'Gratitude' },
    ],
  },
  {
    id: 'carnation',
    name: 'Carnation',
    latin: 'Dianthus caryophyllus',
    meaning: 'Admiration that has lasted a long time.',
    category: 'gratitude',
    variants: [
      { id: 'pink', name: 'Pink', petal: '#EBA1B5', deep: '#C9718C', light: '#F6CAD6', note: "A mother's love" },
      { id: 'red', name: 'Red', petal: '#C84B5E', deep: '#96303F', light: '#E2808E', note: 'Admiration' },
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

// Curated starting points. Phase 2 (the studio) opens these as templates.
export const COLLECTIONS = [
  {
    id: 'thank-you',
    title: 'For saying thank you',
    blurb: 'Hydrangea for being understood, blush roses for gratitude.',
    wrap: '#DCE3EE',
    ribbon: '#8E9CC7',
    stems: [
      { type: 'hydrangea', variant: 'blue' },
      { type: 'rose', variant: 'blush' },
      { type: 'carnation', variant: 'pink' },
      { type: 'hydrangea', variant: 'lilac' },
      { type: 'babysbreath', variant: 'white' },
    ],
  },
  {
    id: 'sorry',
    title: 'For saying sorry',
    blurb: 'White tulips ask for forgiveness. Lavender keeps it calm.',
    wrap: '#E9E4F0',
    ribbon: '#6F5FA6',
    stems: [
      { type: 'lavender', variant: 'purple' },
      { type: 'tulip', variant: 'white' },
      { type: 'babysbreath', variant: 'white' },
      { type: 'tulip', variant: 'white' },
      { type: 'lavender', variant: 'purple' },
    ],
  },
  {
    id: 'new-start',
    title: 'For a new start',
    blurb: 'Daisies, ivory roses and a branch of cherry blossom.',
    wrap: '#F1E3E6',
    ribbon: '#C98A92',
    stems: [
      { type: 'cherry', variant: 'pale' },
      { type: 'daisy', variant: 'white' },
      { type: 'rose', variant: 'ivory' },
      { type: 'daisy', variant: 'white' },
      { type: 'lily', variant: 'white' },
    ],
  },
  {
    id: 'just-because',
    title: 'For no reason at all',
    blurb: 'Sunflowers and butter tulips. Nothing needs explaining.',
    wrap: '#EFE8CF',
    ribbon: '#1E3A33',
    stems: [
      { type: 'tulip', variant: 'butter' },
      { type: 'sunflower', variant: 'golden' },
      { type: 'daisy', variant: 'white' },
      { type: 'sunflower', variant: 'golden' },
      { type: 'forgetmenot', variant: 'blue' },
    ],
  },
];
