import { TEMPLATES } from '../../data/templates';
import Bouquet from '../flowers/Bouquet.jsx';

export default function TemplateStrip({ activeId, onPick }) {
  return (
    <div className="templates" role="list" aria-label="Ready-made bouquets">
      {TEMPLATES.map((t) => (
        <button
          key={t.id}
          role="listitem"
          className={`template ${activeId === t.id ? 'is-active' : ''}`}
          onClick={() => onPick(t)}
          aria-pressed={activeId === t.id}
        >
          <Bouquet stems={t.stems} extras={t.extras} paper={t.paper} ribbon={t.ribbon} className="template__art" title="" aria-hidden="true" />
          <span>{t.title}</span>
        </button>
      ))}
    </div>
  );
}
