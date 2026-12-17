// One bouquet from the garden: the flowers, the letter, and your private note.

import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Page from '../components/layout/Page.jsx';
import BouquetScene from '../components/flowers/BouquetScene.jsx';
import LetterCard from '../components/letter/LetterCard.jsx';
import FlowerArt from '../components/flowers/FlowerArt.jsx';
import GardenTabs from '../components/garden/GardenTabs.jsx';
import FlowerMessage from '../components/letter/FlowerMessage.jsx';
import CardButton from '../components/ui/CardButton.jsx';
import { friendlyError } from '../lib/supabase';
import { addFavourite, getGardenItem, removeFavourite, setGardenNote } from '../lib/garden';
import { shareUrl } from '../lib/cloudBouquets';
import { EMPTY_ARRANGEMENT, saveDraft, saveLetterDraft } from '../components/studio/storage';
import { EMPTY_LETTER } from '../data/letters';
import { gardenDate, whoLine } from './MyGarden.jsx';
import './Memory.css';

const NOTE_MAX = 500;

export default function Memory() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [item, setItem] = useState(undefined);
  const [note, setNote] = useState('');
  const [noteState, setNoteState] = useState('idle'); // idle | saving | saved | error
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let cancelled = false;
    getGardenItem(id)
      .then((b) => {
        if (cancelled) return;
        setItem(b);
        setNote(b?.note ?? '');
      })
      .catch((err) => {
        if (cancelled) return;
        setError(friendlyError(err));
        setItem(null);
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (item === undefined) return <div className="page-loading" role="status">Finding it in your garden…</div>;
  if (item === null) {
    return (
      <Page className="container memory memory--missing">
        <FlowerArt type="daisy" className="memory__missing-art" />
        <h1>This bouquet isn&rsquo;t in your garden</h1>
        <p>{error || 'It may belong to a different account.'}</p>
        <Link to="/garden/mine" className="btn btn--primary">Back to my garden</Link>
      </Page>
    );
  }

  const saveNote = async (e) => {
    e.preventDefault();
    if (note.length > NOTE_MAX) return;
    setNoteState('saving');
    setError('');
    try {
      const saved = await setGardenNote(id, note);
      setNote(saved);
      setItem((b) => ({ ...b, note: saved, favourite: true }));
      setNoteState('saved');
    } catch (err) {
      setError(friendlyError(err));
      setNoteState('error');
    }
  };

  const toggleFavourite = async () => {
    const next = !item.favourite;
    setItem((b) => ({ ...b, favourite: next }));
    try {
      if (next) await addFavourite(id);
      else {
        await removeFavourite(id);
        setNote(''); // removing a favourite also removes its note
        setItem((b) => ({ ...b, note: '' }));
      }
    } catch (err) {
      setItem((b) => ({ ...b, favourite: !next }));
      setError(friendlyError(err));
    }
  };

  const reply = () => {
    saveDraft(EMPTY_ARRANGEMENT);
    saveLetterDraft({
      ...EMPTY_LETTER,
      recipient: item.otherUsername,
      title: `For ${item.otherName.replace(/^@/, '')}`,
      replyTo: item.letter.title,
    });
    navigate('/create');
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl(item.shareToken));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt('Copy this link:', shareUrl(item.shareToken));
    }
  };

  const dirty = note !== (item.note ?? '');

  return (
    <Page className="container memory">
      <GardenTabs />
      <header className="memory__head">
        <Link to="/garden/mine" className="btn btn--quiet memory__back">All of my garden</Link>
        <p className="memory__who">
          {whoLine(item)}, {gardenDate(item.date)}
        </p>
        <h1>{item.letter.title}</h1>
        {item.letter.replyTo && <p className="reply-to">In reply to &ldquo;{item.letter.replyTo}&rdquo;</p>}
      </header>

      <div className="memory__scene">
        <div className="memory__bouquet">
          <BouquetScene arrangement={item.arrangement} sway title={`The bouquet: ${item.letter.title}`} />
        </div>
        <div className="memory__letter">
          <LetterCard letter={item.letter} />
        </div>
      </div>

      <div className="memory__message">
        <FlowerMessage items={item.arrangement.items} />
      </div>

      <div className="memory__below">
        <form className="memory__note" onSubmit={saveNote}>
          <label htmlFor="memory-note">
            Your note <span className="field__optional">only you can see this</span>
          </label>
          <textarea
            id="memory-note"
            rows={4}
            value={note}
            placeholder={item.kind === 'received' ? 'What did this mean to you? Where were you when it arrived?' : 'Why did you send it? What happened next?'}
            onChange={(e) => {
              setNote(e.target.value);
              setNoteState('idle');
            }}
          />
          <div className="memory__note-row">
            <span className={`counter ${note.length > NOTE_MAX ? 'is-over' : ''}`}>
              {note.length} / {NOTE_MAX}
            </span>
            <span className="memory__note-status" role="status">
              {noteState === 'saved' && !dirty ? 'Saved to your garden.' : ''}
            </span>
            <button className="btn btn--primary" disabled={!dirty || noteState === 'saving' || note.length > NOTE_MAX}>
              {noteState === 'saving' ? 'Saving…' : 'Save note'}
            </button>
          </div>
        </form>

        <div className="memory__actions">
          <button className={`btn ${item.favourite ? 'btn--ghost' : 'btn--primary'}`} onClick={toggleFavourite} aria-pressed={item.favourite}>
            {item.favourite ? '♥ In your favourites' : '♡ Add to favourites'}
          </button>
          {item.kind === 'received' && (
            <Link to={`/inbox/${item.id}`} className="btn btn--ghost">Open the envelope again</Link>
          )}
          {item.kind === 'received' && item.otherUsername && (
            <button className="btn btn--ghost" onClick={reply}>Send a bouquet back</button>
          )}
          <CardButton
            arrangement={item.arrangement}
            title={item.letter.title}
            fromLine={item.kind === 'received' && item.otherName ? `from ${item.otherName}` : ''}
          />
          {item.kind === 'sent' && item.shareToken && (
            <button className="btn btn--ghost" onClick={copyLink}>{copied ? 'Copied' : 'Copy its link'}</button>
          )}
          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
        </div>
      </div>
    </Page>
  );
}
