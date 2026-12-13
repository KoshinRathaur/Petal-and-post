// Small line icons for the studio toolbar.
const base = { width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true };

export const UndoIcon = () => (
  <svg {...base}><path d="M9 14 L4 9 L9 4" /><path d="M4 9 H14 a6 6 0 0 1 0 12 H11" /></svg>
);
export const RedoIcon = () => (
  <svg {...base}><path d="M15 14 L20 9 L15 4" /><path d="M20 9 H10 a6 6 0 0 0 0 12 H13" /></svg>
);
export const ResetIcon = () => (
  <svg {...base}><path d="M4 7 H20" /><path d="M9 7 V4 H15 V7" /><path d="M6 7 L7 20 H17 L18 7" /></svg>
);
export const EyeIcon = () => (
  <svg {...base}><path d="M2 12 C 5 6 9 4 12 4 C 15 4 19 6 22 12 C 19 18 15 20 12 20 C 9 20 5 18 2 12 Z" /><circle cx="12" cy="12" r="3" /></svg>
);
export const SaveIcon = () => (
  <svg {...base}><path d="M12 21 C 6 16 3 12.5 3 9 a4.5 4.5 0 0 1 9 -1 a4.5 4.5 0 0 1 9 1 c0 3.5 -3 7 -9 12 Z" /></svg>
);
export const FolderIcon = () => (
  <svg {...base}><path d="M3 7 H9 L11 9 H21 V19 H3 Z" /></svg>
);
