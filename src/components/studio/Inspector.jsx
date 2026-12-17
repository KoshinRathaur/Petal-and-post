import { getItemDef, getItemVariant } from '../../data/catalog';
import FlowerArt from '../flowers/FlowerArt.jsx';
import { bouquetMeanings, hiddenMessages } from '../../lib/flowerMessage';

const BASE_SCALE = 1.6; // shown as 100%

export { bouquetMeanings };

export default function Inspector({ item, items, onChange, onChangeCoalesced, onLayer, onDuplicate, onRemove, onDone, onPick }) {
  if (!item) {
    const meanings = bouquetMeanings(items);
    return (
      <div className="inspector">
        <h2 className="inspector__title">What your bouquet says</h2>
        {meanings.length === 0 ? (
          <p className="inspector__muted">Each flower carries a meaning. Add a few and they&rsquo;ll be read out here.</p>
        ) : (
          <ul className="meanings">
            {meanings.map((m) => (
              <li key={m.key}>
                <FlowerArt type={m.type} variant={m.variant} cropHead className="meanings__art" />
                <span>
                  <strong>{m.name}</strong>
                  <em>{m.note}</em>
                </span>
              </li>
            ))}
          </ul>
        )}
        {hiddenMessages(items).map((line) => (
          <p key={line} className="inspector__secret">
            <span>Hidden message unlocked</span>
            {line}
          </p>
        ))}
        {meanings.length > 0 && hiddenMessages(items).length === 0 && (
          <p className="inspector__hint">Some flowers hide a secret message when they&rsquo;re paired. Try a few combinations.</p>
        )}
        <p className="inspector__count">
          {items.length} {items.length === 1 ? 'stem' : 'stems'}
        </p>
        {items.length > 0 && (
          <details className="inspector__pieces">
            <summary>Choose a piece to edit</summary>
            <ul>
              {items.map((it, i) => {
                const d = getItemDef(it.type);
                const v = getItemVariant(it.type, it.variant);
                return (
                  <li key={it.id}>
                    <button type="button" className="chip" onClick={() => onPick(it.id)}>
                      {i + 1}. {d.variants.length > 1 ? `${v.name} ${d.name.toLowerCase()}` : d.name}
                    </button>
                  </li>
                );
              })}
            </ul>
          </details>
        )}
        <details className="inspector__keys">
          <summary>Keyboard shortcuts</summary>
          <dl>
            <dt>Arrows</dt><dd>Move the selected flower (hold Shift for bigger steps)</dd>
            <dt>[ and ]</dt><dd>Turn</dd>
            <dt>− and +</dt><dd>Resize</dd>
            <dt>Delete</dt><dd>Remove</dd>
            <dt>Ctrl Z / Ctrl Y</dt><dd>Undo / redo</dd>
            <dt>Esc</dt><dd>Deselect</dd>
          </dl>
        </details>
      </div>
    );
  }

  const def = getItemDef(item.type);
  const variant = getItemVariant(item.type, item.variant);
  return (
    <div className="inspector">
      <div className="inspector__head">
        <FlowerArt type={item.type} variant={variant.id} cropHead={def.anchor !== 'center'} className="inspector__art" />
        <div>
          <h2 className="inspector__title">{def.name}</h2>
          <p className="inspector__muted">{variant.note}</p>
        </div>
      </div>

      {def.variants.length > 1 && (
        <fieldset className="inspector__field">
          <legend>Colour</legend>
          <div className="swatches" role="radiogroup" aria-label={`${def.name} colour`}>
            {def.variants.map((v) => (
              <button
                key={v.id}
                role="radio"
                aria-checked={v.id === variant.id}
                className="swatch"
                style={{ '--swatch': v.petal, '--swatch-deep': v.deep }}
                onClick={() => onChange({ variant: v.id })}
                title={v.name}
              >
                <span className="visually-hidden">{v.name}</span>
              </button>
            ))}
          </div>
        </fieldset>
      )}

      <label className="inspector__field">
        <span className="inspector__row">
          Turn <output>{item.rotation}°</output>
        </span>
        <input
          type="range"
          min="-180"
          max="180"
          value={item.rotation}
          onChange={(e) => onChangeCoalesced('rotate', { rotation: Number(e.target.value) })}
        />
      </label>

      <label className="inspector__field">
        <span className="inspector__row">
          Size <output>{Math.round((item.scale / BASE_SCALE) * 100)}%</output>
        </span>
        <input
          type="range"
          min="0.5"
          max="2.8"
          step="0.05"
          value={item.scale}
          onChange={(e) => onChangeCoalesced('scale', { scale: Number(e.target.value) })}
        />
      </label>

      <div className="inspector__actions">
        <button className="chip" onClick={() => onLayer(1)}>Bring forward</button>
        <button className="chip" onClick={() => onLayer(-1)}>Send back</button>
        <button className="chip" onClick={onDuplicate}>Duplicate</button>
        <button className="chip chip--danger" onClick={onRemove}>Remove</button>
      </div>

      <button className="btn btn--quiet inspector__done" onClick={onDone}>
        Done with this {def.group === 'flowers' ? 'flower' : 'piece'}
      </button>
    </div>
  );
}
