// A wrapped bouquet, drawn from a simple list of stems:
//   [{ type: 'rose', variant: 'blush' }, { type: 'daisy', variant: 'white' }, ...]
//
// This is the same data shape the studio (Phase 2) will save to the database
// as `flower_data`, so anything you build there can be re-drawn here.

import { motion, useReducedMotion } from 'framer-motion';
import { FlowerGlyph } from './FlowerArt';

const GATHER_X = 200;
const GATHER_Y = 372;

// Fan the stems out: a taller back row and a shorter front row.
export function autoArrange(stems) {
  const back = stems.filter((_, i) => i % 2 === 0);
  const front = stems.filter((_, i) => i % 2 === 1);
  const place = (row, spread, scale, dip) =>
    row.map((stem, i) => {
      const t = row.length === 1 ? 0 : (i / (row.length - 1)) * 2 - 1; // -1 … 1
      return {
        ...stem,
        rotation: t * spread,
        scale: scale - Math.abs(t) * dip,
      };
    });
  return [...place(back, 28, 1.85, 0.15), ...place(front, 21, 1.45, 0.08)];
}

function placeTransform({ rotation = 0, scale = 1 }) {
  return `translate(${GATHER_X - 60 * scale} ${GATHER_Y - 200 * scale}) scale(${scale}) rotate(${rotation} 60 200)`;
}

export default function Bouquet({
  stems,
  wrap = '#DCE3DE',
  ribbon = '#C98A92',
  animate = false,
  sway = false,
  title,
  className,
}) {
  const reduce = useReducedMotion();
  const arranged = autoArrange(stems);
  const shouldAnimate = animate && !reduce;
  const shouldSway = sway && !reduce;

  return (
    <svg
      viewBox="0 0 400 480"
      className={className}
      role="img"
      aria-label={title ?? `A bouquet of ${stems.length} flowers`}
    >
      {/* back of the wrapping paper */}
      <path d="M86 236 L314 236 L232 446 L168 446 Z" fill={wrap} opacity="0.55" />
      <path d="M86 236 L120 214 L160 238 Z" fill={wrap} opacity="0.7" />
      <path d="M314 236 L282 210 L242 238 Z" fill={wrap} opacity="0.7" />

      <motion.g
        style={{ transformOrigin: `${GATHER_X}px ${GATHER_Y}px`, transformBox: 'view-box' }}
        animate={shouldSway ? { rotate: [-0.8, 0.8, -0.8] } : undefined}
        transition={shouldSway ? { duration: 9, repeat: Infinity, ease: 'easeInOut' } : undefined}
      >
        {arranged.map((stem, i) => (
          <motion.g
            key={`${stem.type}-${i}`}
            initial={shouldAnimate ? { opacity: 0, y: 70 } : false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 + i * 0.13, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          >
            <g transform={placeTransform(stem)}>
              <FlowerGlyph type={stem.type} variant={stem.variant} />
            </g>
          </motion.g>
        ))}
      </motion.g>

      {/* front of the wrapping paper */}
      <path d="M200 452 L196 474 M204 452 L209 472 M199 452 L201 476" stroke="#5E7D5F" strokeWidth="3" strokeLinecap="round" />
      <path d="M112 300 C 160 318 240 318 288 300 L226 452 L174 452 Z" fill={wrap} />
      <path d="M112 300 C 160 318 240 318 288 300" stroke="rgba(30,58,51,0.12)" strokeWidth="1.5" fill="none" />
      <path d="M200 318 L200 452" stroke="rgba(30,58,51,0.08)" strokeWidth="1.5" />
      <path d="M150 314 L186 452 M250 314 L214 452" stroke="rgba(255,255,255,0.45)" strokeWidth="1.2" />

      {/* ribbon */}
      <g transform="translate(200 392)">
        <path d="M0 0 C -22 -20 -46 -12 -40 6 C -34 22 -12 10 0 0Z" fill={ribbon} />
        <path d="M0 0 C 22 -20 46 -12 40 6 C 34 22 12 10 0 0Z" fill={ribbon} />
        <path d="M-2 2 C -10 20 -18 38 -26 52" stroke={ribbon} strokeWidth="5" fill="none" strokeLinecap="round" />
        <path d="M2 2 C 8 22 16 38 22 56" stroke={ribbon} strokeWidth="5" fill="none" strokeLinecap="round" />
        <ellipse rx="7" ry="6" fill={ribbon} stroke="rgba(0,0,0,0.12)" />
      </g>
    </svg>
  );
}
