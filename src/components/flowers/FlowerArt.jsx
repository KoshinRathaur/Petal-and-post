// Hand-drawn-style flowers, built from simple SVG shapes.
//
// Every flower lives in the same little 120 x 200 "drawing box":
//   - the bottom of the stem is at (60, 200)
//   - the flower head is centred around (60, 62)
// Because they all share that box, the bouquet code can rotate and scale any
// flower around its stem end and they will all meet neatly in the wrapping.

import { getItemDef, getItemVariant } from '../../data/catalog';

const CX = 60;
const CY = 62;
const STEM = '#4F7D52';
const LEAF = '#6FA06A';
const LEAF_DEEP = '#4F7D52';

/* ---------- small helpers ---------- */

// A tiny repeatable random generator, so "random" clusters look the same every render.
function seeded(seed) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const ring = (n, offset, render) =>
  Array.from({ length: n }, (_, i) => render(i, offset + (i * 360) / n));

// Petal outlines, drawn pointing straight up from (0, 0).
const roundPetal = (L, W) =>
  `M0 0 C ${-W} ${-L * 0.3} ${-W} ${-L} 0 ${-L} C ${W} ${-L} ${W} ${-L * 0.3} 0 0Z`;
const pointedPetal = (L, W) =>
  `M0 0 C ${-W} ${-L * 0.35} ${-W * 0.6} ${-L * 0.8} 0 ${-L} C ${W * 0.6} ${-L * 0.8} ${W} ${-L * 0.35} 0 0Z`;
const notchedPetal = (L, W) =>
  `M0 0 C ${-W} ${-L * 0.4} ${-W * 0.9} ${-L} ${-W * 0.3} ${-L} L 0 ${-L * 0.84} L ${W * 0.3} ${-L} C ${W * 0.9} ${-L} ${W} ${-L * 0.4} 0 0Z`;
const leafPath = (len = 30, w = 7) =>
  `M0 0 C ${len * 0.25} ${-w} ${len * 0.75} ${-w} ${len} 0 C ${len * 0.75} ${w} ${len * 0.25} ${w} 0 0Z`;

function ruffle(r, depth, points) {
  const pts = [];
  for (let i = 0; i < points * 2; i += 1) {
    const a = (Math.PI * i) / points;
    const rr = i % 2 === 0 ? r : r - depth;
    pts.push(`${(Math.cos(a) * rr).toFixed(1)},${(Math.sin(a) * rr).toFixed(1)}`);
  }
  return pts.join(' ');
}

function Stem({ top = CY + 20, leaves = true, curve = 0 }) {
  return (
    <g>
      <path
        d={`M60 200 C ${60 + curve} 165 ${60 - curve} 130 60 ${top}`}
        stroke={STEM}
        strokeWidth="3"
        fill="none"
        strokeLinecap="round"
      />
      {leaves && (
        <>
          <path d={leafPath(30, 8)} fill={LEAF} transform="translate(60 158) rotate(-150)" />
          <path d={leafPath(26, 7)} fill={LEAF_DEEP} transform="translate(60 176) rotate(-28)" />
        </>
      )}
    </g>
  );
}

/* ---------- flower heads ---------- */

