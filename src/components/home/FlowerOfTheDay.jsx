import { FLOWERS } from '../../data/flowers';
import FlowerArt from '../flowers/FlowerArt.jsx';
import './FlowerOfTheDay.css';

// "Random", but the same for everyone all day: the day number picks the flower.
function flowerForToday(date = new Date()) {
  const dayNumber = Math.floor(date.getTime() / 86_400_000);
  return FLOWERS[dayNumber % FLOWERS.length];
}

export default function FlowerOfTheDay() {
  const flower = flowerForToday();
  const variant = flower.variants[0];
  return (
    <section className="fotd" aria-labelledby="fotd-title" style={{ '--tint': variant.petal }}>
      <div className="container fotd__inner">
        <FlowerArt type={flower.id} variant={variant.id} cropHead className="fotd__art" />
        <div>
          <h2 id="fotd-title" className="fotd__title">
            Today&rsquo;s flower is the {flower.name.toLowerCase()}
          </h2>
          <p className="fotd__meaning">{flower.meaning}</p>
        </div>
      </div>
    </section>
  );
}
