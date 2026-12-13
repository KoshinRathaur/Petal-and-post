// Ready-made bouquets. The homepage shows the first four as collections;
// the studio offers all of them in template mode.
export const TEMPLATES = [
  {
    id: 'thank-you',
    title: 'For saying thank you',
    blurb: 'Hydrangea for being understood, blush roses for gratitude.',
    paper: 'airmail',
    ribbon: { style: 'bow', color: 'blue' },
    stems: [
      { type: 'eucalyptus', variant: 'silver' },
      { type: 'rose', variant: 'blush' },
      { type: 'hydrangea', variant: 'blue' },
      { type: 'carnation', variant: 'pink' },
      { type: 'hydrangea', variant: 'lilac' },
      { type: 'babysbreath', variant: 'white' },
    ],
  },
  {
    id: 'sorry',
    title: 'For saying sorry',
    blurb: 'White tulips ask for forgiveness. Lavender and olive keep it calm.',
    paper: 'lilac',
    ribbon: { style: 'tails', color: 'lilac' },
    stems: [
      { type: 'lavender', variant: 'purple' },
      { type: 'tulip', variant: 'white' },
      { type: 'olive', variant: 'silver' },
      { type: 'tulip', variant: 'white' },
      { type: 'lavender', variant: 'purple' },
      { type: 'babysbreath', variant: 'white' },
    ],
  },
  {
    id: 'new-start',
    title: 'For a new start',
    blurb: 'Daisies, ivory roses and a branch of cherry blossom.',
    paper: 'blush',
    ribbon: { style: 'bow', color: 'rose' },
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
    paper: 'butter',
    ribbon: { style: 'twine', color: 'spruce' },
    stems: [
      { type: 'tulip', variant: 'butter' },
      { type: 'sunflower', variant: 'golden' },
      { type: 'daisy', variant: 'white' },
      { type: 'sunflower', variant: 'golden' },
      { type: 'forgetmenot', variant: 'blue' },
    ],
  },
  {
    id: 'birthday',
    title: 'For a birthday',
    blurb: 'Coral peonies for a happy year, and a butterfly for luck.',
    paper: 'kraft',
    ribbon: { style: 'tails', color: 'crimson' },
    stems: [
      { type: 'tulip', variant: 'pink' },
      { type: 'peony', variant: 'coral' },
      { type: 'carnation', variant: 'red' },
      { type: 'peony', variant: 'blush' },
      { type: 'fern', variant: 'green' },
      { type: 'pearls', variant: 'gold' },
    ],
    extras: [{ type: 'butterfly', variant: 'butter', x: 430, y: 150, rotation: 14, scale: 1.1 }],
  },
  {
    id: 'courage',
    title: 'For when it is hard',
    blurb: 'Stargazer lilies for courage, sunflowers to turn towards.',
    paper: 'ink',
    ribbon: { style: 'bow', color: 'gold' },
    stems: [
      { type: 'fern', variant: 'green' },
      { type: 'lily', variant: 'stargazer' },
      { type: 'sunflower', variant: 'golden' },
      { type: 'forgetmenot', variant: 'blue' },
      { type: 'lily', variant: 'stargazer' },
      { type: 'eucalyptus', variant: 'silver' },
    ],
  },
];

export const COLLECTIONS = TEMPLATES.slice(0, 4);
export const getTemplate = (id) => TEMPLATES.find((t) => t.id === id);