const heads = {
  rose: (c) => (
    <g transform={`translate(${CX} ${CY})`}>
      {ring(5, 0, (i, a) => <path key={`a${i}`} d={roundPetal(34, 24)} fill={c.deep} transform={`rotate(${a})`} />)}
      {ring(5, 36, (i, a) => <path key={`b${i}`} d={roundPetal(28, 20)} fill={c.petal} transform={`rotate(${a})`} />)}
      {ring(5, 10, (i, a) => <path key={`c${i}`} d={roundPetal(18, 14)} fill={c.light} opacity="0.85" transform={`rotate(${a})`} />)}
      <path
        d="M0 0 m-3 0 a3 3 0 1 1 6 0 a6 6 0 1 1 -12 0 a9 9 0 1 1 18 0"
        stroke={c.deep}
        strokeWidth="1.6"
        fill="none"
        strokeLinecap="round"
      />
    </g>
  ),

  peony: (c) => (
    <g transform={`translate(${CX} ${CY})`}>
      {ring(9, 0, (i, a) => <path key={`a${i}`} d={roundPetal(38, 22)} fill={c.deep} transform={`rotate(${a})`} />)}
      {ring(9, 20, (i, a) => <path key={`b${i}`} d={roundPetal(31, 19)} fill={c.petal} transform={`rotate(${a})`} />)}
      {ring(7, 8, (i, a) => <path key={`c${i}`} d={roundPetal(21, 14)} fill={c.light} transform={`rotate(${a})`} />)}
      {ring(5, 30, (i, a) => <path key={`d${i}`} d={roundPetal(10, 7)} fill={c.petal} transform={`rotate(${a})`} />)}
    </g>
  ),

  daisy: (c) => (
    <g transform={`translate(${CX} ${CY})`}>
      {ring(18, 0, (i, a) => (
        <ellipse key={i} cx="0" cy="-22" rx="4.4" ry="15" fill={c.petal} stroke={c.deep} strokeWidth="0.7" transform={`rotate(${a})`} />
      ))}
      <circle r="9.5" fill="#DDAA36" />
      <circle r="6" fill="#C98F22" opacity="0.6" />
    </g>
  ),

  sunflower: (c) => (
    <g transform={`translate(${CX} ${CY})`}>
      {ring(20, 9, (i, a) => <path key={`a${i}`} d={pointedPetal(40, 7)} fill={c.deep} transform={`rotate(${a})`} />)}
      {ring(20, 0, (i, a) => <path key={`b${i}`} d={pointedPetal(37, 7)} fill={c.petal} transform={`rotate(${a})`} />)}
      <circle r="17" fill="#5A3B26" />
      <circle r="12" fill="#6E4A2E" />
      {Array.from({ length: 24 }, (_, i) => {
        const r = 14 * Math.sqrt(i / 24);
        const t = i * 2.4;
        return <circle key={i} cx={Math.cos(t) * r} cy={Math.sin(t) * r} r="1.1" fill="#3E2716" />;
      })}
    </g>
  ),

  tulip: (c) => (
    <g>
      <path d="M60 94 C 36 92 28 60 37 32 C 46 42 54 52 60 60 Z" fill={c.deep} />
      <path d="M60 94 C 84 92 92 60 83 32 C 74 42 66 52 60 60 Z" fill={c.deep} />
      <path
        d="M60 96 C 41 94 39 64 46 38 C 51 32 56 27 60 22 C 64 27 69 32 74 38 C 81 64 79 94 60 96 Z"
        fill={c.petal}
      />
      <path d="M60 30 C 57 50 57 72 60 92" stroke={c.light} strokeWidth="1.6" fill="none" opacity="0.8" />
    </g>
  ),

  lily: (c) => (
    <g transform={`translate(${CX} ${CY})`}>
      {ring(6, 0, (i, a) => (
        <g key={i} transform={`rotate(${a})`}>
          <path d={pointedPetal(46, 13)} fill={i % 2 ? c.light : c.petal} stroke={c.deep} strokeWidth="0.6" />
          <path d="M0 -4 L0 -38" stroke={c.deep} strokeWidth="1" opacity="0.6" />
          <circle cx="-3" cy="-18" r="0.9" fill={c.deep} />
          <circle cx="3" cy="-24" r="0.9" fill={c.deep} />
        </g>
      ))}
      {ring(6, 30, (i, a) => (
        <g key={`s${i}`} transform={`rotate(${a})`}>
          <path d="M0 0 L0 -22" stroke="#9AA86A" strokeWidth="1" />
          <ellipse cx="0" cy="-23" rx="1.6" ry="3" fill="#9A5A32" />
        </g>
      ))}
    </g>
  ),

  carnation: (c) => (
    <g transform={`translate(${CX} ${CY})`}>
      <polygon points={ruffle(37, 5, 22)} fill={c.deep} strokeLinejoin="round" />
      <polygon points={ruffle(31, 5, 20)} fill={c.petal} transform="rotate(8)" />
      <polygon points={ruffle(22, 4, 16)} fill={c.light} transform="rotate(4)" />
      <polygon points={ruffle(13, 3, 12)} fill={c.petal} />
    </g>
  ),

  hydrangea: (c) => {
    const florets = [];
    for (let i = 0; i < 34; i += 1) {
      const r = 33 * Math.sqrt((i + 0.5) / 34);
      const t = (i * 137.5 * Math.PI) / 180;
      const x = Math.cos(t) * r;
      const y = Math.sin(t) * r;
      const fill = i % 3 === 0 ? c.light : i % 3 === 1 ? c.petal : c.deep;
      florets.push(
        <g key={i} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(i * 23) % 90})`}>
          {ring(4, 0, (j, a) => <path key={j} d={roundPetal(7.5, 5)} fill={fill} transform={`rotate(${a})`} />)}
          <circle r="1.2" fill={c.deep} />
        </g>,
      );
    }
    return <g transform={`translate(${CX} ${CY})`}>{florets}</g>;
  },
};

/* ---------- flowers that need their own stems ---------- */

function CherryBranch({ c }) {
  const blossom = (x, y, s, key) => (
    <g key={key} transform={`translate(${x} ${y}) scale(${s})`}>
      {ring(5, 0, (i, a) => <path key={i} d={notchedPetal(20, 13)} fill={i % 2 ? c.light : c.petal} stroke={c.deep} strokeWidth="0.5" transform={`rotate(${a})`} />)}
      {ring(10, 0, (i, a) => (
        <g key={`s${i}`} transform={`rotate(${a})`}>
          <path d="M0 0 L0 -8" stroke={c.deep} strokeWidth="0.7" />
          <circle cy="-8.5" r="0.9" fill="#B5485A" />
        </g>
      ))}
      <circle r="2.6" fill={c.deep} />
    </g>
  );
  return (
    <g>
      <path d="M60 200 C 62 160 56 120 60 62" stroke="#6B4E3D" strokeWidth="3.2" fill="none" strokeLinecap="round" />
      <path d="M59 128 C 48 118 42 108 36 98" stroke="#6B4E3D" strokeWidth="2.2" fill="none" strokeLinecap="round" />
      <path d="M60 140 C 70 132 78 124 84 116" stroke="#6B4E3D" strokeWidth="2" fill="none" strokeLinecap="round" />
      <ellipse cx="44" cy="150" rx="3" ry="4.5" fill={c.deep} transform="rotate(-30 44 150)" />
      {blossom(36, 98, 0.78, 'b')}
      {blossom(84, 116, 0.7, 'c')}
      {blossom(60, 62, 1.15, 'a')}
    </g>
  );
}

function ForgetMeNot({ c }) {
  const spots = [
    [60, 44], [41, 56], [78, 56], [52, 72], [72, 76], [34, 78], [88, 82], [60, 92],
  ];
  return (
    <g>
      <Stem top={96} />
      {spots.map(([x, y], i) => (
        <path key={`st${i}`} d={`M60 112 Q ${(60 + x) / 2} ${y + 20} ${x} ${y}`} stroke={STEM} strokeWidth="1.2" fill="none" />
      ))}
      {spots.map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${i * 17})`}>
          {ring(5, 0, (j, a) => <path key={j} d={roundPetal(10, 7)} fill={j === 0 ? c.light : c.petal} transform={`rotate(${a})`} />)}
          <circle r="3.4" fill="#FBF7E8" />
          <circle r="2" fill="#E8C24F" />
        </g>
      ))}
    </g>
  );
}

