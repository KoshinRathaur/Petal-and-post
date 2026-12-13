import { useState } from 'react';
import { FLOWERS } from '../../data/flowers';
import { DECOR } from '../../data/decor';
import { PAPERS, RIBBON_COLORS, RIBBON_STYLES } from '../../data/wrapping';
import FlowerArt from '../flowers/FlowerArt.jsx';
import { DRAG_TYPE } from './StudioCanvas.jsx';

const TABS = [
  { id: 'flowers', label: 'Flowers' },
  { id: 'greenery', label: 'Greenery' },
  { id: 'paper', label: 'Paper' },
  { id: 'ribbon', label: 'Ribbon' },
];

function ItemButton({ item, onAdd }) {
  const variant = item.variants[0].id;
  return (
    <button
      className="pal-item"
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData(DRAG_TYPE, JSON.stringify({ type: item.id, variant }));
        e.dataTransfer.effectAllowed = 'copy';
      }}
      onClick={() => onAdd(item.id, variant)}
      aria-label={`Add ${item.name.toLowerCase()}`}
    >
      <FlowerArt type={item.id} variant={variant} cropHead={item.anchor !== 'center'} className="pal-item__art" />
      <span>{item.name}</span>
    </button>
  );
}

export default function Palette({ arrangement, onAdd, onPaper, onRibbon }) {
  const [tab, setTab] = useState('flowers');

  return (
    <div className="palette">
      <div className="palette__tabs" role="tablist" aria-label="What to add">
        {TABS.map((t) => (
          <button
            key={t.id}
            role="tab"
            id={`tab-${t.id}`}
            aria-selected={tab === t.id}
            aria-controls={`panel-${t.id}`}
            className="palette__tab"
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="palette__panel" role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`}>
        {tab === 'flowers' && (
          <div className="pal-grid">
            {FLOWERS.map((f) => (
              <ItemButton key={f.id} item={f} onAdd={onAdd} />
            ))}
          </div>
        )}

        {tab === 'greenery' && (
          <div className="pal-grid">
            {DECOR.map((d) => (
              <ItemButton key={d.id} item={d} onAdd={onAdd} />
            ))}
          </div>
        )}

        {tab === 'paper' && (
          <div className="pal-papers" role="radiogroup" aria-label="Wrapping paper">
            {PAPERS.map((p) => (
              <button
                key={p.id}
                role="radio"
                aria-checked={arrangement.paper === p.id}
                className="pal-paper"
                onClick={() => onPaper(p.id)}
              >
                <span
                  className={`pal-paper__chip ${p.pattern ? `is-${p.pattern}` : ''} ${p.id === 'none' ? 'is-none' : ''}`}
                  style={p.color ? { '--chip': p.color } : undefined}
                />
                {p.name}
              </button>
            ))}
          </div>
        )}

        {tab === 'ribbon' && (
          <div className="pal-ribbon">
            {arrangement.paper === 'none' && <p className="pal-note">Ribbons tie the wrapping, so choose a paper to see one.</p>}
            <p className="pal-label">Style</p>
            <div className="pal-styles" role="radiogroup" aria-label="Ribbon style">
              {RIBBON_STYLES.map((s) => (
                <button
                  key={s.id}
                  role="radio"
                  aria-checked={arrangement.ribbon.style === s.id}
                  className="chip"
                  onClick={() => onRibbon({ style: s.id })}
                >
                  {s.name}
                </button>
              ))}
            </div>
            <p className="pal-label">Colour</p>
            <div className="swatches pal-colors" role="radiogroup" aria-label="Ribbon colour">
              {RIBBON_COLORS.map((c) => (
                <button
                  key={c.id}
                  role="radio"
                  aria-checked={arrangement.ribbon.color === c.id}
                  className="swatch"
                  style={{ '--swatch': c.color, '--swatch-deep': c.color }}
                  onClick={() => onRibbon({ color: c.id })}
                >
                  <span className="visually-hidden">{c.name}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
