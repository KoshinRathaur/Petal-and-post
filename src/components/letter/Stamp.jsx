import { useId } from 'react';
import { FlowerGlyph } from '../flowers/FlowerArt';
import { getStamp } from '../../data/letters';

// A little postage stamp with a perforated edge. The perforations are holes
// punched out with an SVG mask, so the stamp looks right on any paper colour.
export default function Stamp({ stamp, className }) {
  const s = getStamp(stamp);
  const maskId = `stamp-${useId().replace(/:/g, '')}`;
  if (s.id === 'none') return null;

  const holes = [];
  for (let x = 0; x <= 80; x += 8) holes.push([x, 0], [x, 96]);
  for (let y = 8; y < 96; y += 8) holes.push([0, y], [80, y]);

  return (
    <svg viewBox="0 0 80 96" className={className} aria-hidden="true">
      <defs>
        <mask id={maskId}>
          <rect width="80" height="96" fill="white" />
          {holes.map(([x, y]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r="3.2" fill="black" />
          ))}
        </mask>
      </defs>
      <g mask={`url(#${maskId})`}>
        <rect width="80" height="96" fill="#FFFDF8" />
        <rect x="7" y="7" width="66" height="82" fill={s.bg} />
        {s.flower ? (
          <svg x="12" y="10" width="56" height="62" viewBox={s.flower === 'butterfly' ? '14 20 92 84' : '0 0 120 130'}>
            <FlowerGlyph type={s.flower} variant={s.variant} />
          </svg>
        ) : s.id === 'ring' ? (
          <g>
            <ellipse cx="40" cy="50" rx="17" ry="15" fill="none" stroke="#D9A520" strokeWidth="5" />
            <ellipse cx="40" cy="50" rx="17" ry="15" fill="none" stroke="#F7E2A6" strokeWidth="1.2" transform="translate(-1 -1)" />
            <path d="M33 34 L40 24 L47 34 L40 40 Z" fill="#DCEBFA" stroke="#8FB2E3" strokeWidth="1" />
            <path d="M33 34 L47 34 M40 24 L40 40" stroke="#B4CEF8" strokeWidth="0.8" />
            <circle cx="52" cy="24" r="1.4" fill="#fff" />
            <circle cx="27" cy="28" r="1" fill="#fff" />
          </g>
        ) : (
          <path d="M40 66 C 22 52 16 42 16 34 a12 12 0 0 1 24 -4 a12 12 0 0 1 24 4 c0 8 -6 18 -24 32Z" fill="#D9365A" />
        )}
        <text x="40" y="83" textAnchor="middle" fontFamily="var(--font-display)" fontStyle="italic" fontSize="7.5" fill="#3a3a3a">
          petal &amp; post
        </text>
      </g>
    </svg>
  );
}
