// Reading and writing bouquets in the Supabase database.
//
// The app works with { arrangement, letter }. The database has columns.
// toRow() and fromRow() translate between the two, in one place.

import { supabase } from './supabase';
import { cleanArrangement, cleanLetter } from '../components/studio/storage';

const COLUMNS = 'id, title, flower_data, wrapping_data, letter_data, message, sender_signature, is_anonymous, created_at, sent_at';

export function toRow(arrangement, letter) {
  return {
    title: letter?.title?.trim() || null,
    flower_data: arrangement.items,
    wrapping_data: { paper: arrangement.paper, ribbon: arrangement.ribbon },
    letter_data: letter
      ? {
          theme: letter.theme,
          paper: letter.paper,
          font: letter.font,
          stamp: letter.stamp,
          seal: letter.seal,
          corners: letter.corners,
          recipient: letter.recipient || null, // who it's meant for; the real link is made when sending (Phase 5)
        }
      : null,
    message: letter?.message?.trim() || null,
    sender_signature: letter && !letter.anonymous ? letter.signature.trim() || null : null,
    is_anonymous: letter?.anonymous ?? false,
  };
}

export function fromRow(row) {
  const arrangement = cleanArrangement({ items: row.flower_data, ...row.wrapping_data });
  const hasLetter = row.letter_data || row.message;
  const letter = hasLetter
    ? cleanLetter({
        ...(row.letter_data ?? {}),
        recipient: row.letter_data?.recipient ?? '',
        title: row.title ?? '',
        message: row.message ?? '',
        signature: row.sender_signature ?? '',
        anonymous: row.is_anonymous,
      })
    : null;
  return { id: row.id, savedAt: row.created_at, arrangement, letter, sent: Boolean(row.sent_at), cloud: true };
}

export async function saveToCloud(arrangement, letter = null) {
  const { data, error } = await supabase.from('bouquets').insert(toRow(arrangement, letter)).select(COLUMNS).single();
  if (error) throw error;
  return fromRow(data);
}

// Row Level Security already limits this to the signed-in person's bouquets,
// so there's no need to filter by sender here.
export async function listMyBouquets() {
  const { data, error } = await supabase.from('bouquets').select(COLUMNS).order('created_at', { ascending: false }).limit(60);
  if (error) throw error;
  return data.map(fromRow).filter((b) => b.arrangement);
}

export async function deleteFromCloud(id) {
  const { error } = await supabase.from('bouquets').delete().eq('id', id);
  if (error) throw error;
}
