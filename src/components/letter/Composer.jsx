// Write the letter that travels with the bouquet.
//
// It's split into three short steps so nobody faces one long form:
//   1. Who it's for   (occasion, their username, a name for the bouquet)
//   2. Your message   (the letter and how you sign it)
//   3. Decorate       (optional: paper, handwriting, stamp, seal, pressed flowers)
//
// The form edits one `letter` object; the preview draws that same object,
// so what you see is exactly what will be sent.

import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import PreviewScene from './PreviewScene.jsx';
import FlowerArt from '../flowers/FlowerArt.jsx';
import Stamp from './Stamp.jsx';
import Steps from '../studio/Steps.jsx';
import { loadDraft, loadLetterDraft, saveBouquet, saveLetterDraft } from '../studio/storage.js';
import { useAuth } from '../../auth/AuthProvider.jsx';
import { saveToCloud } from '../../lib/cloudBouquets';
import { friendlyError } from '../../lib/supabase';
import {
  CORNERS,
  EMPTY_LETTER,
  HANDWRITING,
  LETTER_PAPERS,
  LIMITS,
  SEALS,
  STAMPS,
  THEME_GROUPS,
  getHandwriting,
  getLetterPaper,
  getStamp,
  getTheme,
  themesIn,
  validateLetter,
} from '../../data/letters';
import './Composer.css';

const PARTS = [
  { id: 'who', label: 'Who it’s for', title: 'Who is it for?', fields: ['recipient', 'title'] },
  { id: 'write', label: 'Your message', title: 'Write your message', fields: ['message', 'signature'] },
  { id: 'decorate', label: 'Decorate', title: 'Decorate it (optional)', fields: [] },
];

function Counter({ value, max }) {
  const left = max - value.length;
  return (
    <span className={`counter ${left < 0 ? 'is-over' : left < max * 0.1 ? 'is-near' : ''}`} aria-live="polite">
      {value.length} / {max}
    </span>
  );
}

function Choice({ checked, onSelect, children, className = '', label }) {
  return (
    <button type="button" role="radio" aria-checked={checked} aria-label={label} className={`choice ${className}`} onClick={onSelect}>
      {children}
    </button>
  );
}

