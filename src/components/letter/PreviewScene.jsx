// The bouquet with its name tag, and the letter beside it.
// Used by the letter composer, the Send page and shared links.

import BouquetScene from '../flowers/BouquetScene.jsx';
import LetterCard from './LetterCard.jsx';
import './PreviewScene.css';

export default function PreviewScene({ arrangement, letter, animate = false, className = '' }) {
  return (
    <div className={`preview-scene ${className}`}>
      <div className="preview-scene__bouquet">
        <BouquetScene arrangement={arrangement} animate={animate} title="The bouquet" />
      </div>
      <span className="preview-scene__tag">{letter.title.trim() || 'Your bouquet’s name'}</span>
      <LetterCard letter={letter} className="preview-scene__letter" />
    </div>
  );
}
