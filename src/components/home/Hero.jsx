import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import Bouquet from '../flowers/Bouquet.jsx';
import FloatingPetals from '../ui/FloatingPetals.jsx';
import Postmark from '../ui/Postmark.jsx';
import './Hero.css';

const HERO_STEMS = [
  { type: 'eucalyptus', variant: 'silver' },
  { type: 'lavender', variant: 'purple' },
  { type: 'rose', variant: 'blush' },
  { type: 'hydrangea', variant: 'blue' },
  { type: 'tulip', variant: 'pink' },
  { type: 'peony', variant: 'blush' },
  { type: 'forgetmenot', variant: 'blue' },
  { type: 'cherry', variant: 'pale' },
];

// `play` holds the entrance back while the intro is covering the page.
export default function Hero({ play = true }) {
  const reduce = useReducedMotion();
  const heroRef = useRef(null);

  // Scroll effect: as the hero scrolls away, the stamp drifts down and turns
  // a little while the words lift and fade. `p` goes from 0 to 1.
  const { scrollYProgress: p } = useScroll({ target: heroRef, offset: ['start start', 'end start'] });
  const artY = useTransform(p, [0, 1], [0, 160]);
  const artRotate = useTransform(p, [0, 1], [2, 9]);
  const copyY = useTransform(p, [0, 1], [0, -70]);
  const copyOpacity = useTransform(p, [0, 0.8], [1, 0]);

  const rise = (delay) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 18 },
          animate: play ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 },
          transition: { delay: play ? delay : 0, duration: 0.8, ease: [0.22, 1, 0.36, 1] },
        };

  return (
    <section className="hero" ref={heroRef}>
      <FloatingPetals />
      <div className="container hero__grid">
        <motion.div className="hero__copy" style={reduce ? undefined : { y: copyY, opacity: copyOpacity }}>
          <motion.h1 className="hero__title" {...rise(0.1)}>
            A little something, just for you.
          </motion.h1>
          <motion.p className="hero__note" {...rise(0.3)}>
            Flowers fade. Thoughtfulness doesn&rsquo;t.
          </motion.p>
          <motion.p className="hero__lede" {...rise(0.4)}>
            Arrange a bouquet stem by stem, tuck a letter inside, and send it to someone
            who should hear from you.
          </motion.p>
          <motion.div className="hero__actions" {...rise(0.5)}>
            <Link to="/create" className="btn btn--primary">
              Create a bouquet
            </Link>
            <Link to="/garden" className="btn btn--quiet">
              Explore the garden
            </Link>
          </motion.div>
        </motion.div>

        <motion.div className="hero__art" style={reduce ? { rotate: 2 } : { y: artY, rotate: artRotate }}>
          <div className="stamp">
            <div className="stamp__inner">
              {play ? (
              <Bouquet
                stems={HERO_STEMS}
                paper="airmail"
                ribbon={{ style: 'bow', color: 'spruce' }}
                animate
                sway
                className="hero__bouquet"
                title="A wrapped bouquet of eucalyptus, lavender, roses, hydrangea, tulips, peony, forget-me-nots and cherry blossom"
              />
              ) : (
                <div className="hero__bouquet hero__bouquet--waiting" />
              )}
              <span className="stamp__value">with love</span>
            </div>
          </div>
          <Postmark className="hero__postmark" />
        </motion.div>
      </div>
    </section>
  );
}
