import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import Bouquet from '../flowers/Bouquet.jsx';
import FloatingPetals from '../ui/FloatingPetals.jsx';
import Postmark from '../ui/Postmark.jsx';
import './Hero.css';

const HERO_STEMS = [
  { type: 'lavender', variant: 'purple' },
  { type: 'rose', variant: 'blush' },
  { type: 'hydrangea', variant: 'blue' },
  { type: 'tulip', variant: 'pink' },
  { type: 'peony', variant: 'blush' },
  { type: 'forgetmenot', variant: 'blue' },
  { type: 'cherry', variant: 'pale' },
];

export default function Hero() {
  const reduce = useReducedMotion();
  const rise = (delay) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 18 },
          animate: { opacity: 1, y: 0 },
          transition: { delay, duration: 0.8, ease: [0.22, 1, 0.36, 1] },
        };

  return (
    <section className="hero">
      <FloatingPetals />
      <div className="container hero__grid">
        <div className="hero__copy">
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
        </div>

        <div className="hero__art">
          <div className="stamp">
            <div className="stamp__inner">
              <Bouquet
                stems={HERO_STEMS}
                wrap="#C9D3E6"
                ribbon="#1E3A33"
                animate
                sway
                className="hero__bouquet"
                title="A wrapped bouquet of lavender, roses, hydrangea, tulips, peony, forget-me-nots and cherry blossom"
              />
              <span className="stamp__value">with love</span>
            </div>
          </div>
          <Postmark className="hero__postmark" />
        </div>
      </div>
    </section>
  );
}
