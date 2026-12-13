// Draws a whole arrangement: wrapping paper (back), every item, wrapping paper
// (front) and the ribbon. Used by the homepage, the studio canvas and the
// preview, and later by the inbox and the garden.
//
// An arrangement is plain data, which is exactly what we'll store in Supabase:
// {
//   items:  [{ id, type, variant, x, y, rotation, scale }],
//   paper:  'airmail',
//   ribbon: { style: 'bow', color: 'spruce' }
// }

import { useId } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { FlowerGlyph } from './FlowerArt';
import { pivotOf } from '../../data/catalog';
import { getPaper, getRibbonColor } from '../../data/wrapping';
import { shade } from '../../utils/color';

export const SCENE_W = 600;
export const SCENE_H = 720;
export const GATHER = { x: 300, y: 558 }; // where the stems meet inside the wrapping

export function itemTransform(item) {
  const p = pivotOf(item.type);
  const s = item.scale;
  return `translate(${item.x - p.x * s} ${item.y - p.y * s}) scale(${s}) rotate(${item.rotation} ${p.x} ${p.y})`;
}

/* ---------- wrapping (drawn in a 400 x 480 box, scaled up 1.5x) ---------- */

const FRONT = 'M112 300 C 160 318 240 318 288 300 L226 452 L174 452 Z';

function PaperBack({ paper }) {
  const back = shade(paper.color, -0.14);
  return (
    <g transform="scale(1.5)">
      <path d="M86 236 L314 236 L232 446 L168 446 Z" fill={back} />
      <path d="M86 236 L122 212 L162 238 Z" fill={shade(paper.color, -0.06)} />
      <path d="M314 236 L280 208 L240 238 Z" fill={shade(paper.color, -0.06)} />
    </g>
  );
}

function PaperFront({ paper, uid }) {
  const clip = `${uid}-front`;
  return (
    <g transform="scale(1.5)">
      <path d="M200 452 L196 474 M204 452 L209 472 M199 452 L201 476" stroke="#4F7D52" strokeWidth="3" strokeLinecap="round" />
      <clipPath id={clip}>
        <path d={FRONT} />
      </clipPath>
      <path d={FRONT} fill={paper.color} />
      <g clipPath={`url(#${clip})`}>
        {paper.pattern === 'airmail' &&
          Array.from({ length: 16 }, (_, i) => (
            <path key={i} d={`M${100 + i * 14} 296 l12 0 l-10 22 l-12 0 Z`} fill={i % 2 ? '#D9475E' : '#3557B5'} />
          ))}
        {paper.pattern === 'kraft' &&
          Array.from({ length: 14 }, (_, i) => (
            <path key={i} d={`M100 ${312 + i * 10} C 160 ${316 + i * 10} 240 ${308 + i * 10} 300 ${314 + i * 10}`} stroke="#B98A57" strokeWidth="0.6" fill="none" opacity="0.6" />
          ))}
        {paper.pattern === 'stars' &&
          [
            [150, 330], [190, 350], [240, 335], [170, 385], [215, 400], [200, 430], [250, 365], [140, 355],
          ].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i % 3 ? 1.2 : 1.9} fill="#F2D98A" />)}
        <path d="M150 314 L186 452 M250 314 L214 452" stroke="rgba(255,255,255,0.35)" strokeWidth="1.2" />
        <path d="M200 318 L200 452" stroke="rgba(0,0,0,0.07)" strokeWidth="1.5" />
      </g>
      <path d="M112 300 C 160 318 240 318 288 300" stroke="rgba(0,0,0,0.12)" strokeWidth="1.5" fill="none" />
    </g>
  );
}

