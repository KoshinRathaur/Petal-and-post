// Phase 3: write the letter that travels with the bouquet.
//
// The form on the left edits one `letter` object; the preview on the right
// draws that same object, so what you see is exactly what will be sent.

import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import BouquetScene from '../flowers/BouquetScene.jsx';
import FlowerArt from '../flowers/FlowerArt.jsx';
import LetterCard from './LetterCard.jsx';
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
  THEMES,
  getTheme,
  validateLetter,
} from '../../data/letters';
import './Composer.css';

const FIELD_ORDER = ['title', 'recipient', 'message', 'signature'];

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
  const [saving, setSaving] = useState(false);
  const [letter, setLetter] = useState(() => loadLetterDraft() ?? EMPTY_LETTER);
  const [errors, setErrors] = useState({});
  const [triedSaving, setTriedSaving] = useState(false);
  const [savedEntry, setSavedEntry] = useState(null);
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);
  const fields = useRef({});

  const theme = getTheme(letter.theme);
  const set = (patch) => setLetter((l) => ({ ...l, ...patch }));

  // keep the draft, and once they've tried to save, re-check as they type
  useEffect(() => {
    const t = setTimeout(() => saveLetterDraft(letter), 300);
    if (triedSaving) setErrors(validateLetter(letter));
    return () => clearTimeout(t);
  }, [letter, triedSaving]);

  const notify = (text, action) => {
    clearTimeout(toastTimer.current);
    setToast({ text, action, id: Date.now() });
    toastTimer.current = setTimeout(() => setToast(null), 5000);
  };

  const addStarter = (line) => {
    const current = letter.message.trimEnd();
    set({ message: current ? `${current}\n${line}` : line });
    fields.current.message?.focus();
  };

  const save = async () => {
    setTriedSaving(true);
    const found = validateLetter(letter);
    setErrors(found);
    const first = FIELD_ORDER.find((f) => found[f]);
    if (first) {
      fields.current[first]?.focus();
      notify('A few things need fixing before this can be saved.');
      return;
    }
    const clean = {
      ...letter,
      title: letter.title.trim(),
      message: letter.message.trim(),
      signature: letter.signature.trim(),
    };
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

  const fieldProps = (name) => ({
    id: `letter-${name}`,
    ref: (el) => (fields.current[name] = el),
    'aria-invalid': errors[name] ? true : undefined,
    'aria-describedby': errors[name] ? `letter-${name}-error` : undefined,
  });
  const ErrorText = ({ name }) =>
    errors[name] ? (
      <p className="field__error" id={`letter-${name}-error`}>
        {errors[name]}
      </p>
    ) : null;

  return (
    <div className="composer container">
      <header className="composer__head">
        <Steps />
        <h1>Write the letter</h1>
      </header>

      <div className="composer__grid">
        {/* ---------------- preview ---------------- */}
        <section className="composer__preview" aria-label="Preview">
          <div className="preview-scene">
            <div className="preview-scene__bouquet">
              <BouquetScene arrangement={arrangement} title="Your bouquet" />
            </div>
            <span className="preview-scene__tag">{letter.title.trim() || 'Your title goes here'}</span>
            <LetterCard letter={letter} className="preview-scene__letter" />
          </div>
        </section>

        {/* ---------------- form ---------------- */}
        <form
          className="composer__form"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            save();
          }}
        >
          <fieldset className="field">
            <legend>What is it for?</legend>
            <div className="choices choices--wrap" role="radiogroup" aria-label="Theme">
              {THEMES.map((t) => (
                <Choice
                  key={t.id}
                  checked={letter.theme === t.id}
                  onSelect={() => set(t.anonymous ? { theme: t.id, anonymous: true } : { theme: t.id })}
                  className="choice--pill"
                >
                  {t.label}
                </Choice>
              ))}
            </div>
          </fieldset>

          <div className="field">
            <label htmlFor="letter-title">Bouquet title</label>
            <input
              {...fieldProps('title')}
              type="text"
              value={letter.title}
              maxLength={LIMITS.title + 20}
              placeholder="For Asha, with thanks"
              onChange={(e) => set({ title: e.target.value })}
            />
            <div className="field__meta">
              <ErrorText name="title" />
              <Counter value={letter.title} max={LIMITS.title} />
            </div>
          </div>

          <div className="field">
            <label htmlFor="letter-recipient">
              Recipient&rsquo;s username <span className="field__optional">optional for now</span>
            </label>
            <div className="field__prefix">
              <span aria-hidden="true">@</span>
              <input
                {...fieldProps('recipient')}
                type="text"
                value={letter.recipient}
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck="false"
                placeholder="asha_k"
                onChange={(e) => set({ recipient: e.target.value.toLowerCase().replace(/^@/, '').replace(/\s/g, '').slice(0, 20) })}
              />
            </div>
            <ErrorText name="recipient" />
            <p className="field__hint">When sending is switched on (Phase 5), we&rsquo;ll check this person has an account.</p>
          </div>

          <div className="field">
            <label htmlFor="letter-message">Your letter</label>
            <textarea
              {...fieldProps('message')}
              rows={7}
              value={letter.message}
              placeholder={theme.starters[0]}
              onChange={(e) => set({ message: e.target.value })}
            />
            <div className="field__meta">
              <ErrorText name="message" />
              <Counter value={letter.message} max={LIMITS.message} />
            </div>
            <div className="starters">
              <span className="starters__label">Need a first line?</span>
              {theme.starters.map((line) => (
                <button key={line} type="button" className="starters__line" onClick={() => addStarter(line)}>
                  {line}
                </button>
              ))}
            </div>
          </div>

          <div className="field">
            <label htmlFor="letter-signature">Signed</label>
            <input
              {...fieldProps('signature')}
              type="text"
              value={letter.signature}
              disabled={letter.anonymous}
              placeholder={letter.anonymous ? 'Hidden: sending anonymously' : 'Meera'}
              onChange={(e) => set({ signature: e.target.value })}
            />
            <ErrorText name="signature" />
            <label className="toggle">
              <input type="checkbox" checked={letter.anonymous} onChange={(e) => set({ anonymous: e.target.checked })} />
              <span className="toggle__track" aria-hidden="true" />
              Keep my name secret
            </label>
          </div>

          <fieldset className="field">
            <legend>Paper</legend>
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
            <div className="choices choices--wrap" role="radiogroup" aria-label="Handwriting">
              {HANDWRITING.map((h) => (
                <Choice key={h.id} checked={letter.font === h.id} onSelect={() => set({ font: h.id })} className="choice--hand" label={h.name}>
                  <span className="choice__sample" style={{ fontFamily: h.family, fontSize: `${h.size * 1.1}rem` }}>
                    Dear you
                  </span>
                  <span className="choice__name">{h.name}</span>
                </Choice>
              ))}
            </div>
          </fieldset>

          <fieldset className="field">
            <legend>Stamp</legend>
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
              <legend>Wax seal</legend>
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
              <legend>Pressed flowers</legend>
              <div className="choices choices--wrap" role="radiogroup" aria-label="Pressed flowers in the corners">
                {CORNERS.map((c) => (
                  <Choice key={c.id} checked={letter.corners === c.id} onSelect={() => set({ corners: c.id })} className="choice--corner" label={c.name}>
                    {c.flower ? <FlowerArt type={c.flower} variant={c.variant} cropHead className="choice__corner-art" /> : <span className="choice__none">None</span>}
                  </Choice>
                ))}
              </div>
            </fieldset>
          </div>

          <div className="composer__actions">
            <Link to="/create" className="btn btn--quiet">
              Back to the bouquet
            </Link>
            <button type="submit" className="btn btn--primary" disabled={saving}>
              {saving ? 'Saving…' : 'Save bouquet and letter'}
            </button>
          </div>

          {savedEntry && (
            <div className="composer__next" role="status">
              <p>
                <strong>Saved{savedEntry.cloud ? ' to your account' : ' on this device'}.</strong> Sending it to{' '}
                {letter.recipient ? `@${letter.recipient}` : 'someone'} arrives in Phase 5.{' '}
                {savedEntry.cloud ? (
                  <>
                    You&rsquo;ll find it on your <Link to="/profile">profile</Link>.
                  </>
                ) : configured ? (
                  <>
                    <Link to="/signin?next=/create/letter">Sign in</Link> to keep it in your account.
                  </>
                ) : (
                  <>You&rsquo;ll find it under <em>Saved</em> in the studio.</>
                )}
              </p>
            </div>
          )}
        </form>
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
