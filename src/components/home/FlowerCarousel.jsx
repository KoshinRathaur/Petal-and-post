import { useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { FLOWERS } from '../../data/flowers';
import FlowerArt from '../flowers/FlowerArt.jsx';
import './FlowerCarousel.css';

export default function FlowerCarousel() {
  const trackRef = useRef(null);
  const drag = useRef({ active: false, startX: 0, startScroll: 0, moved: false });
  const [selectedId, setSelectedId] = useState(FLOWERS[0].id);
  const [variantByFlower, setVariantByFlower] = useState({});
  const reduce = useReducedMotion();

  const selected = FLOWERS.find((f) => f.id === selectedId);
  const variantId = variantByFlower[selected.id] ?? selected.variants[0].id;
  const variant = selected.variants.find((v) => v.id === variantId);

  /* --- arrow buttons --- */
  const scrollByCards = (direction) => {
    const track = trackRef.current;
    if (!track) return;
    track.scrollBy({ left: direction * track.clientWidth * 0.8, behavior: reduce ? 'auto' : 'smooth' });
  };

  /* --- click-and-drag with a mouse (touch screens already swipe natively) --- */
  const onPointerDown = (e) => {
    if (e.pointerType !== 'mouse') return;
    drag.current = { active: true, startX: e.clientX, startScroll: trackRef.current.scrollLeft, moved: false };
  };
  const onPointerMove = (e) => {
    const d = drag.current;
    if (!d.active) return;
    const dx = e.clientX - d.startX;
    if (Math.abs(dx) > 4) {
      d.moved = true;
      trackRef.current.classList.add('is-dragging');
    }
    trackRef.current.scrollLeft = d.startScroll - dx;
  };
  const endDrag = () => {
    drag.current.active = false;
    trackRef.current?.classList.remove('is-dragging');
  };
  // Swallow the click that follows a drag, so dragging doesn't also select a card.
  const onClickCapture = (e) => {
    if (drag.current.moved) {
      e.stopPropagation();
      e.preventDefault();
      drag.current.moved = false;
    }
  };

  return (
    <section className="register" aria-labelledby="register-title">
      <div className="container">
        <div className="register__head">
          <div className="section-head">
            <h2 id="register-title">The flower register</h2>
            <p>Every flower here carries a meaning. Choose one to read it, then try its other colours.</p>
          </div>
          <div className="register__arrows">
            <button className="register__arrow" onClick={() => scrollByCards(-1)} aria-label="Scroll flowers left">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5 L8 12 L15 19" /></svg>
            </button>
            <button className="register__arrow" onClick={() => scrollByCards(1)} aria-label="Scroll flowers right">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5 L16 12 L9 19" /></svg>
            </button>
          </div>
        </div>
      </div>

      <div
        ref={trackRef}
        className="register__track"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerLeave={endDrag}
        onClickCapture={onClickCapture}
      >
        {FLOWERS.map((flower) => {
          const v = variantByFlower[flower.id] ?? flower.variants[0].id;
          const vObj = flower.variants.find((x) => x.id === v);
          const isSelected = flower.id === selectedId;
          return (
            <button
              key={flower.id}
              className={`specimen ${isSelected ? 'is-selected' : ''}`}
              aria-pressed={isSelected}
              onClick={() => setSelectedId(flower.id)}
              draggable={false}
              style={{ '--tint': vObj.petal }}
            >
              <FlowerArt type={flower.id} variant={v} className="specimen__art" />
              <span className="specimen__name">{flower.name}</span>
              <span className="specimen__latin">{flower.latin}</span>
            </button>
          );
        })}
      </div>

      <div className="container">
        <div className="register__panel" aria-live="polite" style={{ '--tint': variant.petal }}>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={`${selected.id}-${variant.id}`}
              className="register__panel-inner"
              initial={reduce ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.3 }}
            >
              <FlowerArt type={selected.id} variant={variant.id} cropHead className="register__panel-art" />
              <div className="register__panel-text">
                <h3>{selected.name}</h3>
                <p className="register__meaning">{selected.meaning}</p>
                <p className="register__note">
                  {selected.variants.length > 1 ? `In ${variant.name.toLowerCase()}: ` : ''}
                  <em>{variant.note}</em>
                </p>
              </div>
            </motion.div>
          </AnimatePresence>

          {selected.variants.length > 1 && (
            <div className="swatches" role="radiogroup" aria-label={`${selected.name} colours`}>
              {selected.variants.map((v) => (
                <button
                  key={v.id}
                  role="radio"
                  aria-checked={v.id === variant.id}
                  className="swatch"
                  style={{ '--swatch': v.petal, '--swatch-deep': v.deep }}
                  onClick={() => setVariantByFlower((prev) => ({ ...prev, [selected.id]: v.id }))}
                >
                  <span className="visually-hidden">{v.name}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
