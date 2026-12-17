// "What the flowers are saying": a small card the recipient can turn over to
// read the language of flowers, including any secret combination.

import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { flowerSaying } from '../../lib/flowerMessage';
import './FlowerMessage.css';

export default function FlowerMessage({ items }) {
  const [open, setOpen] = useState(false);
  const reduce = useReducedMotion();
  const { sentence, secrets } = flowerSaying(items);
  if (!sentence) return null;

  return (
    <div className="flower-message">
      <button className="btn btn--ghost" onClick={() => setOpen((v) => !v)} aria-expanded={open}>
        {open ? 'Hide what the flowers say' : 'Read what the flowers are saying'}
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            className="flower-message__card"
            initial={reduce ? false : { opacity: 0, rotateX: -70, y: -10 }}
            animate={{ opacity: 1, rotateX: 0, y: 0 }}
            exit={reduce ? undefined : { opacity: 0, rotateX: -70 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          >
            <p className="flower-message__label">In the language of flowers</p>
            <p className="flower-message__sentence">{sentence}</p>
            {secrets.map((line) => (
              <p key={line} className="flower-message__secret">
                <span>Hidden message</span>
                {line}
              </p>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
