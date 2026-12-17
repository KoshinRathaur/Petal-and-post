// Opening an envelope: break the seal → the flap opens → the bouquet rises
// out → the flowers settle one by one and the letter slides in beside them.

import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import Page from '../components/layout/Page.jsx';
import Envelope from '../components/inbox/Envelope.jsx';
import BouquetScene from '../components/flowers/BouquetScene.jsx';
import LetterCard from '../components/letter/LetterCard.jsx';
import FlowerArt from '../components/flowers/FlowerArt.jsx';
import FlowerMessage from '../components/letter/FlowerMessage.jsx';
import CardButton from '../components/ui/CardButton.jsx';
import { useAuth } from '../auth/AuthProvider.jsx';
import { friendlyError } from '../lib/supabase';
import { getInboxItem, keepBouquet, markOpened, unkeepBouquet } from '../lib/inbox';
import { EMPTY_ARRANGEMENT, saveDraft, saveLetterDraft } from '../components/studio/storage';
import { EMPTY_LETTER } from '../data/letters';
import './OpenBouquet.css';

const longDate = (iso) => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

export default function OpenBouquet() {
  const { id } = useParams();
  const navigate = useNavigate();
  const reduce = useReducedMotion();
  const { refreshUnread } = useAuth();
  const [item, setItem] = useState(undefined); // undefined = loading, null = not found
  const [error, setError] = useState('');
  const [phase, setPhase] = useState('sealed'); // sealed | opening | rising | revealed
  const [kept, setKept] = useState(false);
  const [keeping, setKeeping] = useState(false);
  const timers = useRef([]);

  useEffect(() => {
    let cancelled = false;
    getInboxItem(id)
      .then((b) => {
        if (cancelled) return;
        setItem(b);
        if (b) {
          setKept(b.kept);
          if (b.opened) setPhase('revealed'); // already opened before: go straight to it
        }
      })
      .catch((err) => {
        if (cancelled) return;
        setError(friendlyError(err));
        setItem(null);
      });
    return () => {
      cancelled = true;
      timers.current.forEach(clearTimeout);
    };
  }, [id]);

  const open = () => {
    if (phase !== 'sealed') return;
    markOpened(id)
      .then(refreshUnread)
      .catch(() => {});
    if (reduce) {
      setPhase('revealed');
      return;
    }
    setPhase('opening');
    timers.current.push(setTimeout(() => setPhase('rising'), 950));
    timers.current.push(setTimeout(() => setPhase('revealed'), 2500));
  };

  const replay = () => {
    timers.current.forEach(clearTimeout);
    setPhase('sealed');
  };

  const toggleKeep = async () => {
    setKeeping(true);
    setError('');
    try {
      if (kept) await unkeepBouquet(id);
      else await keepBouquet(id);
      setKept(!kept);
    } catch (err) {
      setError(friendlyError(err));
    } finally {
      setKeeping(false);
    }
  };

  const reply = () => {
    // Start a fresh bouquet with the letter already addressed back to them.
    saveDraft(EMPTY_ARRANGEMENT);
    saveLetterDraft({
      ...EMPTY_LETTER,
      recipient: item.fromUsername,
      title: `For ${item.from.replace(/^@/, '')}`,
      replyTo: item.letter.title,
    });
    navigate('/create');
  };

  if (item === undefined) return <div className="page-loading" role="status">Fetching your envelope…</div>;

  if (item === null) {
    return (
      <Page className="container open open--missing">
        <FlowerArt type="daisy" className="open__missing-art" />
        <h1>This envelope isn&rsquo;t in your inbox</h1>
        <p>{error || 'It may have been sent to a different account, or the link is incomplete.'}</p>
        <Link to="/inbox" className="btn btn--primary">Back to your inbox</Link>
      </Page>
    );
  }

  const fromLine = item.from ? `From ${item.from}` : 'From someone who thinks of you';

  return (
    <Page className="container open">
      <header className="open__head">
        <Link to="/inbox" className="btn btn--quiet open__back">Inbox</Link>
        <p className="open__from">
          {fromLine}, {longDate(item.sentOn)}
        </p>
        <h1>{item.letter.title}</h1>
        {item.letter.replyTo && <p className="reply-to">In reply to &ldquo;{item.letter.replyTo}&rdquo;</p>}
      </header>

      <AnimatePresence mode="wait">
        {phase !== 'revealed' ? (
          <motion.section
            key="envelope"
            className="open__stage"
            exit={reduce ? undefined : { opacity: 0, y: 40, transition: { duration: 0.45 } }}
            aria-label="A sealed envelope"
          >
            <div className="open__envelope">
              <Envelope
                arrangement={item.arrangement}
                letter={item.letter}
                state={phase === 'sealed' ? 'sealed' : phase === 'opening' ? 'opening' : 'rising'}
                size="stage"
                onSealClick={phase === 'sealed' ? open : undefined}
              />
            </div>
            <AnimatePresence>
              {phase === 'sealed' && (
                <motion.div className="open__prompt" exit={{ opacity: 0 }}>
                  <button className="btn btn--primary" onClick={open}>
                    Break the seal
                  </button>
                  <p>or tap the wax seal</p>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.section>
        ) : (
          <motion.section
            key="revealed"
            className="open__revealed"
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
          >
            <div className="open__scene">
              <div className="open__bouquet">
                <BouquetScene arrangement={item.arrangement} animate sway title={`The bouquet: ${item.letter.title}`} />
              </div>
              <motion.div
                className="open__letter"
                initial={reduce ? false : { opacity: 0, y: 60, scaleY: 0.25, rotate: 4 }}
                animate={{ opacity: 1, y: 0, scaleY: 1, rotate: 1.5 }}
                transition={{ delay: reduce ? 0 : 1.2, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                style={{ transformOrigin: 'top center' }}
              >
                <LetterCard letter={item.letter} />
              </motion.div>
            </div>

            <motion.div
              className="open__message"
              initial={reduce ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: reduce ? 0 : 2.2, duration: 0.5 }}
            >
              <FlowerMessage items={item.arrangement.items} />
            </motion.div>

            <motion.div
              className="open__actions"
              initial={reduce ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: reduce ? 0 : 2, duration: 0.5 }}
            >
              <button className={`btn ${kept ? 'btn--ghost' : 'btn--primary'}`} onClick={toggleKeep} disabled={keeping} aria-pressed={kept}>
                {keeping ? 'One moment…' : kept ? 'Kept in your garden ✓' : 'Keep in my garden'}
              </button>
              {kept && (
                <Link to={`/garden/mine/${item.id}`} className="btn btn--quiet">
                  Add a note in your garden
                </Link>
              )}
              {item.fromUsername ? (
                <button className="btn btn--ghost" onClick={reply}>
                  Send a bouquet back
                </button>
              ) : (
                <p className="open__anon">They chose to stay anonymous, so there&rsquo;s no one to reply to.</p>
              )}
              <CardButton arrangement={item.arrangement} title={item.letter.title} fromLine={item.from ? `from ${item.from}` : ''} />
              {!reduce && (
                <button className="btn btn--quiet" onClick={replay}>
                  Open it again
                </button>
              )}
              {error && (
                <p className="form-error" role="alert">
                  {error}
                </p>
              )}
            </motion.div>
          </motion.section>
        )}
      </AnimatePresence>
    </Page>
  );
}
