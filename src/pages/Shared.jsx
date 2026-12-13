// What someone sees when they open a private link: /b/<token>
// No account needed. The database only hands back what is safe to show.

import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import Page from '../components/layout/Page.jsx';
import BouquetScene from '../components/flowers/BouquetScene.jsx';
import FlowerArt from '../components/flowers/FlowerArt.jsx';
import LetterCard from '../components/letter/LetterCard.jsx';
import NotConnected from '../components/ui/NotConnected.jsx';
import { useAuth } from '../auth/AuthProvider.jsx';
import { friendlyError } from '../lib/supabase';
import { getSharedBouquet } from '../lib/cloudBouquets';
import { cleanArrangement, cleanLetter } from '../components/studio/storage';
import './Shared.css';

const TOKEN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default function Shared() {
  const { token } = useParams();
  const { configured, user } = useAuth();
  const reduce = useReducedMotion();
  const [state, setState] = useState({ status: 'loading' });

  useEffect(() => {
    if (!configured) return;
    if (!TOKEN.test(token)) {
      setState({ status: 'missing' });
      return;
    }
    let cancelled = false;
    getSharedBouquet(token)
      .then((row) => {
        if (cancelled) return;
        if (!row) return setState({ status: 'missing' });
        const arrangement = cleanArrangement({ items: row.flower_data, ...row.wrapping_data });
        const letter = cleanLetter({
          ...(row.letter_data ?? {}),
          title: row.title ?? '',
          message: row.message ?? '',
          signature: row.signature ?? '',
          anonymous: !row.sender_name,
        });
        setState({ status: 'ready', arrangement, letter, from: row.sender_name, sentOn: row.sent_on });
      })
      .catch((err) => !cancelled && setState({ status: 'error', message: friendlyError(err) }));
    return () => {
      cancelled = true;
    };
  }, [token, configured]);

  if (!configured) return <NotConnected />;

  if (state.status === 'loading') return <div className="page-loading" role="status">Unwrapping…</div>;

  if (state.status !== 'ready') {
    return (
      <Page className="container shared shared--missing">
        <FlowerArt type="daisy" className="shared__missing-art" />
        <h1>{state.status === 'error' ? 'This bouquet couldn’t be opened' : 'This link doesn’t open a bouquet'}</h1>
        <p>
          {state.status === 'error'
            ? state.message
            : 'It may have been copied only partly. Ask the person who sent it to share the link again.'}
        </p>
        <Link to="/" className="btn btn--primary">Visit Petal &amp; Post</Link>
      </Page>
    );
  }

  const { arrangement, letter, from, sentOn } = state;
  const date = new Date(sentOn).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

  return (
    <Page className="container shared">
      <header className="shared__head">
        <p className="shared__from">{from ? `From ${from}` : 'From someone who thinks of you'}, {date}</p>
        <h1>{letter.title}</h1>
      </header>

      <div className="shared__scene">
        <div className="shared__bouquet">
          <BouquetScene arrangement={arrangement} animate sway title={`The bouquet: ${letter.title}`} />
        </div>
        <motion.div
          className="shared__letter"
          initial={reduce ? false : { opacity: 0, y: 40, rotate: 4 }}
          animate={{ opacity: 1, y: 0, rotate: 1.5 }}
          transition={{ delay: reduce ? 0 : 1.4, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        >
          <LetterCard letter={letter} />
        </motion.div>
      </div>

      <section className="shared__after">
        <h2>Send one back?</h2>
        <p>Arrange a bouquet of your own and tuck a letter inside. It takes a few minutes.</p>
        <div className="shared__actions">
          <Link to="/create" className="btn btn--primary">Make a bouquet</Link>
          {!user && <Link to="/signup" className="btn btn--ghost">Make an account</Link>}
        </div>
      </section>
    </Page>
  );
}
