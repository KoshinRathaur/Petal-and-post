// Phase 2 keeps bouquets in the browser's localStorage, on this device only.
// In Phase 4 "Save" will write to the Supabase database instead, so bouquets
// follow you to any device and can be sent to other people.

import { getItemDef } from '../../data/catalog';
import { getPaper } from '../../data/wrapping';

const DRAFT_KEY = 'petal-post:studio-draft';
const SAVED_KEY = 'petal-post:saved-bouquets';

export const EMPTY_ARRANGEMENT = { items: [], paper: 'airmail', ribbon: { style: 'bow', color: 'spruce' } };

// Never trust data read back from storage: drop anything we can't draw.
export function cleanArrangement(raw) {
  if (!raw || !Array.isArray(raw.items)) return null;
  const items = raw.items
    .filter((it) => it && getItemDef(it.type) && Number.isFinite(it.x) && Number.isFinite(it.y))
    .map((it) => ({
      id: String(it.id),
      type: it.type,
      variant: it.variant,
      x: it.x,
      y: it.y,
      rotation: Number.isFinite(it.rotation) ? it.rotation : 0,
      scale: Number.isFinite(it.scale) ? it.scale : 1.6,
    }));
  return {
    items,
    paper: getPaper(raw.paper).id,
    ribbon: { style: raw.ribbon?.style ?? 'bow', color: raw.ribbon?.color ?? 'spruce' },
  };
}

function read(key) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : null;
  } catch {
    return null;
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export const loadDraft = () => cleanArrangement(read(DRAFT_KEY));
export const saveDraft = (arrangement) => write(DRAFT_KEY, arrangement);

export function listSaved() {
  const list = read(SAVED_KEY);
  if (!Array.isArray(list)) return [];
  return list
    .map((entry) => ({ ...entry, arrangement: cleanArrangement(entry.arrangement) }))
    .filter((entry) => entry.arrangement);
}

export function saveBouquet(arrangement) {
  const entry = { id: `b${Date.now().toString(36)}`, savedAt: new Date().toISOString(), arrangement };
  const ok = write(SAVED_KEY, [entry, ...listSaved()].slice(0, 30));
  return ok ? entry : null;
}

export function deleteSaved(id) {
  write(SAVED_KEY, listSaved().filter((entry) => entry.id !== id));
}
