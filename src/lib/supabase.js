// The one Supabase client for the whole app.
//
// The two values come from `.env.local` (on your computer) or from Vercel's
// Environment Variables (online). Vite only exposes variables whose names
// start with VITE_, and it bakes them into the JavaScript sent to the browser.
// That's why only the PUBLISHABLE key may ever go here: anyone can read it.
// What it can do is limited by the Row Level Security rules in the database.

import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

const looksSecret = typeof key === 'string' && (key.startsWith('sb_secret_') || key.includes('service_role'));
if (looksSecret) {
  // Refuse to run rather than ship an all-powerful key to every visitor.
  console.error(
    'Petal & Post: VITE_SUPABASE_PUBLISHABLE_KEY contains a SECRET key. Use the publishable key (sb_publishable_…) and rotate the secret one in Supabase.',
  );
}

export const isSupabaseConfigured = Boolean(url && key && !url.includes('your-project') && !looksSecret);

export const supabase = isSupabaseConfigured ? createClient(url, key) : null;

// Turn Supabase's technical error messages into sentences people can act on.
export function friendlyError(error) {
  const msg = error?.message ?? String(error ?? '');
  if (/Database error saving new user/i.test(msg)) return 'That username was taken a moment ago. Please choose another.';
  if (/already registered|already been registered/i.test(msg)) return 'There is already an account with this email. Sign in instead.';
  if (/Invalid login credentials/i.test(msg)) return "That email and password don't match. Check them and try again.";
  if (/Email not confirmed/i.test(msg)) return 'Confirm your email first. The link is in your inbox (check spam too).';
  if (/rate limit|too many/i.test(msg)) return 'Too many tries in a short time. Wait a minute and try again.';
  if (/Failed to fetch|NetworkError|network/i.test(msg)) return "Couldn't reach the server. Check your connection and try again.";
  if (/row-level security|permission denied/i.test(msg)) return "You don't have permission to do that.";
  return msg || 'Something went wrong. Please try again.';
}
