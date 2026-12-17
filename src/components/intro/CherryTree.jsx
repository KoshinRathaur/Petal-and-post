// A cherry blossom tree, grown from a few rules instead of drawn by hand:
// every branch splits into two or three shorter, thinner branches, and the
// tips become clusters of blossom. A fixed seed makes it the same tree each time.
//
// To sway smoothly, the crown is split into six flat layers: the two big
// limbs, and the four boughs growing from them. Each layer is drawn once and
// then rotated as a whole picture, which the browser can do almost for free.
// The layers are nested, so a bough rides on its limb's movement too, and the
// motion adds up towards the tips like a real tree.

import { useMemo } from 'react';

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

const PINKS = ['#f7b5c6', '#f9c8d4', '#f28aaa', '#fde1e8', '#e57f9d', '#fbd3de'];
const BASE = { x: 500, y: 800 };

function grow(rand) {
  let id = 0;
  const make = (x, y, angle, len, width, depth) => {
    const a = (angle * Math.PI) / 180;
    const x2 = x + Math.cos(a) * len;
    const y2 = y + Math.sin(a) * len;
    const bend = (rand() - 0.5) * len * 0.35;
    const cx = (x + x2) / 2 + Math.cos(a + Math.PI / 2) * bend;
    const cy = (y + y2) / 2 + Math.sin(a + Math.PI / 2) * bend;
    const node = {
      id: id++, x, y, x2, y2, cx, cy, width, depth, children: [], cluster: null,
      // sway: the boughs move more than the limbs, each on its own rhythm
      sway: { amp: 0.9 + depth * 0.7, dur: 4.2 + rand() * 2.4, delay: -rand() * 5 },
    };

    if (depth >= 7 || len < 24) {
      const n = 7 + Math.floor(rand() * 6);
      node.cluster = Array.from({ length: n }, () => ({
        dx: (rand() - 0.5) * 52,
        dy: (rand() - 0.6) * 44,
        r: 8 + rand() * 11,
        fill: PINKS[Math.floor(rand() * PINKS.length)],
        o: 0.78 + rand() * 0.2,
      }));
      node.dist = Math.hypot(x2 - BASE.x, y2 - BASE.y);
      return node;
    }
    const count = depth < 2 ? 2 : rand() < 0.35 ? 3 : 2;
    for (let i = 0; i < count; i += 1) {
      const spread = 20 + rand() * 18 + depth * 2;
      const dir = count === 3 ? (i - 1) * spread : (i === 0 ? -1 : 1) * spread;
      // a gentle pull towards the horizontal makes a wide, umbrella-shaped crown
      const flatten = depth > 2 ? (angle < -90 ? -6 : 6) : 0;
      node.children.push(make(x2, y2, angle + dir + flatten + (rand() - 0.5) * 10, len * (0.7 + rand() * 0.12), width * 0.68, depth + 1));
    }
    return node;
  };
  return make(BASE.x, BASE.y, -90 + (rand() - 0.5) * 6, 200, 38, 0);
}

// depths whose branches get their own swaying layer
const isLayer = (node) => node.depth === 1 || node.depth === 2;
const VIEW = { w: 1000, h: 800 };

// Everything on one layer that doesn't sway by itself
function Wood({ node }) {
  return (
    <>
      <path
        d={`M${node.x.toFixed(1)} ${node.y.toFixed(1)} Q${node.cx.toFixed(1)} ${node.cy.toFixed(1)} ${node.x2.toFixed(1)} ${node.y2.toFixed(1)}`}
        stroke="var(--bark)"
        strokeWidth={node.width}
        strokeLinecap="round"
        fill="none"
      />
      {node.children.filter((c) => !isLayer(c)).map((c) => (
        <Wood key={c.id} node={c} />
      ))}
      {node.cluster && (
        <g className="tree__bloom" style={{ transformOrigin: `${node.x2}px ${node.y2}px`, animationDelay: `${200 + node.dist * 1.3}ms` }}>
          {node.cluster.map((b, i) => (
            <circle key={i} cx={node.x2 + b.dx} cy={node.y2 + b.dy} r={b.r} fill={b.fill} opacity={b.o} />
          ))}
        </g>
      )}
    </>
  );
}

function Sheet({ children }) {
  return (
    <svg viewBox={`0 0 ${VIEW.w} ${VIEW.h}`} className="tree__sheet" aria-hidden="true">
      {children}
    </svg>
  );
}

function Layer({ node }) {
  const style = {
    transformOrigin: `${(node.x / VIEW.w) * 100}% ${(node.y / VIEW.h) * 100}%`,
    '--amp': `${node.sway.amp}deg`,
    animationDuration: `${node.sway.dur}s`,
    animationDelay: `${node.sway.delay}s`,
  };
  return (
    <div className="tree__layer" style={style}>
      <Sheet>
        <Wood node={node} />
      </Sheet>
      {node.children.filter(isLayer).map((c) => (
        <Layer key={c.id} node={c} />
      ))}
    </div>
  );
}

export default function CherryTree({ className }) {
  const tree = useMemo(() => grow(seeded(20261218)), []);
  return (
    <div className={className} aria-hidden="true">
      <Sheet>
        <ellipse cx="500" cy="806" rx="420" ry="26" fill="var(--ground)" />
        <Wood node={tree} />
      </Sheet>
      {tree.children.filter(isLayer).map((c) => (
        <Layer key={c.id} node={c} />
      ))}
    </div>
  );
}
