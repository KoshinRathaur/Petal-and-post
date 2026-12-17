// Step 3: send the bouquet, to a person or as a private link.

import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import Steps from '../studio/Steps.jsx';
import PreviewScene from '../letter/PreviewScene.jsx';
import NotConnected from '../ui/NotConnected.jsx';
import WaxSeal from '../ui/WaxSeal.jsx';
import FlowerArt from '../flowers/FlowerArt.jsx';
import CardButton from '../ui/CardButton.jsx';
import { useAuth } from '../../auth/AuthProvider.jsx';
import { friendlyError } from '../../lib/supabase';
import { saveToCloud, searchPeople, sendBouquet, shareUrl } from '../../lib/cloudBouquets';
import { EMPTY_ARRANGEMENT, loadDraft, loadLetterDraft, saveDraft, saveLetterDraft } from '../studio/storage';
import { EMPTY_LETTER, validateLetter } from '../../data/letters';
import './SendPage.css';

// Dates for the capsule picker, in the person's own time zone.
const pad = (n) => String(n).padStart(2, '0');
const toDateInput = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const inDays = (n) => new Date(Date.now() + n * 864e5);
export const arrivalText = (iso) =>
  new Date(iso).toLocaleString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit' });

function Initial({ person }) {
  return (
    <span className="person__initial" aria-hidden="true">
      {(person.display_name || person.username).charAt(0).toUpperCase()}
    </span>
  );
}

function LinkBox({ url }) {
  const [copied, setCopied] = useState(false);
  const inputRef = useRef(null);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      inputRef.current?.select(); // older browsers: select it so they can press Ctrl+C
      document.execCommand?.('copy');
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };
  const canShare = typeof navigator !== 'undefined' && navigator.share;
  return (
    <div className="linkbox">
      <label htmlFor="share-link" className="visually-hidden">
        Private link
      </label>
      <input id="share-link" ref={inputRef} readOnly value={url} onFocus={(e) => e.target.select()} />
      <button type="button" className="btn btn--primary linkbox__copy" onClick={copy}>
        {copied ? 'Copied' : 'Copy link'}
      </button>
      {canShare && (
        <button type="button" className="btn btn--ghost" onClick={() => navigator.share({ title: 'A bouquet for you', url }).catch(() => {})}>
          Share…
        </button>
      )}
    </div>
  );
}

