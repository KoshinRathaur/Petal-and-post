// For now (Phases 2 and 3) we keep bouquets in the browser's localStorage, on this device only.
// In Phase 4 "Save" will write to the Supabase database instead, so bouquets
// follow you to any device and can be sent to other people.

import { getItemDef } from '../../data/catalog';
import { getPaper } from '../../data/wrapping';
import { EMPTY_LETTER, LIMITS } from '../../data/letters';

const DRAFT_KEY = 'petal-post:studio-draft';
const SAVED_KEY = 'petal-post:saved-bouquets';
const LETTER_KEY = 'petal-post:letter-draft';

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

// Letters get the same care: keep only known fields, as text, within limits.
export function cleanLetter(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const text = (v, max) => (typeof v === 'string' ? v.slice(0, max) : '');
  const pick = (k) => (typeof raw[k] === 'string' ? raw[k] : EMPTY_LETTER[k]);
  return {
    theme: pick('theme'),
    paper: pick('paper'),
    font: pick('font'),
    signFont: pick('signFont'),
    stamp: pick('stamp'),
    seal: pick('seal'),
    corners: pick('corners'),
    title: text(raw.title, LIMITS.title),
    recipient: text(raw.recipient, 20),
    message: text(raw.message, LIMITS.message),
    signature: text(raw.signature, LIMITS.signature),
    anonymous: raw.anonymous === true,
    replyTo: text(raw.replyTo, 80), // the name of the bouquet this one answers, if any
  };
}

export const loadLetterDraft = () => cleanLetter(read(LETTER_KEY));
export const saveLetterDraft = (letter) => write(LETTER_KEY, letter);

export function listSaved() {
  const list = read(SAVED_KEY);
  if (!Array.isArray(list)) return [];
  return list
    .map((entry) => ({ ...entry, arrangement: cleanArrangement(entry.arrangement), letter: cleanLetter(entry.letter) }))
    .filter((entry) => entry.arrangement);
}

// `letter` is optional: a bouquet can be saved before its letter is written.
export function saveBouquet(arrangement, letter = null) {
  const entry = { id: `b${Date.now().toString(36)}`, savedAt: new Date().toISOString(), arrangement, letter };
  const ok = write(SAVED_KEY, [entry, ...listSaved()].slice(0, 30));
  return ok ? entry : null;
}

export function deleteSaved(id) {
  write(SAVED_KEY, listSaved().filter((entry) => entry.id !== id));
}
