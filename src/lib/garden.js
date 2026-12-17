// The Forever Garden: every bouquet you've received or sent, with favourites
// and private notes. Backed by get_garden() and set_garden_note()
// (supabase/migrations/0004_garden.sql).

import { supabase } from './supabase';
import { cleanArrangement, cleanLetter } from '../components/studio/storage';

function fromGardenRow(row) {
  return {
    id: row.id,
    kind: row.kind, // 'received' | 'sent'
    arrangement: cleanArrangement({ items: row.flower_data, ...row.wrapping_data }),
    letter: cleanLetter({
      ...(row.letter_data ?? {}),
      title: row.title ?? '',
      message: row.message ?? '',
      signature: row.signature ?? '',
      anonymous: row.kind === 'received' && row.is_anonymous,
    }),
    otherName: row.other_name,
    otherUsername: row.other_username,
    anonymous: row.is_anonymous,
    date: row.happened_on,
    shareToken: row.share_token,
    favourite: row.is_favourite,
    note: row.note ?? '',
    notedOn: row.noted_on,
  };
}

export async function getGarden() {
  const { data, error } = await supabase.rpc('get_garden');
  if (error) throw error;
  return data.map(fromGardenRow).filter((b) => b.arrangement);
}

export async function getGardenItem(id) {
  const { data, error } = await supabase.rpc('get_garden', { p_id: id });
  if (error) throw error;
  return data?.[0] ? fromGardenRow(data[0]) : null;
}

export async function setGardenNote(id, note) {
  const { data, error } = await supabase.rpc('set_garden_note', { p_bouquet: id, p_note: note });
  if (error) throw error;
  return data ?? '';
}

export { keepBouquet as addFavourite, unkeepBouquet as removeFavourite } from './inbox';