export default function Composer() {
  const arrangement = useMemo(() => loadDraft(), []);
  const { user, configured } = useAuth();
  const navigate = useNavigate();
  const [letter, setLetter] = useState(() => loadLetterDraft() ?? EMPTY_LETTER);
  const [part, setPart] = useState(0);
  const [errors, setErrors] = useState({});
  const [checking, setChecking] = useState(false); // once they've pressed Next/Save, re-check as they type
  const [saving, setSaving] = useState(false);
  const [savedEntry, setSavedEntry] = useState(null);
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);
  const fields = useRef({});
  const headingRef = useRef(null);
  const previewRef = useRef(null);
  const firstRender = useRef(true);

  const theme = getTheme(letter.theme);
  const set = (patch) => {
    setLetter((l) => ({ ...l, ...patch }));
    setSavedEntry(null);
  };

  useEffect(() => {
    const t = setTimeout(() => saveLetterDraft(letter), 300);
    if (checking) setErrors(validateLetter(letter));
    return () => clearTimeout(t);
  }, [letter, checking]);

  // When the step changes, bring its heading into view and announce it.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    headingRef.current?.focus({ preventScroll: true });
    headingRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [part]);

  const notify = (text) => {
    clearTimeout(toastTimer.current);
    setToast({ text, id: Date.now() });
    toastTimer.current = setTimeout(() => setToast(null), 5000);
  };

  const addStarter = (line) => {
    const current = letter.message.trimEnd();
    set({ message: current ? `${current}\n${line}` : line });
    fields.current.message?.focus();
  };

  // Check only the fields in the given steps. Returns true when they're fine.
  const checkParts = (upTo) => {
    setChecking(true);
    const found = validateLetter(letter);
    setErrors(found);
    for (let i = 0; i <= upTo; i += 1) {
      const bad = PARTS[i].fields.find((f) => found[f]);
      if (bad) {
        setPart(i);
        setTimeout(() => fields.current[bad]?.focus(), 50);
        return false;
      }
    }
    return true;
  };

  const goTo = (i) => {
    if (i <= part || checkParts(i - 1)) setPart(i);
  };

  const goSend = () => {
    if (!checkParts(PARTS.length - 1)) {
      notify('Something needs fixing first. It’s highlighted in red.');
      return;
    }
    saveLetterDraft(letter); // make sure the Send page sees the latest words
    navigate('/create/send');
  };

  const save = async () => {
    if (!checkParts(PARTS.length - 1)) {
      notify('Something needs fixing first. It’s highlighted in red.');
      return;
    }
    const clean = { ...letter, title: letter.title.trim(), message: letter.message.trim(), signature: letter.signature.trim() };
    if (user) {
      setSaving(true);
      try {
        setSavedEntry(await saveToCloud(arrangement, clean));
        notify('Bouquet and letter saved to your account.');
      } catch (err) {
        notify(`Couldn't save. ${friendlyError(err)}`);
      } finally {
        setSaving(false);
      }
      return;
    }
    const entry = saveBouquet(arrangement, clean);
    if (!entry) {
      notify('This browser would not let us save. Check that storage is allowed for this site.');
      return;
    }
    setSavedEntry(entry);
    notify('Bouquet and letter saved on this device.');
  };

  if (!arrangement || arrangement.items.length === 0) {
    return (
      <div className="composer container composer--empty">
        <Steps />
        <FlowerArt type="tulip" variant="pink" className="composer__empty-art" />
        <h1>Arrange your bouquet first</h1>
        <p>The letter travels with a bouquet. Make one in the studio, then come back to write.</p>
        <Link to="/create" className="btn btn--primary">
          Go to the studio
        </Link>
      </div>
    );
  }

  const fieldProps = (name, hintId) => ({
    id: `letter-${name}`,
    ref: (el) => (fields.current[name] = el),
    'aria-invalid': errors[name] ? true : undefined,
    'aria-describedby': [errors[name] ? `letter-${name}-error` : null, hintId].filter(Boolean).join(' ') || undefined,
  });
  const errorText = (name) =>
    errors[name] ? (
      <p className="field__error" id={`letter-${name}-error`}>
        {errors[name]}
      </p>
    ) : null;

  const current = PARTS[part];
  const isLast = part === PARTS.length - 1;

  return (
    <div className="composer container">
      <header className="composer__head">
        <Steps />
        <h1>Write the letter</h1>
        <p className="composer__intro">
          Three short steps. The preview shows exactly what they&rsquo;ll see when they open your envelope.
        </p>
      </header>

      <div className="composer__grid">
        {/* ---------------- preview ---------------- */}
        <section className="composer__preview" aria-label="Preview" ref={previewRef}>
          <p className="composer__preview-label">Preview</p>
          <PreviewScene arrangement={arrangement} letter={letter} />
        </section>

        {/* ---------------- the three steps ---------------- */}
        <div className="composer__side">
          <ol className="parts" aria-label="Letter steps">
            {PARTS.map((p, i) => (
              <li key={p.id}>
                <button
                  type="button"
                  className={`parts__btn ${i === part ? 'is-current' : ''} ${i < part ? 'is-done' : ''}`}
                  aria-current={i === part ? 'step' : undefined}
                  onClick={() => goTo(i)}
                >
                  <span className="parts__num" aria-hidden="true">
                    {i < part ? '✓' : i + 1}
                  </span>
                  {p.label}
                </button>
              </li>
            ))}
          </ol>

          <form
            className="composer__form"
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              if (isLast) goSend();
              else goTo(part + 1);
            }}
          >
            <h2 className="composer__part-title" tabIndex={-1} ref={headingRef}>
              <span className="composer__part-count">
                Step {part + 1} of {PARTS.length}
              </span>
              {current.title}
            </h2>
            {part > 0 && (
              <button
                type="button"
                className="btn btn--ghost composer__peek"
                onClick={() => previewRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
              >
                Show the preview
              </button>
            )}

            {/* ---------- 1. who it's for ---------- */}
            {current.id === 'who' && (
              <>
                {letter.replyTo && (
                  <p className="replying">
                    You&rsquo;re replying to &ldquo;{letter.replyTo}&rdquo;.{' '}
                    <button type="button" className="btn btn--quiet" onClick={() => set({ replyTo: '' })}>
                      Make it a new bouquet instead
                    </button>
                  </p>
                )}
                <fieldset className="field">
                  <legend>What&rsquo;s the occasion?</legend>
                  <p className="field__hint field__hint--top">We&rsquo;ll suggest a few first lines to match. You can change everything.</p>
                  {THEME_GROUPS.map((g) => (
                    <div key={g.id} className={`occasions occasions--${g.id}`}>
                      <p className="occasions__label">{g.label}</p>
                      <div className="choices choices--wrap" role="radiogroup" aria-label={`${g.label} occasions`}>
                        {themesIn(g.id).map((t) => (
                          <Choice
                            key={t.id}
                            checked={letter.theme === t.id}
                            onSelect={() => set(t.anonymous ? { theme: t.id, anonymous: true } : { theme: t.id })}
                            className={`choice--pill ${g.id === 'romantic' ? 'choice--romantic' : ''}`}
                          >
                            {t.label}
                          </Choice>
                        ))}
                      </div>
                    </div>
                  ))}
                  {theme.look && (
                    <p className="field__hint occasions__tip">There&rsquo;s a matching look for {theme.label.toLowerCase()} in step 3.</p>
                  )}
                </fieldset>

                <div className="field">
                  <label htmlFor="letter-recipient">
                    Their username <span className="field__optional">optional</span>
                  </label>
                  <div className="field__prefix">
                    <span aria-hidden="true">@</span>
                    <input
                      {...fieldProps('recipient', 'letter-recipient-hint')}
                      type="text"
                      value={letter.recipient}
                      autoCapitalize="none"
                      autoCorrect="off"
                      spellCheck="false"
                      placeholder="asha_k"
                      onChange={(e) => set({ recipient: e.target.value.toLowerCase().replace(/^@/, '').replace(/[^a-z0-9_]/g, '').slice(0, 20) })}
                    />
                  </div>
                  {errorText('recipient')}
                  <p className="field__hint" id="letter-recipient-hint">
                    The name they use on Petal &amp; Post. Not sure yet? Leave it empty; you can choose them when you send.
                  </p>
                </div>

                <div className="field">
                  <label htmlFor="letter-title">Give your bouquet a name</label>
                  <input
                    {...fieldProps('title', 'letter-title-hint')}
                    type="text"
                    value={letter.title}
                    maxLength={LIMITS.title + 20}
                    placeholder="For Asha, with thanks"
                    onChange={(e) => set({ title: e.target.value })}
                  />
                  <div className="field__meta">
                    {errorText('title') ?? (
                      <p className="field__hint" id="letter-title-hint">
                        They&rsquo;ll see it on the envelope before they open it.
                      </p>
                    )}
                    <Counter value={letter.title} max={LIMITS.title} />
                  </div>
                </div>
              </>
            )}

            {/* ---------- 2. the message ---------- */}
            {current.id === 'write' && (
              <>
                <div className="field">
                  <label htmlFor="letter-message">Your message</label>
                  <textarea
                    {...fieldProps('message')}
                    rows={7}
                    value={letter.message}
                    placeholder={theme.starters[0]}
                    onChange={(e) => set({ message: e.target.value })}
                  />
                  <div className="field__meta">
                    {errorText('message')}
                    <Counter value={letter.message} max={LIMITS.message} />
                  </div>
                  <div className="starters">
                    <span className="starters__label">Stuck? Tap a line to start with it:</span>
                    {theme.starters.map((line) => (
                      <button key={line} type="button" className="starters__line" onClick={() => addStarter(line)}>
                        {line}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="field">
                  <label htmlFor="letter-signature">Sign it</label>
                  <input
                    {...fieldProps('signature')}
                    type="text"
                    value={letter.anonymous ? '' : letter.signature}
                    disabled={letter.anonymous}
                    placeholder={letter.anonymous ? 'Hidden: they won’t see who it’s from' : 'Your name, e.g. Meera'}
                    onChange={(e) => set({ signature: e.target.value })}
                  />
                  {errorText('signature')}
                  <label className="toggle">
                    <input type="checkbox" checked={letter.anonymous} onChange={(e) => set({ anonymous: e.target.checked })} />
                    <span className="toggle__track" aria-hidden="true" />
                    Send it anonymously (they won&rsquo;t see who it&rsquo;s from)
                  </label>
                </div>
              </>
            )}

            {/* ---------- 3. decorate ---------- */}
            {current.id === 'decorate' && (
              <>
                <p className="field__hint field__hint--top">
                  Everything here is optional, and it already looks lovely as it is. Each change shows in the preview straight away.
                </p>

                {theme.look && (
                  <div className="look">
                    <div>
                      <p className="look__title">Suggested look for {theme.label.toLowerCase()}</p>
                      <p className="look__parts">
                        {getLetterPaper(theme.look.paper).name} paper, {getHandwriting(theme.look.font).name.toLowerCase()} handwriting,{' '}
                        {getStamp(theme.look.stamp).name.toLowerCase()} stamp
                      </p>
                    </div>
                    <button type="button" className="btn btn--ghost" onClick={() => set(theme.look)}>
                      Use this look
                    </button>
                  </div>
                )}

                <fieldset className="field">
                  <legend>Letter paper</legend>
                  <div className="choices" role="radiogroup" aria-label="Letter paper">
                    {LETTER_PAPERS.map((p) => (
                      <Choice key={p.id} checked={letter.paper === p.id} onSelect={() => set({ paper: p.id })} className="choice--paper" label={p.name}>
                        <span className={`paper-chip paper-chip--${p.id}`} style={{ '--chip-bg': p.bg, '--chip-ink': p.ink }}>
                          Aa
                        </span>
                        <span className="choice__name">{p.name}</span>
                      </Choice>
                    ))}
                  </div>
                </fieldset>

                <fieldset className="field">
                  <legend>Handwriting</legend>
                  <div className="choices choices--hands" role="radiogroup" aria-label="Handwriting for the letter">
                    {HANDWRITING.map((h) => (
                      <Choice key={h.id} checked={letter.font === h.id} onSelect={() => set({ font: h.id })} className="choice--hand" label={h.name}>
                        <span className="choice__sample" style={{ fontFamily: h.family, fontSize: `${h.size * 1.1}rem`, fontStyle: h.italic ? 'italic' : 'normal' }}>
                          {h.id === 'kalam' ? 'प्रिय you' : 'Dear you'}
                        </span>
                        <span className="choice__name">{h.name}</span>
                      </Choice>
                    ))}
                  </div>
                  <div className="signfont">
                    <label htmlFor="letter-signfont">Sign your name in</label>
                    <select id="letter-signfont" value={letter.signFont ?? 'same'} onChange={(e) => set({ signFont: e.target.value })}>
                      <option value="same">The same handwriting</option>
                      {HANDWRITING.filter((h) => h.id !== letter.font).map((h) => (
                        <option key={h.id} value={h.id}>
                          {h.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </fieldset>

                <fieldset className="field">
                  <legend>
                    Stamp <span className="field__optional">top corner of the letter</span>
                  </legend>
                  <div className="choices choices--wrap" role="radiogroup" aria-label="Stamp">
                    {STAMPS.map((s) => (
                      <Choice key={s.id} checked={letter.stamp === s.id} onSelect={() => set({ stamp: s.id })} className="choice--stamp" label={s.name}>
                        {s.id === 'none' ? <span className="choice__none">None</span> : <Stamp stamp={s.id} className="choice__stamp" />}
                      </Choice>
                    ))}
                  </div>
                </fieldset>

                <div className="field field--split">
                  <fieldset>
                    <legend>
                      Wax seal <span className="field__optional">at the bottom</span>
                    </legend>
                    <div className="swatches" role="radiogroup" aria-label="Wax seal colour">
                      {SEALS.map((s) => (
                        <button
                          key={s.id}
                          type="button"
                          role="radio"
                          aria-checked={letter.seal === s.id}
                          className="swatch"
                          style={{ '--swatch': s.color, '--swatch-deep': s.shade }}
                          onClick={() => set({ seal: s.id })}
                        >
                          <span className="visually-hidden">{s.name}</span>
                        </button>
                      ))}
                    </div>
                  </fieldset>
                  <fieldset>
                    <legend>
                      Pressed flowers <span className="field__optional">in the corners</span>
                    </legend>
                    <div className="choices choices--wrap" role="radiogroup" aria-label="Pressed flowers in the corners">
                      {CORNERS.map((c) => (
                        <Choice key={c.id} checked={letter.corners === c.id} onSelect={() => set({ corners: c.id })} className="choice--corner" label={c.name}>
                          {c.flower ? <FlowerArt type={c.flower} variant={c.variant} cropHead className="choice__corner-art" /> : <span className="choice__none">None</span>}
                        </Choice>
                      ))}
                    </div>
                  </fieldset>
                </div>
              </>
            )}

            <div className="composer__actions">
              {part === 0 ? (
                <Link to="/create" className="btn btn--quiet">
                  Back to the bouquet
                </Link>
              ) : (
                <button type="button" className="btn btn--quiet" onClick={() => setPart(part - 1)}>
                  Back
                </button>
              )}
              <span className="composer__actions-end">
                {isLast && (
                  <button type="button" className="btn btn--ghost" onClick={save} disabled={saving}>
                    {saving ? 'Saving…' : 'Save for later'}
                  </button>
                )}
                <button type="submit" className="btn btn--primary">
                  {isLast ? 'Next: send it' : `Next: ${PARTS[part + 1].label.toLowerCase()}`}
                </button>
              </span>
            </div>

            {savedEntry && (
              <div className="composer__next" role="status">
                <p>
                  <strong>Saved{savedEntry.cloud ? ' to your account' : ' on this device'}.</strong>{' '}
                  {savedEntry.cloud ? (
                    <>
                      You&rsquo;ll find it on your <Link to="/profile">profile</Link>.
                    </>
                  ) : configured ? (
                    <>
                      <Link to="/signin?next=/create/letter">Sign in</Link> to keep it in your account.
                    </>
                  ) : (
                    <>
                      You&rsquo;ll find it under <em>Saved</em> in the studio.
                    </>
                  )}
                </p>
              </div>
            )}
          </form>
        </div>
      </div>

      <div className="toast-region" aria-live="polite">
        {toast && (
          <div className="toast" key={toast.id}>
            <span>{toast.text}</span>
          </div>
        )}
      </div>
    </div>
  );
}