function BabysBreath({ c }) {
  const rand = seeded(7);
  const tips = [];
  for (let i = 0; i < 9; i += 1) {
    const a = -150 + i * 15 + rand() * 8;
    const len = 46 + rand() * 30;
    const x = 60 + Math.cos((a * Math.PI) / 180) * len;
    const y = 120 + Math.sin((a * Math.PI) / 180) * len;
    tips.push([x, y]);
  }
  return (
    <g>
      <path d="M60 200 C 59 170 61 140 60 120" stroke={STEM} strokeWidth="2.2" fill="none" />
      {tips.map(([x, y], i) => (
        <path key={`l${i}`} d={`M60 120 Q ${(60 + x) / 2 + (rand() - 0.5) * 10} ${(120 + y) / 2} ${x} ${y}`} stroke={STEM} strokeWidth="1" fill="none" />
      ))}
      {tips.map(([x, y], i) =>
        Array.from({ length: 6 }, (_, j) => {
          const dx = (rand() - 0.5) * 16;
          const dy = (rand() - 0.5) * 14;
          return (
            <circle key={`${i}-${j}`} cx={x + dx} cy={y + dy} r={2.2 + rand() * 1.8} fill={c.petal} stroke={c.deep} strokeWidth="0.5" />
          );
        }),
      )}
    </g>
  );
}

