// The interactive canvas: drag items to move them, drag the round handle to
// turn and resize, drop items from the palette, click empty paper to deselect.
//
// Positions live in the scene's own coordinates (600 x 720), so we convert
// every pointer position from screen pixels into scene units with svgPoint().

import { useRef } from 'react';
import BouquetScene, { SCENE_H, SCENE_W } from '../flowers/BouquetScene.jsx';
import { getItemDef, headOffsetOf } from '../../data/catalog';

const HANDLE_GAP = 55; // how far beyond the flower head the handle sits
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
export const DRAG_TYPE = 'application/x-petal-item';

// Where the flower head and the handle are, given an item's position and turn.
export function geometry(item) {
  const h = headOffsetOf(item.type);
  const d = h + HANDLE_GAP;
  const a = (item.rotation * Math.PI) / 180;
  const s = item.scale;
  const sin = Math.sin(a);
  const cos = Math.cos(a);
  return {
    head: { x: item.x + h * s * sin, y: item.y - h * s * cos },
    handle: { x: item.x + d * s * sin, y: item.y - d * s * cos },
    radius: (getItemDef(item.type)?.anchor === 'center' ? 40 : 46) * s,
    reach: d,
  };
}

export default function StudioCanvas({ arrangement, selectedId, onSelect, transient, checkpoint, onDropItem, onEmptyTemplate }) {
  const svgRef = useRef(null);
  const drag = useRef(null);

  const svgPoint = (e) => {
    const svg = svgRef.current;
    const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
    return { x: pt.x, y: pt.y };
  };

  const updateItem = (id, patch) =>
    transient((a) => ({ ...a, items: a.items.map((it) => (it.id === id ? { ...it, ...patch } : it)) }));

  const begin = (e, item, mode) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.stopPropagation();
    e.preventDefault();
    onSelect(item.id);
    svgRef.current.setPointerCapture(e.pointerId);
    drag.current = {
      mode,
      id: item.id,
      start: svgPoint(e),
      orig: { x: item.x, y: item.y },
      reach: geometry(item).reach,
      snapshot: arrangement,
      moved: false,
    };
  };

  const onPointerMove = (e) => {
    const d = drag.current;
    if (!d) return;
    const p = svgPoint(e);
    if (d.mode === 'move') {
      const dx = p.x - d.start.x;
      const dy = p.y - d.start.y;
      if (!d.moved && Math.hypot(dx, dy) < 2) return;
      d.moved = true;
      updateItem(d.id, {
        x: Math.round(clamp(d.orig.x + dx, -40, SCENE_W + 40)),
        y: Math.round(clamp(d.orig.y + dy, 40, SCENE_H + 200)),
      });
    } else {
      // turn + resize: the handle's angle from the pivot is the rotation,
      // its distance from the pivot sets the size.
      const dx = p.x - d.orig.x;
      const dy = p.y - d.orig.y;
      d.moved = true;
      updateItem(d.id, {
        rotation: Math.round((Math.atan2(dx, -dy) * 180) / Math.PI),
        scale: +clamp(Math.hypot(dx, dy) / d.reach, 0.5, 2.8).toFixed(2),
      });
    }
  };

  const end = () => {
    const d = drag.current;
    if (d?.moved) checkpoint(d.snapshot);
    drag.current = null;
  };

  const selected = arrangement.items.find((it) => it.id === selectedId);
  const g = selected ? geometry(selected) : null;

  return (
    <>
    <div className="canvas">
      <BouquetScene
        arrangement={arrangement}
        ref={svgRef}
        className="canvas__svg"
        title="Your bouquet. Drag flowers to move them; drag the round handle to turn and resize."
        onItemPointerDown={(e, item) => begin(e, item, 'move')}
        renderItemExtras={(item) =>
          getItemDef(item.type)?.anchor === 'center' ? (
            <circle cx="60" cy="62" r="42" fill="transparent" />
          ) : (
            <>
              <circle cx="60" cy="62" r="46" fill="transparent" />
              <rect x="50" y="100" width="20" height="100" fill="transparent" />
            </>
          )
        }
        onPointerDown={(e) => {
          if (e.target === svgRef.current || e.target.dataset.background) onSelect(null);
        }}
        onPointerMove={onPointerMove}
        onPointerUp={end}
        onPointerCancel={end}
        onDragOver={(e) => {
          if (e.dataTransfer.types.includes(DRAG_TYPE)) e.preventDefault();
        }}
        onDrop={(e) => {
          e.preventDefault();
          try {
            const { type, variant } = JSON.parse(e.dataTransfer.getData(DRAG_TYPE));
            onDropItem(type, variant, svgPoint(e));
          } catch {
            /* not one of ours */
          }
        }}
        background={<rect data-background="true" width={SCENE_W} height={SCENE_H} fill="transparent" />}
      >
        {arrangement.items.length === 0 && (
          <g className="canvas__hint">
            <text x={SCENE_W / 2} y="250" textAnchor="middle">
              Tap a flower to add it,
            </text>
            <text x={SCENE_W / 2} y="290" textAnchor="middle">
              or drag it onto the paper.
            </text>
          </g>
        )}

        {g && (
          <g className="canvas__selection" pointerEvents="none">
            <circle cx={g.head.x} cy={g.head.y} r={g.radius} className="canvas__ring" />
            <line x1={g.head.x} y1={g.head.y} x2={g.handle.x} y2={g.handle.y} className="canvas__arm" />
          </g>
        )}
        {g && (
          <g
            className="canvas__handle"
            onPointerDown={(e) => begin(e, selected, 'transform')}
            role="presentation"
          >
            <circle cx={g.handle.x} cy={g.handle.y} r="26" fill="transparent" />
            <circle cx={g.handle.x} cy={g.handle.y} r="14" className="canvas__knob" />
            <path
              d={`M${g.handle.x - 6} ${g.handle.y + 2} a6 6 0 1 0 2 -6 m-1 -3 l1 3 l-3 1`}
              className="canvas__knob-icon"
            />
          </g>
        )}
      </BouquetScene>
    </div>

    {/* Sits under the paper rather than on it, so it never covers the bouquet. */}
    {arrangement.items.length === 0 && onEmptyTemplate && (
      <p className="canvas__template-cta">
        <button className="btn btn--ghost" onClick={onEmptyTemplate}>
          Or start from a ready-made bouquet
        </button>
      </p>
    )}
    </>
  );
}
