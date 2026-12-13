import Page from '../components/layout/Page.jsx';
import Hero from '../components/home/Hero.jsx';
import FlowerOfTheDay from '../components/home/FlowerOfTheDay.jsx';
import FlowerCarousel from '../components/home/FlowerCarousel.jsx';
import Collections from '../components/home/Collections.jsx';
import HowItWorks from '../components/home/HowItWorks.jsx';

export default function Home() {
  return (
    <Page>
      <Hero />
      <FlowerOfTheDay />
      <FlowerCarousel />
      <Collections />
      <HowItWorks />
    </Page>
  );
}