function Lavender({ c }) {
  const spike = (angle, key, len = 1) => (
    <g key={key} transform={`rotate(${angle} 60 200)`}>
      <path d="M60 200 L60 40" stroke={STEM} strokeWidth="2" />
      {Array.from({ length: Math.round(14 * len) }, (_, i) => {
        const y = 40 + i * 6;
        const side = i % 2 ? 1 : -1;
        return (
          <ellipse
            key={i}
            cx={60 + side * 3}
            cy={y}
            rx="3.6"
            ry="5.4"
            fill={i % 3 === 0 ? c.deep : i % 3 === 1 ? c.petal : c.light}
            transform={`rotate(${side * 22} ${60 + side * 3} ${y})`}
          />
        );
      })}
    </g>
  );
  return (
    <g>
      <path d={leafPath(34, 4)} fill={LEAF} transform="translate(60 176) rotate(-120)" />
      {spike(-9, 'a', 0.9)}
      {spike(8, 'b', 0.85)}
      {spike(0, 'c', 1)}
    </g>
  );
}

/* ---------- greenery and extras ---------- */

function Eucalyptus({ c }) {
  const leaves = [
    [60, 40, 12], [49, 58, 11], [71, 66, 11], [47, 84, 12], [73, 94, 12], [49, 114, 13], [71, 126, 13], [50, 148, 12],
  ];
  return (
    <g>
      <path d="M60 200 C 58 160 64 100 60 34" stroke="#7A8F7F" strokeWidth="2.2" fill="none" strokeLinecap="round" />
      {leaves.map(([x, y, r], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r={r} fill={i % 2 ? c.petal : c.deep} />
          <circle cx={x - r * 0.25} cy={y - r * 0.25} r={r * 0.55} fill={c.light} opacity="0.35" />
        </g>
      ))}
    </g>
  );
}

function Fern({ c }) {
  const pinnae = [];
  for (let i = 0; i < 13; i += 1) {
    const y = 40 + i * 11;
    const len = 6 + i * 2.1;
    pinnae.push(
      <path key={`l${i}`} d={leafPath(len, 3 + i * 0.25)} fill={i % 2 ? c.petal : c.deep} transform={`translate(60 ${y}) rotate(${-150 + i})`} />,
      <path key={`r${i}`} d={leafPath(len, 3 + i * 0.25)} fill={i % 2 ? c.deep : c.petal} transform={`translate(60 ${y + 4}) rotate(${-30 - i})`} />,
    );
  }
  return (
    <g>
      <path d="M60 200 C 61 150 58 90 60 30" stroke={c.deep} strokeWidth="2" fill="none" strokeLinecap="round" />
      {pinnae}
      <path d={leafPath(10, 3)} fill={c.petal} transform="translate(60 31) rotate(-90)" />
    </g>
  );
}

function Olive({ c }) {
  const leaves = [
    [60, 36, -95], [58, 56, -150], [62, 66, -30], [58, 86, -155], [62, 98, -25], [58, 118, -150], [62, 130, -28], [59, 150, -152],
  ];
  return (
    <g>
      <path d="M60 200 C 63 160 56 100 60 34" stroke="#8A8270" strokeWidth="2" fill="none" strokeLinecap="round" />
      {leaves.map(([x, y, a], i) => (
        <path key={i} d={leafPath(30, 4.5)} fill={i % 2 ? c.petal : c.deep} transform={`translate(${x} ${y}) rotate(${a})`} />
      ))}
      <ellipse cx="66" cy="78" rx="4" ry="5.5" fill="#3F4A2C" />
      <ellipse cx="53" cy="106" rx="4" ry="5.5" fill="#4B5734" />
    </g>
  );
}

