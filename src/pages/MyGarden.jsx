// My Forever Garden: every bouquet I've received or sent, as a gallery.

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Page from '../components/layout/Page.jsx';
import BouquetScene from '../components/flowers/BouquetScene.jsx';
import FlowerArt from '../components/flowers/FlowerArt.jsx';
import GardenTabs from '../components/garden/GardenTabs.jsx';
import { friendlyError } from '../lib/supabase';
import { addFavourite, getGarden, removeFavourite } from '../lib/garden';
import { getPaper } from '../data/wrapping';
import './MyGarden.css';

const FILTERS = [
  { id: 'all', label: 'Everything' },
  { id: 'received', label: 'Received' },
  { id: 'sent', label: 'Sent' },
  { id: 'favourite', label: 'Favourites' },
  { id: 'notes', label: 'With notes' },
];

const EMPTY = {
  all: 'Your garden fills up as you open bouquets sent to you, and as you send your own.',
  received: 'Nothing here yet. Bouquets sent to you grow here once you’ve opened their envelope.',
  sent: 'You haven’t sent a bouquet yet.',
  favourite: 'No favourites yet. Tap the heart on any bouquet to keep it close.',
  notes: 'No notes yet. Open a bouquet and write down what it meant to you.',
};

export const gardenDate = (iso) => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

export function whoLine(b) {
  if (b.kind === 'sent') return b.otherName ? `To ${b.otherName}` : 'Shared by link';
  return b.otherName ? `From ${b.otherName}` : 'From someone who thinks of you';
}

export default function MyGarden() {
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    let cancelled = false;
    getGarden()
      .then((list) => !cancelled && setItems(list))
      .catch((err) => {
        if (cancelled) return;
        setError(friendlyError(err));
        setItems([]);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const toggleFavourite = async (e, b) => {
    e.preventDefault(); // the heart sits inside the card's link
    e.stopPropagation();
    const next = !b.favourite;
    setItems((list) => list.map((x) => (x.id === b.id ? { ...x, favourite: next } : x)));
    try {
      if (next) await addFavourite(b.id);
      else await removeFavourite(b.id);
    } catch (err) {
      setItems((list) => list.map((x) => (x.id === b.id ? { ...x, favourite: !next } : x)));
      setError(friendlyError(err));
    }
  };

  const shown = (items ?? []).filter((b) =>
    filter === 'all' ? true : filter === 'favourite' ? b.favourite : filter === 'notes' ? b.note : b.kind === filter,
  );
  const received = items?.filter((b) => b.kind === 'received').length ?? 0;
  const sent = items?.filter((b) => b.kind === 'sent').length ?? 0;

  return (
    <Page className="container mygarden">
      <GardenTabs />
      <header className="mygarden__head">
        <h1>My Forever Garden</h1>
        {items && items.length > 0 && (
          <p className="mygarden__count">
            {received} received and {sent} sent. Flowers here never wilt.
          </p>
        )}
      </header>

      {items && items.length > 0 && (
        <div className="mygarden__filters" role="group" aria-label="Show">
          {FILTERS.map((f) => (
            <button key={f.id} className={`chip ${filter === f.id ? 'is-on' : ''}`} aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}>
              {f.label}
            </button>
          ))}
        </div>
      )}

      {error && (
        <p className="form-error" role="alert">
          {error} If you haven&rsquo;t yet, run <code>supabase/migrations/0004_garden.sql</code> in Supabase.
        </p>
      )}
      {items === null && <p className="mygarden__muted" role="status">Walking out to the garden…</p>}

      {items && shown.length === 0 && !error && (
        <div className="mygarden__empty">
          <FlowerArt type="tulip" variant="pink" className="mygarden__empty-art" />
          <p>{EMPTY[filter]}</p>
          {filter === 'all' || filter === 'sent' ? (
            <Link to="/create" className="btn btn--primary">Make a bouquet</Link>
          ) : null}
        </div>
      )}

      {shown.length > 0 && (
        <ul className="plots">
          {shown.map((b) => (
            <li key={b.id}>
              <Link to={`/garden/mine/${b.id}`} className="plot-card" style={{ '--tint': getPaper(b.arrangement.paper).color ?? '#dce3de' }}>
                <div className="plot-card__frame">
                  <BouquetScene arrangement={b.arrangement} title="" aria-hidden="true" />
                  <button
                    type="button"
                    className={`heart ${b.favourite ? 'is-on' : ''}`}
                    onClick={(e) => toggleFavourite(e, b)}
                    aria-pressed={b.favourite}
                    aria-label={b.favourite ? `Remove “${b.letter.title}” from favourites` : `Add “${b.letter.title}” to favourites`}
                  >
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M12 20.5 C 5 15.5 2.5 12 2.5 8.6 a4.6 4.6 0 0 1 9.5 -1.9 a4.6 4.6 0 0 1 9.5 1.9 c0 3.4 -2.5 6.9 -9.5 11.9Z" />
                    </svg>
                  </button>
                  <span className={`plot-card__kind plot-card__kind--${b.kind}`}>{b.kind === 'sent' ? 'Sent' : 'Received'}</span>
                </div>
                <h2 className="plot-card__title">{b.letter.title}</h2>
                <p className="plot-card__who">
                  {whoLine(b)}, {gardenDate(b.date)}
                </p>
                {b.note && <p className="plot-card__note">{b.note}</p>}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Page>
  );
}
