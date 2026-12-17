import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Page from '../components/layout/Page.jsx';
import Hero from '../components/home/Hero.jsx';
import FlowerOfTheDay from '../components/home/FlowerOfTheDay.jsx';
import FlowerCarousel from '../components/home/FlowerCarousel.jsx';
import Collections from '../components/home/Collections.jsx';
import ScrollStory from '../components/home/ScrollStory.jsx';
import Intro from '../components/intro/Intro.jsx';

// The cherry blossom intro plays once per visit (until the browser tab is
// closed), and again whenever the address has ?intro=1. People who ask their
// device for reduced motion never see it.
const SEEN_KEY = 'petal-post:intro-seen';
const prefersReducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const alreadySeen = () => {
  try {
    return sessionStorage.getItem(SEEN_KEY) === '1';
  } catch {
    return false;
  }
};

export default function Home() {
  const [params, setParams] = useSearchParams();
  const forced = params.get('intro') === '1';
  const [intro, setIntro] = useState(() => (!prefersReducedMotion() && (forced || !alreadySeen()) ? 'playing' : 'off'));
  const [play, setPlay] = useState(intro === 'off'); // when the hero's own entrance may start

  // "Watch the intro again" while already on the homepage. This only reacts
  // when ?intro=1 appears, not when the intro finishes, so it can't loop.
  useEffect(() => {
    if (forced && !prefersReducedMotion()) {
      setPlay(false);
      setIntro('playing');
    }
  }, [forced]);

  const finish = () => {
    try {
      sessionStorage.setItem(SEEN_KEY, '1');
    } catch {
      /* private mode: it may play again next time, which is fine */
    }
    setIntro('off');
    if (forced) setParams({}, { replace: true });
  };

  return (
    <Page>
      {intro === 'playing' && <Intro onReveal={() => setPlay(true)} onDone={finish} />}
      <Hero play={play} />
      <FlowerOfTheDay />
      <FlowerCarousel />
      <Collections />
      <ScrollStory />
    </Page>
  );
}
