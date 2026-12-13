// "From your hands to theirs": a pinned scroll story.
//
// The section is very tall (see ScrollStory.css). Inside it, a "sticky" stage
// stays on screen while you scroll, and `scrollYProgress` (0 → 1) drives
// everything: flowers rise into the wrap, a letter is written, the envelope
// seals and posts, and the bouquet ends up planted in someone's garden.
//
// People who ask their device for reduced motion get the plain step list instead.

import { useMemo, useRef, useState } from 'react';
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import BouquetScene from '../flowers/BouquetScene.jsx';
import { arrangementFromStems } from '../flowers/Bouquet.jsx';
import WaxSeal from '../ui/WaxSeal.jsx';
import Postmark from '../ui/Postmark.jsx';
import HowItWorks, { STEPS } from './HowItWorks.jsx';
import './ScrollStory.css';

const STORY_BOUQUET = {
  stems: [
    { type: 'fern', variant: 'green' },
    { type: 'rose', variant: 'crimson' },
    { type: 'peony', variant: 'coral' },
    { type: 'tulip', variant: 'butter' },
    { type: 'hydrangea', variant: 'pink' },
    { type: 'daisy', variant: 'white' },
    { type: 'lavender', variant: 'purple' },
  ],
  paper: 'kraft',
  ribbon: { style: 'bow', color: 'crimson' },
};

// One flower rising into the wrap at its own moment in the first quarter.
function RisingStem({ progress, index, count, children }) {
  const start = 0.03 + (index / count) * 0.17;
  const opacity = useTransform(progress, [start, start + 0.04], [0, 1]);
  const y = useTransform(progress, [start, start + 0.06], [140, 0]);
  return <motion.g style={{ opacity, y }}>{children}</motion.g>;
}

function Story() {
  const ref = useRef(null);
  const [active, setActive] = useState(0);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  useMotionValueEvent(p, 'change', (v) => setActive(Math.min(3, Math.floor(v * 4))));

  const arrangement = useMemo(() => arrangementFromStems(STORY_BOUQUET), []);
  const today = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long' });

  /* bouquet: centre → slides left for the letter → shrinks into the envelope → reappears in the garden */
  const bqX = useTransform(p, [0.25, 0.32, 0.5, 0.58], ['0%', '-22%', '-22%', '0%']);
  const bqY = useTransform(p, [0.5, 0.58, 0.8, 0.88], ['0%', '12%', '12%', '-4%']);
  const bqScale = useTransform(p, [0.5, 0.58, 0.8, 0.88], [1, 0.5, 0.5, 0.72]);
  const bqOpacity = useTransform(p, [0.6, 0.64, 0.82, 0.88], [1, 0, 0, 1]);

  /* letter */
  const ltOpacity = useTransform(p, [0.27, 0.32, 0.56, 0.62], [0, 1, 1, 0]);
  const ltX = useTransform(p, [0.27, 0.33, 0.5, 0.58], ['30%', '0%', '0%', '-40%']);
  const ltScale = useTransform(p, [0.5, 0.58], [1, 0.45]);
  const ltReveal = useTransform(p, [0.33, 0.47], ['inset(0 100% 0 0)', 'inset(0 0% 0 0)']);

  /* envelope */
  const envOpacity = useTransform(p, [0.52, 0.57, 0.74, 0.79], [0, 1, 1, 0]);
  const envY = useTransform(p, [0.52, 0.58], ['40%', '0%']);
  const envX = useTransform(p, [0.73, 0.8], ['0%', '120%']);
  const envRotate = useTransform(p, [0.73, 0.8], [0, 10]);
  const flapRotate = useTransform(p, [0.62, 0.67], [180, 0]);
  const sealScale = useTransform(p, [0.67, 0.7], [0, 1]);
  const markOpacity = useTransform(p, [0.7, 0.72], [0, 1]);

  /* garden */
  const gardenOpacity = useTransform(p, [0.8, 0.87], [0, 1]);
  const gardenScale = useTransform(p, [0.8, 0.87], [0.94, 1]);

  /* progress rail */
  const railScale = useTransform(p, [0, 1], [0, 1]);

  return (
    <section className="story" ref={ref} aria-labelledby="story-title">
      <div className="story__sticky">
        <div className="container story__grid">
          <div className="story__text">
            <h2 id="story-title">From your hands to theirs</h2>
            <ol className="story__steps">
              {STEPS.map((step, i) => (
                <li key={step.title} className={`story__step ${i === active ? 'is-active' : ''}`} aria-current={i === active ? 'step' : undefined}>
                  <span className="story__num">{i + 1}</span>
                  <div>
                    <h3>{step.title}</h3>
                    <p>{step.text}</p>
                  </div>
                </li>
              ))}
            </ol>
            <div className="story__rail" aria-hidden="true">
              <motion.span style={{ scaleX: railScale }} />
            </div>
          </div>

          <div className="story__stage" aria-hidden="true">
            {/* the garden frame for the last step */}
            <motion.div className="story__garden" style={{ opacity: gardenOpacity, scale: gardenScale }}>
              <span className="story__garden-label">Planted in Asha&rsquo;s garden, {today}</span>
            </motion.div>

            <motion.div className="story__bouquet" style={{ x: bqX, y: bqY, scale: bqScale, opacity: bqOpacity }}>
              <BouquetScene
                arrangement={arrangement}
                wrapItem={(item, i, el) => (
                  <RisingStem progress={p} index={i} count={arrangement.items.length}>
                    {el}
                  </RisingStem>
                )}
              />
            </motion.div>

            <motion.div className="story__letter" style={{ opacity: ltOpacity, x: ltX, scale: ltScale }}>
              <motion.div className="story__ink" style={{ clipPath: ltReveal }}>
                <p>Dear Asha,</p>
                <p>I never properly thanked you for last winter. You made it bearable.</p>
                <p className="story__sign">With love, Meera</p>
              </motion.div>
            </motion.div>

            <motion.div className="story__envelope" style={{ opacity: envOpacity, y: envY, x: envX, rotate: envRotate }}>
              <svg viewBox="0 0 320 210" className="story__env-body">
                <rect x="0" y="0" width="320" height="210" rx="6" fill="#F7F1E4" />
                <path d="M0 210 L160 100 L320 210 Z" fill="#EFE5D1" />
                <path d="M0 0 L160 118 L320 0" fill="none" stroke="rgba(30,58,51,0.12)" strokeWidth="1.5" />
                <g transform="translate(232 18)">
                  <rect width="68" height="82" fill="#F2B8C4" stroke="#F7F1E4" strokeWidth="5" strokeDasharray="4 3" />
                  <circle cx="34" cy="38" r="15" fill="#C2364D" />
                  <path d="M34 53 L34 72" stroke="#4F7D52" strokeWidth="3" />
                </g>
              </svg>
              <motion.div className="story__flap" style={{ rotateX: flapRotate }}>
                <svg viewBox="0 0 320 120">
                  <path d="M0 0 L320 0 L160 118 Z" fill="#EADFC8" />
                </svg>
              </motion.div>
              <motion.div className="story__seal" style={{ scale: sealScale }}>
                <WaxSeal size={64} color="#C2364D" shade="#8A1F33" />
              </motion.div>
              <motion.div className="story__mark" style={{ opacity: markOpacity }}>
                <Postmark />
              </motion.div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function ScrollStory() {
  const reduce = useReducedMotion();
  return reduce ? <HowItWorks /> : <Story />;
}
