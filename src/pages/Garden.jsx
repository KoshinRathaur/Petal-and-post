import { useState } from 'react';
import { Link } from 'react-router-dom';
import Page from '../components/layout/Page.jsx';
import FlowerArt from '../components/flowers/FlowerArt.jsx';
import GardenTabs from '../components/garden/GardenTabs.jsx';
import { FLOWERS } from '../data/flowers';
import './Garden.css';

const FILTERS = [
  { id: 'all', label: 'All flowers' },
  { id: 'love', label: 'Love' },
  { id: 'friendship', label: 'Friendship' },
  { id: 'gratitude', label: 'Gratitude' },
  { id: 'joy', label: 'Joy' },
  { id: 'calm', label: 'Calm' },
  { id: 'remembrance', label: 'Remembrance' },
];

function GardenCard({ flower }) {
  const [variantId, setVariantId] = useState(flower.variants[0].id);
  const variant = flower.variants.find((v) => v.id === variantId);
  return (
    <article className="plot" style={{ '--tint': variant.petal }}>
      <FlowerArt type={flower.id} variant={variantId} className="plot__art" title={`${variant.name} ${flower.name.toLowerCase()}`} />
      <h2 className="plot__name">{flower.name}</h2>
      <p className="plot__latin">{flower.latin}</p>
      <p className="plot__meaning">{flower.meaning}</p>
      <p className="plot__note">{variant.note}</p>
      {flower.variants.length > 1 && (
        <div className="swatches plot__swatches" role="radiogroup" aria-label={`${flower.name} colours`}>
          {flower.variants.map((v) => (
            <button
              key={v.id}
              role="radio"
              aria-checked={v.id === variantId}
              className="swatch"
              style={{ '--swatch': v.petal, '--swatch-deep': v.deep }}
              onClick={() => setVariantId(v.id)}
            >
              <span className="visually-hidden">{v.name}</span>
            </button>
          ))}
        </div>
      )}
    </article>
  );
}

export default function Garden() {
  const [filter, setFilter] = useState('all');
  const shown = filter === 'all' ? FLOWERS : FLOWERS.filter((f) => f.category === filter);

  return (
    <Page className="container garden">
      <GardenTabs />
      <header className="garden__head">
        <h1>Flowers and meanings</h1>
        <p>
          Twelve flowers, each with something to say. Read what they mean, try their colours, then take
          your favourites to the <Link to="/create">studio</Link>.
        </p>
      </header>

      <div className="garden__filters" role="group" aria-label="Filter by meaning">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            className={`chip ${filter === f.id ? 'is-on' : ''}`}
            aria-pressed={filter === f.id}
            onClick={() => setFilter(f.id)}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="garden__grid">
        {shown.map((flower) => (
          <GardenCard key={flower.id} flower={flower} />
        ))}
      </div>
    </Page>
  );
}