export default function SendPage() {
  const { configured, loading, user, profile } = useAuth();
  const reduce = useReducedMotion();
  const [arrangement] = useState(() => loadDraft());
  const [letter] = useState(() => loadLetterDraft() ?? EMPTY_LETTER);

  const [method, setMethod] = useState('person'); // 'person' | 'link'
  const [query, setQuery] = useState(letter.recipient || '');
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [recipient, setRecipient] = useState(null);
  const [showName, setShowName] = useState(!letter.anonymous);
  const [when, setWhen] = useState('now'); // 'now' | 'later'
  const [date, setDate] = useState(() => toDateInput(inDays(1)));
  const [time, setTime] = useState('09:00');
  const [status, setStatus] = useState('idle'); // idle | sending | sent
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const searchRef = useRef(null);

  const problems = useMemo(() => validateLetter(letter), [letter]);
  const letterReady = !problems.title && !problems.message;

  // Search as they type (after a short pause). If the letter already named
  // someone and that exact username exists, pick them straight away.
  useEffect(() => {
    if (!user || recipient || method !== 'person') return undefined;
    const q = query.trim();
    if (q.replace(/^@/, '').length < 2) {
      setResults([]);
      return undefined;
    }
    let cancelled = false;
    setSearching(true);
    const t = setTimeout(async () => {
      try {
        const found = await searchPeople(q, user.id);
        if (cancelled) return;
        setResults(found);
        const exact = found.find((p) => p.username === letter.recipient);
        if (exact && q === letter.recipient) setRecipient(exact);
      } catch (err) {
        if (!cancelled) setError(friendlyError(err));
      } finally {
        if (!cancelled) setSearching(false);
      }
    }, 300);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [query, user, recipient, method, letter.recipient]);

  if (!configured) return <NotConnected />;
  if (loading) return <div className="page-loading" role="status">Checking who you are…</div>;

  // ---------- things that must be true before sending ----------
  if (!arrangement || arrangement.items.length === 0) {
    return (
      <div className="send container send--blocked">
        <Steps />
        <FlowerArt type="tulip" variant="pink" className="send__blocked-art" />
        <h1>Arrange your bouquet first</h1>
        <p>There&rsquo;s nothing to send yet. Start in the studio.</p>
        <Link to="/create" className="btn btn--primary">Go to the studio</Link>
      </div>
    );
  }
  if (!user) {
    return (
      <div className="send container send--blocked">
        <Steps />
        <WaxSeal size={64} />
        <h1>Sign in to send it</h1>
        <p>Sending needs an account, so they know it reached them and you can see it later. Your bouquet and letter wait here while you sign in.</p>
        <div className="send__blocked-actions">
          <Link to="/signin?next=/create/send" className="btn btn--primary">Sign in</Link>
          <Link to="/signup?next=/create/send" className="btn btn--ghost">Make an account</Link>
        </div>
      </div>
    );
  }
  if (!letterReady && status !== 'sent') {
    return (
      <div className="send container send--blocked">
        <Steps />
        <FlowerArt type="forgetmenot" className="send__blocked-art" />
        <h1>The letter isn&rsquo;t finished</h1>
        <p>{problems.title || problems.message}</p>
        <Link to="/create/letter" className="btn btn--primary">Finish the letter</Link>
      </div>
    );
  }

  const send = async () => {
    setError('');
    if (method === 'person' && !recipient) {
      setError('Choose who to send it to, or switch to a private link.');
      searchRef.current?.focus();
      return;
    }
    let deliverAt = null;
    if (when === 'later') {
      deliverAt = new Date(`${date}T${time}`);
      if (Number.isNaN(deliverAt.getTime())) {
        setError('Choose the day and time it should arrive.');
        return;
      }
      if (deliverAt < new Date(Date.now() + 10 * 60 * 1000)) {
        setError('Choose a time at least 10 minutes from now.');
        return;
      }
      if (deliverAt > inDays(365)) {
        setError('Capsules can be scheduled up to a year ahead.');
        return;
      }
    }
    setStatus('sending');
    try {
      const finalLetter = { ...letter, anonymous: !showName, recipient: method === 'person' ? recipient.username : '' };
      const saved = await saveToCloud(arrangement, finalLetter);
      const sent = await sendBouquet(saved.id, method === 'person' ? recipient.username : null, !showName, deliverAt);
      setResult({ ...sent, url: shareUrl(sent.token), letter: finalLetter, arrangement });
      setStatus('sent');
      // Start fresh next time, so the same bouquet isn't sent twice by accident.
      saveDraft(EMPTY_ARRANGEMENT);
      saveLetterDraft(EMPTY_LETTER);
    } catch (err) {
      setError(friendlyError(err));
      setStatus('idle');
    }
  };

  // ---------- after sending ----------
  if (status === 'sent') {
    return (
      <div className="send container">
        <motion.section
          className="sent"
          initial={reduce ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          aria-live="polite"
        >
          <motion.div
            className="sent__seal"
            initial={reduce ? false : { scale: 0, rotate: -40 }}
            animate={{ scale: 1, rotate: -8 }}
            transition={{ delay: 0.25, type: 'spring', stiffness: 260, damping: 14 }}
          >
            <WaxSeal size={84} color="#C2364D" shade="#8A1F33" />
          </motion.div>
          <h1>
            {result.scheduled
              ? `Sealed until ${new Date(result.arrivesOn).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })}`
              : result.recipientUsername
                ? `Sent to @${result.recipientUsername}`
                : 'Your private link is ready'}
          </h1>
          <p className="sent__lede">
            {result.scheduled
              ? result.recipientUsername
                ? `“${result.letter.title}” will arrive in @${result.recipientUsername}’s inbox on ${arrivalText(result.arrivesOn)}. This link stays sealed until then too:`
                : `This link stays sealed until ${arrivalText(result.arrivesOn)}. Then “${result.letter.title}” appears for whoever opens it.`
              : result.recipientUsername
                ? `“${result.letter.title}” is on its way. It will be waiting in their inbox. You can also send them this link directly:`
                : `Anyone with this link can open “${result.letter.title}”, so share it only with the person it’s for.`}
          </p>
          <LinkBox url={result.url} />
          <p className="sent__who">
            {result.letter.anonymous ? 'They won’t see who sent it.' : `It’s signed from ${result.letter.signature || profile?.display_name || `@${profile?.username}`}.`}
          </p>
          <div className="sent__actions">
            <CardButton arrangement={result.arrangement} title={result.letter.title} fromLine={result.letter.anonymous ? '' : `from ${result.letter.signature || profile?.display_name || ''}`.trim()} />
            <Link to="/create" className="btn btn--ghost">Make another bouquet</Link>
            <Link to="/profile" className="btn btn--quiet">See it on your profile</Link>
          </div>
        </motion.section>
      </div>
    );
  }

  // ---------- choosing how to send ----------
  const myName = letter.signature?.trim() || profile?.display_name || (profile ? `@${profile.username}` : 'you');

  return (
    <div className="send container">
      <header className="send__head">
        <Steps />
        <h1>Send it</h1>
      </header>

      <div className="send__grid">
        <section aria-label="What you're sending">
          <p className="send__label">You&rsquo;re sending</p>
          <PreviewScene arrangement={arrangement} letter={{ ...letter, anonymous: !showName }} />
          <Link to="/create/letter" className="btn btn--quiet send__edit">Change the letter</Link>
        </section>

        <form
          className="send__form"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            send();
          }}
        >
          <fieldset className="field">
            <legend>How should it arrive?</legend>
            <div className="ways" role="radiogroup" aria-label="How to send">
              <button type="button" role="radio" aria-checked={method === 'person'} className="way" onClick={() => setMethod('person')}>
                <strong>To someone on Petal &amp; Post</strong>
                <span>It lands in their inbox, and you also get a link.</span>
              </button>
              <button
                type="button"
                role="radio"
                aria-checked={method === 'link'}
                className="way"
                onClick={() => {
                  setMethod('link');
                  setError('');
                }}
              >
                <strong>As a private link</strong>
                <span>Send it by WhatsApp, email or text. They don&rsquo;t need an account.</span>
              </button>
            </div>
          </fieldset>

          {method === 'person' && (
            <div className="field">
              <label htmlFor="send-search">Who is it for?</label>
              {recipient ? (
                <div className="person person--chosen">
                  <Initial person={recipient} />
                  <span>
                    <strong>{recipient.display_name || `@${recipient.username}`}</strong>
                    <span className="person__handle">@{recipient.username}</span>
                  </span>
                  <button
                    type="button"
                    className="btn btn--quiet person__change"
                    onClick={() => {
                      setRecipient(null);
                      setTimeout(() => searchRef.current?.focus(), 0);
                    }}
                  >
                    Change
                  </button>
                </div>
              ) : (
                <>
                  <div className="field__prefix">
                    <span aria-hidden="true">@</span>
                    <input
                      id="send-search"
                      ref={searchRef}
                      type="text"
                      value={query}
                      autoComplete="off"
                      autoCapitalize="none"
                      spellCheck="false"
                      placeholder="Search by username or name"
                      aria-describedby="send-search-hint"
                      onChange={(e) => {
                        setQuery(e.target.value.replace(/^@/, ''));
                        setError('');
                      }}
                    />
                  </div>
                  <p className="field__hint" id="send-search-hint" aria-live="polite">
                    {query.trim().length < 2
                      ? 'Type at least two letters.'
                      : searching
                        ? 'Looking…'
                        : results.length === 0
                          ? `Nobody found for “${query.trim()}”. Check the spelling, or send a private link instead.`
                          : `${results.length} ${results.length === 1 ? 'person' : 'people'} found. Choose one:`}
                  </p>
                  {results.length > 0 && (
                    <ul className="people">
                      {results.map((p) => (
                        <li key={p.id}>
                          <button type="button" className="person" onClick={() => setRecipient(p)}>
                            <Initial person={p} />
                            <span>
                              <strong>{p.display_name || `@${p.username}`}</strong>
                              <span className="person__handle">@{p.username}</span>
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </>
              )}
            </div>
          )}

          <fieldset className="field">
            <legend>When should it arrive?</legend>
            <div className="ways ways--two" role="radiogroup" aria-label="When it arrives">
              <button type="button" role="radio" aria-checked={when === 'now'} className="way" onClick={() => setWhen('now')}>
                <strong>Right away</strong>
              </button>
              <button type="button" role="radio" aria-checked={when === 'later'} className="way" onClick={() => setWhen('later')}>
                <strong>On a day I choose</strong>
                <span>A message capsule: sealed until then.</span>
              </button>
            </div>
            {when === 'later' && (
              <div className="capsule">
                <label>
                  <span>Day</span>
                  <input type="date" value={date} min={toDateInput(new Date())} max={toDateInput(inDays(365))} onChange={(e) => {
                    setDate(e.target.value);
                    setError('');
                  }} />
                </label>
                <label>
                  <span>Time</span>
                  <input type="time" value={time} onChange={(e) => {
                    setTime(e.target.value);
                    setError('');
                  }} />
                </label>
                <p className="field__hint">Your time zone. They&rsquo;ll see it in their inbox from then, and not a moment before.</p>
              </div>
            )}
          </fieldset>

          <div className="field">
            <label className="toggle">
              <input type="checkbox" checked={showName} onChange={(e) => setShowName(e.target.checked)} />
              <span className="toggle__track" aria-hidden="true" />
              Show my name
            </label>
            <p className="field__hint">
              {showName ? `They’ll see it’s from ${myName}.` : 'They won’t see who it’s from. Not even your username.'}
            </p>
          </div>

          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}

          <div className="send__actions">
            <Link to="/create/letter" className="btn btn--quiet">Back</Link>
            <button type="submit" className="btn btn--primary" disabled={status === 'sending'}>
              {status === 'sending'
                ? 'Sending…'
                : when === 'later'
                  ? `Seal it until ${new Date(`${date}T${time}`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}`
                  : method === 'person'
                  ? recipient
                    ? `Send to @${recipient.username}`
                    : 'Send bouquet'
                  : 'Make the private link'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
