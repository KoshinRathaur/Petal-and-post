// Keeps track of who is signed in and shares it with every page.
//
//   const { user, profile, signIn, signOut } = useAuth();
//
// Supabase stores the session in the browser, so a refresh keeps you signed in.

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { getUnreadCount } from '../lib/inbox';

const AuthContext = createContext(null);

const PROFILE_COLUMNS = 'id, username, display_name, avatar_url, created_at';

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [profile, setProfile] = useState(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  // 1. Who is signed in right now, and listen for changes (sign in, sign out, token refresh)
  useEffect(() => {
    if (!supabase) return undefined;
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setLoading(false);
    });
    const { data } = supabase.auth.onAuthStateChange((_event, next) => setSession(next));
    return () => data.subscription.unsubscribe();
  }, []);

  const userId = session?.user?.id ?? null;

  // 2. Load their profile row whenever the signed-in person changes
  const loadProfile = useCallback(async () => {
    if (!supabase || !userId) {
      setProfile(null);
      return;
    }
    setProfileLoading(true);
    const { data, error } = await supabase.from('profiles').select(PROFILE_COLUMNS).eq('id', userId).maybeSingle();
    if (error) console.error('Could not load profile', error);
    setProfile(data ?? null);
    setProfileLoading(false);
  }, [userId]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  // 3. How many envelopes are waiting. Checked on sign-in, every minute,
  //    and whenever you come back to the tab.
  const refreshUnread = useCallback(async () => {
    if (!supabase || !userId) {
      setUnreadCount(0);
      return;
    }
    try {
      setUnreadCount(await getUnreadCount());
    } catch {
      /* the inbox SQL (0003) may not be installed yet; just show no badge */
    }
  }, [userId]);

  useEffect(() => {
    refreshUnread();
    if (!userId) return undefined;
    const timer = setInterval(refreshUnread, 60_000);
    const onFocus = () => refreshUnread();
    window.addEventListener('focus', onFocus);
    return () => {
      clearInterval(timer);
      window.removeEventListener('focus', onFocus);
    };
  }, [userId, refreshUnread]);

  /* ---------- actions ---------- */

  const signUp = useCallback(async ({ email, password, username, displayName }) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        // read by the database trigger that creates the profile row
        data: { username, display_name: displayName || null },
        emailRedirectTo: `${window.location.origin}/signin?confirmed=1`,
      },
    });
    if (error) throw error;
    // With "Confirm email" on, there is no session until they click the link.
    return { needsConfirmation: !data.session };
  }, []);

  const signIn = useCallback(async ({ email, password }) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
  }, []);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    setProfile(null);
  }, []);

  const updateProfile = useCallback(
    async (patch) => {
      const { data, error } = await supabase.from('profiles').update(patch).eq('id', userId).select(PROFILE_COLUMNS).single();
      if (error) throw error;
      setProfile(data);
      return data;
    },
    [userId],
  );

  const checkUsername = useCallback(async (candidate) => {
    const { data, error } = await supabase.rpc('username_available', { candidate });
    if (error) throw error;
    return data === true;
  }, []);

  const value = useMemo(
    () => ({
      configured: isSupabaseConfigured,
      loading,
      session,
      user: session?.user ?? null,
      profile,
      profileLoading,
      signUp,
      signIn,
      signOut,
      updateProfile,
      checkUsername,
      refreshProfile: loadProfile,
      unreadCount,
      refreshUnread,
    }),
    [loading, session, profile, profileLoading, signUp, signIn, signOut, updateProfile, checkUsername, loadProfile, unreadCount, refreshUnread],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
