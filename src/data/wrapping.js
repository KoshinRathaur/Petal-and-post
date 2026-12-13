// Wrapping papers and ribbons for the studio.

export const PAPERS = [
  { id: 'airmail', name: 'Airmail blue', color: '#B9CCF0', pattern: 'airmail' },
  { id: 'blush', name: 'Blush tissue', color: '#F5C2CB' },
  { id: 'butter', name: 'Butter vellum', color: '#F5E09A' },
  { id: 'lilac', name: 'Lilac tissue', color: '#D8C9F2' },
  { id: 'sage', name: 'Sage tissue', color: '#B9D6B8' },
  { id: 'kraft', name: 'Kraft paper', color: '#D6A876', pattern: 'kraft' },
  { id: 'ink', name: 'Midnight', color: '#27375E', pattern: 'stars' },
  { id: 'none', name: 'No wrapping', color: null },
];

export const RIBBON_STYLES = [
  { id: 'bow', name: 'Bow' },
  { id: 'tails', name: 'Long tails' },
  { id: 'twine', name: 'Twine' },
];

export const RIBBON_COLORS = [
  { id: 'spruce', name: 'Spruce', color: '#1E3A33' },
  { id: 'rose', name: 'Rose', color: '#D46F80' },
  { id: 'crimson', name: 'Crimson', color: '#A21F37' },
  { id: 'blue', name: 'Cornflower', color: '#4766C9' },
  { id: 'lilac', name: 'Lilac', color: '#7D5CC5' },
  { id: 'gold', name: 'Gold', color: '#D9A520' },
  { id: 'ivory', name: 'Ivory', color: '#F7F3EA' },
];

export const getPaper = (id) => PAPERS.find((p) => p.id === id) ?? PAPERS[0];
export const getRibbonColor = (id) => RIBBON_COLORS.find((r) => r.id === id) ?? RIBBON_COLORS[0];