function Pearls({ c }) {
  const sprays = [
    { a: -14, n: 7 },
    { a: 0, n: 9 },
    { a: 13, n: 6 },
  ];
  return (
    <g>
      {sprays.map(({ a, n }, i) => (
        <g key={i} transform={`rotate(${a} 60 200)`}>
          <path d="M60 200 L60 40" stroke="#B9B2A2" strokeWidth="0.9" />
          {Array.from({ length: n }, (_, j) => (
            <g key={j}>
              <circle cx="60" cy={44 + j * 13} r={4.4 - j * 0.15} fill={c.petal} stroke={c.deep} strokeWidth="0.6" />
              <circle cx="58.7" cy={42.7 + j * 13} r="1.3" fill={c.light} />
            </g>
          ))}
        </g>
      ))}
    </g>
  );
}

function Butterfly({ c }) {
  const wing = 'M0 0 C -8 -26 -38 -30 -36 -10 C -34 4 -14 6 0 0Z';
  const low = 'M0 2 C -6 18 -26 26 -28 12 C -28 4 -12 2 0 2Z';
  return (
    <g transform={`translate(${CX} ${CY})`}>
      <path d={wing} fill={c.petal} stroke={c.deep} strokeWidth="1.2" />
      <path d={wing} fill={c.petal} stroke={c.deep} strokeWidth="1.2" transform="scale(-1 1)" />
      <path d={low} fill={c.light} stroke={c.deep} strokeWidth="1.2" />
      <path d={low} fill={c.light} stroke={c.deep} strokeWidth="1.2" transform="scale(-1 1)" />
      <circle cx="-22" cy="-14" r="4" fill={c.deep} opacity="0.55" />
      <circle cx="22" cy="-14" r="4" fill={c.deep} opacity="0.55" />
      <ellipse rx="2.6" ry="13" fill="#2E2A26" />
      <path d="M-1 -12 C -4 -20 -8 -24 -11 -26 M1 -12 C 4 -20 8 -24 11 -26" stroke="#2E2A26" strokeWidth="1" fill="none" />
    </g>
  );
}

/* ---------- public components ---------- */

// The flower as an SVG <g>, ready to be placed inside a bigger drawing (a bouquet).
export function FlowerGlyph({ type, variant }) {
  const c = typeof variant === 'object' && variant ? variant : getItemVariant(type, variant);
  if (!c) return null;

  switch (type) {
    case 'cherry':
      return <CherryBranch c={c} />;
    case 'forgetmenot':
      return <ForgetMeNot c={c} />;
    case 'babysbreath':
      return <BabysBreath c={c} />;
    case 'lavender':
      return <Lavender c={c} />;
    case 'eucalyptus':
      return <Eucalyptus c={c} />;
    case 'fern':
      return <Fern c={c} />;
    case 'olive':
      return <Olive c={c} />;
    case 'pearls':
      return <Pearls c={c} />;
    case 'butterfly':
      return <Butterfly c={c} />;
    default: {
      const head = heads[type];
      if (!head) return null;
      return (
        <g>
          <Stem top={type === 'tulip' ? 94 : CY + 20} curve={type === 'sunflower' ? 3 : 1} />
          {head(c)}
        </g>
      );
    }
  }
}

// A stand-alone flower illustration.
export default function FlowerArt({ type, variant, title, className, cropHead = false }) {
  // Butterflies have no stem, so "cropping to the head" means zooming in on the middle.
  const centred = getItemDef(type)?.anchor === 'center';
  const viewBox = centred ? '14 20 92 84' : cropHead ? '0 0 120 130' : '0 0 120 200';
  return (
    <svg viewBox={viewBox} className={className} role={title ? 'img' : 'presentation'} aria-label={title} aria-hidden={title ? undefined : true}>
      <FlowerGlyph type={type} variant={variant} />
    </svg>
  );
}
