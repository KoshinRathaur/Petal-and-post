// Sign up and sign in share one page; `mode` decides which form shows.

import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import Page from '../components/layout/Page.jsx';
import NotConnected from '../components/ui/NotConnected.jsx';
import Bouquet from '../components/flowers/Bouquet.jsx';
import { useAuth } from '../auth/AuthProvider.jsx';
import { friendlyError } from '../lib/supabase';
import { USERNAME_PATTERN } from '../data/letters';
import './AuthPage.css';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD = 8;

const SIDE_STEMS = [
  { type: 'eucalyptus', variant: 'silver' },
  { type: 'peony', variant: 'blush' },
  { type: 'hydrangea', variant: 'lilac' },
  { type: 'tulip', variant: 'pink' },
  { type: 'forgetmenot', variant: 'blue' },
];

// Only allow returning to pages inside this site.
const safeNext = (value) => (value && value.startsWith('/') && !value.startsWith('//') ? value : '/profile');

export default function AuthPage({ mode }) {
  const isSignUp = mode === 'signup';
  const { configured, user, loading, signIn, signUp, checkUsername } = useAuth();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const next = safeNext(params.get('next'));

  const [form, setForm] = useState({ username: '', displayName: '', email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);
  const [confirmSent, setConfirmSent] = useState(false);
  const [nameStatus, setNameStatus] = useState('idle'); // idle | checking | free | taken | invalid | unknown
  const fields = useRef({});

  // Already signed in (or just came back from the confirmation email)? Move on.
  useEffect(() => {
    if (!loading && user) navigate(next, { replace: true });
  }, [loading, user, next, navigate]);

  // Check the username while they type, after a short pause.
  useEffect(() => {
    if (!isSignUp || !configured) return undefined;
    const name = form.username;
    if (!name) {
      setNameStatus('idle');
      return undefined;
    }
    if (!USERNAME_PATTERN.test(name)) {
      setNameStatus('invalid');
      return undefined;
    }
    setNameStatus('checking');
    let cancelled = false;
    const t = setTimeout(async () => {
      try {
        const free = await checkUsername(name);
        if (!cancelled) setNameStatus(free ? 'free' : 'taken');
      } catch {
        if (!cancelled) setNameStatus('unknown');
      }
    }, 450);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [form.username, isSignUp, configured, checkUsername]);

  if (!configured) return <NotConnected />;

  const set = (key) => (e) => {
    const value = key === 'username' ? e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, '').slice(0, 20) : e.target.value;
    setForm((f) => ({ ...f, [key]: value }));
  };

  const validate = () => {
    const found = {};
    if (isSignUp) {
      if (!USERNAME_PATTERN.test(form.username)) found.username = 'Use 3 to 20 lowercase letters, numbers or underscores.';
      else if (nameStatus === 'taken') found.username = 'That username is taken. Try another.';
      if (form.displayName.length > 50) found.displayName = 'Keep it under 50 characters.';
    }
    if (!EMAIL_PATTERN.test(form.email.trim())) found.email = 'Enter an email address like name@example.com.';
    if (isSignUp && form.password.length < MIN_PASSWORD) found.password = `Use at least ${MIN_PASSWORD} characters.`;
    if (!isSignUp && !form.password) found.password = 'Enter your password.';
    return found;
  };

  const submit = async (e) => {
    e.preventDefault();
    setFormError('');
    const found = validate();
    setErrors(found);
    const first = ['username', 'displayName', 'email', 'password'].find((k) => found[k]);
    if (first) {
      fields.current[first]?.focus();
      return;
    }
    setBusy(true);
    try {
      if (isSignUp) {
        const { needsConfirmation } = await signUp({
          email: form.email.trim(),
          password: form.password,
          username: form.username,
          displayName: form.displayName.trim(),
        });
        if (needsConfirmation) setConfirmSent(true);
      } else {
        await signIn({ email: form.email.trim(), password: form.password });
      }
    } catch (err) {
      setFormError(friendlyError(err));
    } finally {
      setBusy(false);
    }
  };

  const fieldProps = (key) => ({
    id: `auth-${key}`,
    ref: (el) => (fields.current[key] = el),
    value: form[key],
    onChange: set(key),
    'aria-invalid': errors[key] ? true : undefined,
    'aria-describedby': errors[key] ? `auth-${key}-error` : undefined,
  });
  const Err = ({ k }) =>
    errors[k] ? (
      <p className="field__error" id={`auth-${k}-error`}>
        {errors[k]}
      </p>
    ) : null;

  const nameHint = {
    checking: 'Checking…',
    free: 'Available',
    taken: 'Already taken',
    invalid: '3 to 20 lowercase letters, numbers or underscores',
    unknown: "Couldn't check right now; we'll check when you sign up",
  }[nameStatus];

  return (
    <Page className="container auth">
      <div className="auth__card">
        <div className="auth__art" aria-hidden="true">
          <Bouquet stems={SIDE_STEMS} paper="blush" ribbon={{ style: 'bow', color: 'rose' }} />
        </div>

        <div className="auth__body">
          {confirmSent ? (
            <div className="auth__sent" role="status">
              <h1>Check your email</h1>
              <p>
                We sent a confirmation link to <strong>{form.email}</strong>. Open it on this device and you&rsquo;ll be signed in.
              </p>
              <p className="auth__muted">Nothing there after a minute? Look in spam, or try signing up again.</p>
            </div>
          ) : (
            <>
              <h1>{isSignUp ? 'Make an account' : 'Welcome back'}</h1>
              <p className="auth__lede">
                {isSignUp ? 'Choose a username so people can send you flowers.' : 'Sign in to see your bouquets and your inbox.'}
              </p>
              {params.get('confirmed') && !isSignUp && <p className="auth__ok">Your email is confirmed. Sign in to continue.</p>}

              <form className="auth__form" onSubmit={submit} noValidate>
                {isSignUp && (
                  <>
                    <div className="field">
                      <label htmlFor="auth-username">Username</label>
                      <div className="field__prefix">
                        <span aria-hidden="true">@</span>
                        <input {...fieldProps('username')} type="text" autoComplete="username" autoCapitalize="none" spellCheck="false" />
                      </div>
                      {errors.username ? (
                        <Err k="username" />
                      ) : (
                        nameHint && (
                          <p className={`field__hint name-${nameStatus}`} aria-live="polite">
                            {nameHint}
                          </p>
                        )
                      )}
                    </div>
                    <div className="field">
                      <label htmlFor="auth-displayName">
                        Your name <span className="field__optional">optional</span>
                      </label>
                      <input {...fieldProps('displayName')} type="text" autoComplete="name" placeholder="How you sign your letters" />
                      <Err k="displayName" />
                    </div>
                  </>
                )}

                <div className="field">
                  <label htmlFor="auth-email">Email</label>
                  <input {...fieldProps('email')} type="email" autoComplete="email" inputMode="email" />
                  <Err k="email" />
                </div>

                <div className="field">
                  <label htmlFor="auth-password">Password</label>
                  <div className="field__password">
                    <input
                      {...fieldProps('password')}
                      type={showPassword ? 'text' : 'password'}
                      autoComplete={isSignUp ? 'new-password' : 'current-password'}
                    />
                    <button type="button" className="field__reveal" onClick={() => setShowPassword((v) => !v)} aria-pressed={showPassword}>
                      {showPassword ? 'Hide' : 'Show'}
                    </button>
                  </div>
                  {errors.password ? <Err k="password" /> : isSignUp && <p className="field__hint">At least {MIN_PASSWORD} characters.</p>}
                </div>

                {formError && (
                  <p className="form-error" role="alert">
                    {formError}
                  </p>
                )}

                <button type="submit" className="btn btn--primary auth__submit" disabled={busy}>
                  {busy ? (isSignUp ? 'Making your account…' : 'Signing in…') : isSignUp ? 'Make my account' : 'Sign in'}
                </button>
              </form>

              <p className="auth__switch">
                {isSignUp ? (
                  <>
                    Already have an account? <Link to={`/signin?next=${encodeURIComponent(next)}`}>Sign in</Link>
                  </>
                ) : (
                  <>
                    New here? <Link to={`/signup?next=${encodeURIComponent(next)}`}>Make an account</Link>
                  </>
                )}
              </p>
            </>
          )}
        </div>
      </div>
    </Page>
  );
}
