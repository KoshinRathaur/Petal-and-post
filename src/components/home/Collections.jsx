import { Link } from 'react-router-dom';
import { COLLECTIONS } from '../../data/templates';
import { getItemDef } from '../../data/catalog';
import { getPaper } from '../../data/wrapping';
import Bouquet from '../flowers/Bouquet.jsx';
import './Collections.css';

export default function Collections() {
  return (
    <section className="collections container" aria-labelledby="collections-title">
      <div className="section-head">
        <h2 id="collections-title">Bouquets for the things you mean to say</h2>
        <p>Start from one of these and make it yours in the studio.</p>
      </div>

      <div className="collections__grid">
        {COLLECTIONS.map((c) => {
          const names = [...new Set(c.stems.map((s) => getItemDef(s.type).name.toLowerCase()))];
          return (
            <article key={c.id} className="collection">
              <div className="collection__art" style={{ '--tint': getPaper(c.paper).color }}>
                <Bouquet stems={c.stems} extras={c.extras} paper={c.paper} ribbon={c.ribbon} title={`${c.title}: ${names.join(', ')}`} />
              </div>
              <h3 className="collection__title">{c.title}</h3>
              <p className="collection__blurb">{c.blurb}</p>
              <Link to={`/create?template=${c.id}`} className="btn btn--quiet collection__link">
                Start with this one
              </Link>
            </article>
          );
        })}
      </div>
    </section>
  );
}
