// The recipient's side: the inbox, opening envelopes, keeping bouquets.
// Everything goes through database functions (supabase/migrations/0003_inbox.sql)
// that only ever return bouquets sent to the signed-in person.

import { supabase } from './supabase';
import { cleanArrangement, cleanLetter } from '../components/studio/storage';

function fromInboxRow(row) {
  return {
    id: row.id,
    arrangement: cleanArrangement({ items: row.flower_data, ...row.wrapping_data }),
    letter: cleanLetter({
      ...(row.letter_data ?? {}),
      title: row.title ?? '',
      message: row.message ?? '',
      signature: row.signature ?? '',
      anonymous: row.is_anonymous,
    }),
    from: row.sender_name, // null when sent anonymously
    fromUsername: row.sender_username, // null when sent anonymously
    anonymous: row.is_anonymous,
    sentOn: row.sent_on,
    opened: row.is_opened,
    kept: row.is_kept,
  };
}

export async function getInbox() {
  const { data, error } = await supabase.rpc('get_inbox');
  if (error) throw error;
  return data.map(fromInboxRow).filter((b) => b.arrangement);
}

export async function getInboxItem(id) {
  const { data, error } = await supabase.rpc('get_inbox', { p_id: id });
  if (error) throw error;
  return data?.[0] ? fromInboxRow(data[0]) : null;
}

export async function markOpened(id) {
  const { error } = await supabase.rpc('mark_opened', { p_bouquet: id });
  if (error) throw error;
}

export async function getUnreadCount() {
  const { data, error } = await supabase.rpc('unread_count');
  if (error) throw error;
  return data ?? 0;
}

// Keeping a bouquet = a row in saved_bouquets (the Forever Garden, Phase 7).
// The database only allows it for bouquets you can actually see.
export async function keepBouquet(bouquetId) {
  const { error } = await supabase.from('saved_bouquets').insert({ bouquet_id: bouquetId });
  if (error && error.code !== '23505') throw error; // 23505 = already kept, which is fine
}

export async function unkeepBouquet(bouquetId) {
  const { error } = await supabase.from('saved_bouquets').delete().eq('bouquet_id', bouquetId);
  if (error) throw error;
}
