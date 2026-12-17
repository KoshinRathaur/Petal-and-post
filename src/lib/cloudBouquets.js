// Reading and writing bouquets in the Supabase database.
//
// The app works with { arrangement, letter }. The database has columns.
// toRow() and fromRow() translate between the two, in one place.

import { supabase } from './supabase';
import { cleanArrangement, cleanLetter } from '../components/studio/storage';

const COLUMNS =
  'id, title, flower_data, wrapping_data, letter_data, message, sender_signature, is_anonymous, created_at, sent_at, scheduled_at, share_token, ' +
  // bouquets has two links to profiles (sender and recipient), so we name which one we mean
  'recipient:profiles!bouquets_recipient_id_fkey(username)';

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
          signFont: letter.signFont,
          stamp: letter.stamp,
          seal: letter.seal,
          corners: letter.corners,
          recipient: letter.recipient || null, // who it's meant for; the real link is made when sending (Phase 5)
          replyTo: letter.replyTo || null, // the name of the bouquet this one answers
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
        replyTo: row.letter_data?.replyTo ?? '',
        title: row.title ?? '',
        message: row.message ?? '',
        signature: row.sender_signature ?? '',
        anonymous: row.is_anonymous,
      })
    : null;
  return {
    id: row.id,
    savedAt: row.created_at,
    arrangement,
    letter,
    sent: Boolean(row.sent_at),
    sentAt: row.sent_at,
    arrivesOn: row.scheduled_at ?? row.sent_at, // later than sentAt for capsules
    shareToken: row.share_token,
    recipientUsername: row.recipient?.username ?? null,
    cloud: true,
  };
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

/* ---------------- Phase 5: sending ---------------- */

export const shareUrl = (token) => `${window.location.origin}/b/${token}`;

// Look people up by username or name. Only signed-in people can search
// (the database rules say so), and you never appear in your own results.
export async function searchPeople(query, myId) {
  const q = query.toLowerCase().replace(/[^a-z0-9_ ]/g, '').trim();
  if (q.length < 2) return [];
  const { data, error } = await supabase
    .from('profiles')
    .select('id, username, display_name')
    .or(`username.ilike."${q}%",display_name.ilike."%${q}%"`)
    .neq('id', myId)
    .order('username')
    .limit(8);
  if (error) throw error;
  return data;
}

// Sending happens inside the database (see supabase/migrations/0002_sending.sql),
// which checks the draft, the recipient and the daily limit before anything changes.
// deliverAt: a Date for a message capsule, or null to send right away.
export async function sendBouquet(bouquetId, username, anonymous, deliverAt = null) {
  const { data, error } = await supabase.rpc('send_bouquet', {
    p_bouquet: bouquetId,
    p_recipient: username || null,
    p_anonymous: anonymous,
    p_deliver_at: deliverAt ? deliverAt.toISOString() : null,
  });
  if (error) throw error;
  const row = data?.[0];
  return {
    token: row.link_token,
    recipientUsername: row.recipient_username,
    sentOn: row.sent_on,
    arrivesOn: row.arrives_on,
    scheduled: Boolean(deliverAt),
  };
}

export async function getSharedBouquet(token) {
  const { data, error } = await supabase.rpc('get_shared_bouquet', { p_token: token });
  if (error) throw error;
  return data?.[0] ?? null;
}
