// A paper envelope with an optional bouquet tucked inside.
//
// Layers, back to front: the inside of the envelope, the bouquet, the front
// pocket, then the flap and wax seal on top. Opening the flap (rotateX) and
// lifting the bouquet are driven by the `state` prop, so the inbox cards and
// the big opening scene share one drawing.
//
//   state: 'sealed' | 'opening' | 'rising' | 'open'

import { motion, useReducedMotion } from 'framer-motion';
import BouquetScene from '../flowers/BouquetScene.jsx';
import WaxSeal from '../ui/WaxSeal.jsx';
import Stamp from '../letter/Stamp.jsx';
import { getSeal } from '../../data/letters';
import './Envelope.css';

// How far the bouquet is pushed down into the envelope (as a share of its own height).
const PEEK_Y = { sealed: '15%', opening: '15%', rising: '-16%', open: '-8%' };

export default function Envelope({ arrangement, letter, state = 'sealed', size = 'card', onSealClick }) {
  const reduce = useReducedMotion();
  const seal = getSeal(letter?.seal);
  const flapOpen = state !== 'sealed';
  const slow = size === 'stage' && !reduce;

  return (
    <div className={`envelope envelope--${size} ${flapOpen ? 'is-open' : ''}`}>
      <svg className="envelope__inside" viewBox="0 0 320 210" preserveAspectRatio="none" aria-hidden="true">
        <rect width="320" height="210" rx="6" fill="#E3D3B4" />
        <path d="M0 0 L160 110 L320 0" fill="#D8C5A2" />
      </svg>

      {arrangement && (
        <div className="envelope__window">
        <motion.div
          className="envelope__peek"
          initial={false}
          animate={{ y: PEEK_Y[state], scale: state === 'rising' ? 1.12 : 1 }}
          transition={{ duration: slow ? 1.1 : 0.4, ease: [0.22, 1, 0.36, 1], delay: state === 'rising' && slow ? 0.1 : 0 }}
        >
          <BouquetScene arrangement={arrangement} title="" aria-hidden="true" />
        </motion.div>
        </div>
      )}

      <svg className="envelope__pocket" viewBox="0 0 320 210" preserveAspectRatio="none" aria-hidden="true">
        {/* the back of an envelope: solid, with the folds of its side and bottom flaps */}
        <rect width="320" height="210" rx="6" fill="#F6EEDF" />
        <path d="M2 4 L146 122 M318 4 L174 122" stroke="rgba(120, 90, 50, 0.14)" strokeWidth="1.2" />
        <path d="M2 208 L146 122 Q160 114 174 122 L318 208" fill="#F1E6D1" stroke="rgba(120, 90, 50, 0.18)" strokeWidth="1.2" />
      </svg>

      {letter && letter.stamp !== 'none' && <Stamp stamp={letter.stamp} className="envelope__stamp" />}

      <motion.div
        className="envelope__flap"
        initial={false}
        animate={{ rotateX: flapOpen ? 180 : 0 }}
        transition={{ duration: slow ? 0.75 : 0.35, ease: [0.65, 0, 0.35, 1], delay: slow && state === 'opening' ? 0.2 : 0 }}
      >
        <svg viewBox="0 0 320 132" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 0 L320 0 L172 124 Q160 134 148 124 Z" fill="#EDE0C6" />
          <path d="M0 0 L148 124 Q160 134 172 124 L320 0" fill="none" stroke="rgba(120, 90, 50, 0.2)" strokeWidth="1.2" />
        </svg>
      </motion.div>

      <motion.button
        type="button"
        className="envelope__seal"
        onClick={onSealClick}
        disabled={!onSealClick}
        tabIndex={onSealClick ? 0 : -1}
        aria-label={onSealClick ? 'Break the seal and open it' : undefined}
        aria-hidden={onSealClick ? undefined : true}
        initial={false}
        animate={flapOpen ? { scale: 0, opacity: 0, rotate: 30 } : { scale: 1, opacity: 1, rotate: -8 }}
        transition={{ duration: slow ? 0.35 : 0.2 }}
        whileHover={onSealClick && !reduce ? { scale: 1.08, rotate: -2 } : undefined}
      >
        <WaxSeal size={size === 'stage' ? 74 : 40} color={seal.color} shade={seal.shade} />
      </motion.button>
    </div>
  );
}
