// The letter itself, drawn on the chosen paper in the chosen handwriting.
// The composer shows it as a live preview; the inbox (Phase 6) will reuse it.

import FlowerArt from '../flowers/FlowerArt.jsx';
import WaxSeal from '../ui/WaxSeal.jsx';
import Stamp from './Stamp.jsx';
import { getCorners, getHandwriting, getLetterPaper, getSeal, getTheme } from '../../data/letters';
import './LetterCard.css';

export default function LetterCard({ letter, className = '' }) {
  const paper = getLetterPaper(letter.paper);
  const hand = getHandwriting(letter.font);
  const signHand = letter.signFont && letter.signFont !== 'same' ? getHandwriting(letter.signFont) : null;
  const seal = getSeal(letter.seal);
  const corners = getCorners(letter.corners);
  const message = letter.message.trim();
  const signOff = letter.anonymous ? 'Someone who thinks of you' : letter.signature.trim();

  return (
    <article
      className={`letter letter--${paper.id} ${letter.stamp !== 'none' ? 'letter--stamped' : ''} ${className}`}
      style={{
        '--letter-bg': paper.bg,
        '--letter-ink': paper.ink,
        '--letter-accent': paper.accent,
        '--hand': hand.family,
        '--hand-size': hand.size,
        '--hand-style': hand.italic ? 'italic' : 'normal',
      }}
    >
      {corners.flower && (
        <>
          <FlowerArt type={corners.flower} variant={corners.variant} className="letter__corner letter__corner--tl" />
          <FlowerArt type={corners.flower} variant={corners.variant} className="letter__corner letter__corner--br" />
        </>
      )}
      <Stamp stamp={letter.stamp} className="letter__stamp" />

      <div className="letter__body">
        {letter.recipient && <p className="letter__to">for @{letter.recipient}</p>}
        <p className={`letter__message ${message ? '' : 'is-placeholder'}`}>
          {message || getTheme(letter.theme).starters[0]}
        </p>
        {signOff && (
          <p
            className="letter__sign"
            style={
              signHand
                ? { fontFamily: signHand.family, fontSize: `calc(${signHand.size} * 1.05rem)`, fontStyle: signHand.italic ? 'italic' : 'normal' }
                : undefined
            }
          >
            {letter.anonymous ? signOff : `with love, ${signOff}`}
          </p>
        )}
      </div>

      <div className="letter__seal">
        <WaxSeal size={58} color={seal.color} shade={seal.shade} />
      </div>
    </article>
  );
}