function Ribbon({ ribbon }) {
  const color = getRibbonColor(ribbon.color).color;
  const edge = shade(color.startsWith('#') ? color : '#888888', -0.25);
  return (
    <g transform="scale(1.5) translate(200 392)">
      {ribbon.style === 'bow' && (
        <>
          <path d="M0 0 C -22 -20 -46 -12 -40 6 C -34 22 -12 10 0 0Z" fill={color} stroke={edge} strokeWidth="0.6" />
          <path d="M0 0 C 22 -20 46 -12 40 6 C 34 22 12 10 0 0Z" fill={color} stroke={edge} strokeWidth="0.6" />
          <path d="M-2 2 C -10 20 -18 38 -26 52" stroke={color} strokeWidth="5" fill="none" strokeLinecap="round" />
          <path d="M2 2 C 8 22 16 38 22 56" stroke={color} strokeWidth="5" fill="none" strokeLinecap="round" />
          <ellipse rx="7" ry="6" fill={color} stroke={edge} strokeWidth="0.8" />
        </>
      )}
      {ribbon.style === 'tails' && (
        <>
          <path d="M-46 -8 C -20 -2 20 -2 46 -8 L44 4 C 20 10 -20 10 -44 4 Z" fill={color} stroke={edge} strokeWidth="0.6" />
          <path d="M-3 2 C -20 24 6 40 -14 62 C -24 74 -12 86 -20 96" stroke={color} strokeWidth="4.5" fill="none" strokeLinecap="round" />
          <path d="M3 2 C 18 22 -4 44 16 64 C 26 76 14 88 24 100" stroke={color} strokeWidth="4.5" fill="none" strokeLinecap="round" />
          <circle r="6.5" fill={color} stroke={edge} strokeWidth="0.8" />
        </>
      )}
      {ribbon.style === 'twine' && (
        <>
          {[-6, 0, 6].map((dy) => (
            <path key={dy} d={`M-46 ${dy - 6} C -20 ${dy} 20 ${dy} 46 ${dy - 6}`} stroke={color} strokeWidth="2" fill="none" />
          ))}
          <path d="M0 2 C -10 -12 -22 -8 -16 2 C -12 8 -4 6 0 2 C 4 6 12 8 16 2 C 22 -8 10 -12 0 2Z" fill="none" stroke={color} strokeWidth="2" />
          <path d="M-1 3 L-8 30 M1 3 L9 28" stroke={color} strokeWidth="2" strokeLinecap="round" />
        </>
      )}
    </g>
  );
}

/* ---------- the scene ---------- */

export default function BouquetScene({
  arrangement,
  animate = false,
  sway = false,
  title,
  className,
  renderItemExtras, // (item) => extra SVG inside the item, e.g. an invisible hit area
  wrapItem, // (item, index, element) => element, lets a parent animate each item its own way
  onItemPointerDown,
  children, // overlay drawn on top (selection handles)
  background, // drawn underneath everything
  ref, // React 19 passes `ref` like any other prop
  ...svgProps
}) {
  const uid = useId().replace(/:/g, '');
  const reduce = useReducedMotion();
  const paper = getPaper(arrangement.paper);
  const wrapped = paper.id !== 'none';
  const shouldAnimate = animate && !reduce;
  const shouldSway = sway && !reduce;

  return (
    <svg
      viewBox={`0 0 ${SCENE_W} ${SCENE_H}`}
      className={className}
      role="img"
      aria-label={title ?? `A bouquet of ${arrangement.items.length} stems`}
      ref={ref}
      {...svgProps}
    >
      {background}
      {wrapped && <PaperBack paper={paper} />}

      <motion.g
        style={{ transformOrigin: `${GATHER.x}px ${GATHER.y}px`, transformBox: 'view-box' }}
        animate={shouldSway ? { rotate: [-0.8, 0.8, -0.8] } : undefined}
        transition={shouldSway ? { duration: 9, repeat: Infinity, ease: 'easeInOut' } : undefined}
      >
        {arrangement.items.map((item, i) => {
          const drawn = (
            <g
              transform={itemTransform(item)}
              data-item-id={item.id}
              onPointerDown={onItemPointerDown ? (e) => onItemPointerDown(e, item) : undefined}
              style={onItemPointerDown ? { cursor: 'grab' } : undefined}
            >
              <FlowerGlyph type={item.type} variant={item.variant} />
              {renderItemExtras?.(item)}
            </g>
          );
          if (wrapItem) return <g key={item.id}>{wrapItem(item, i, drawn)}</g>;
          if (!shouldAnimate) return <g key={item.id}>{drawn}</g>;
          return (
            <motion.g
              key={item.id}
              initial={{ opacity: 0, y: 90 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 + i * 0.12, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            >
              {drawn}
            </motion.g>
          );
        })}
      </motion.g>

      {wrapped && (
        <>
          <PaperFront paper={paper} uid={uid} />
          <Ribbon ribbon={arrangement.ribbon} />
        </>
      )}

      {children}
    </svg>
  );
}
