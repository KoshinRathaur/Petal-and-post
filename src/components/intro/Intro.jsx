// The opening scene: a cherry tree sways, its blossoms start to fall, a gust
// fills the whole screen with petals, the name appears, and the petals blow
// away to reveal the homepage underneath.
//
// The tree is SVG (crisp at any size). The petals are drawn on a <canvas>,
// because a canvas can move thousands of small shapes smoothly where
// thousands of HTML elements would stutter.

import { useEffect, useRef, useState } from 'react';
import CherryTree from './CherryTree.jsx';
import './Intro.css';

// timeline, in milliseconds
const T = {
  firstPetals: 800,
  gust: 3000, // wind picks up, petals pour down
  full: 4400, // the screen is covered; the name appears
  reveal: 6000, // petals blow away, the homepage shows
  end: 7200,
};
const MAX_PETALS = 1500;
const SPRITE = 64; // each petal colour is drawn once at this size, then stamped

const COLORS = ['#f7b5c6', '#f9c8d4', '#f28aaa', '#fde1e8', '#e57f9d', '#fbd3de', '#ffffff'];
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const ease = (t) => t * t * (3 - 2 * t); // smoothstep
const between = (now, a, b) => clamp((now - a) / (b - a), 0, 1);

// Draw each colour's petal once onto a small canvas. Stamping these copies
// is far cheaper than tracing every curve again for every petal, every frame.
function makeSprites() {
  return COLORS.map((color) => {
    const c = document.createElement('canvas');
    c.width = SPRITE;
    c.height = SPRITE;
    const g = c.getContext('2d');
    const s = SPRITE * 0.45;
    g.translate(SPRITE / 2, SPRITE / 2);
    g.fillStyle = color;
    g.beginPath();
    g.moveTo(-s * 0.22, -s);
    g.lineTo(0, -s * 0.76); // the little notch at the tip of a sakura petal
    g.lineTo(s * 0.22, -s);
    g.bezierCurveTo(s * 0.95, -s * 0.55, s * 0.7, s * 0.75, 0, s);
    g.bezierCurveTo(-s * 0.7, s * 0.75, -s * 0.95, -s * 0.55, -s * 0.22, -s);
    g.fill();
    return c;
  });
}

function drawPetal(ctx, sprites, p, dpr) {
  // one transform: move, turn, and squash sideways as it flips over
  const k = (p.size / (SPRITE * 0.45)) * dpr;
  const cos = Math.cos(p.rot);
  const sin = Math.sin(p.rot);
  const fx = Math.cos(p.flip);
  ctx.globalAlpha = p.alpha;
  ctx.setTransform(cos * fx * k, sin * fx * k, -sin * k, cos * k, p.x * dpr, p.y * dpr);
  ctx.drawImage(sprites[p.color], -SPRITE / 2, -SPRITE / 2);
}

export default function Intro({ onReveal, onDone }) {
  const canvasRef = useRef(null);
  const startRef = useRef(0);
  const skipRef = useRef(null);
  const [phase, setPhase] = useState('tree'); // tree | full | reveal
  const finished = useRef({ reveal: false, done: false });

  // Skip: jump straight to the reveal.
  const skip = () => {
    const now = performance.now() - startRef.current;
    if (now < T.reveal) startRef.current = performance.now() - T.reveal;
  };

  useEffect(() => {
    skipRef.current?.focus({ preventScroll: true });
    const onKey = (e) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        skip();
      }
    };
    window.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden'; // no scrolling while the curtain is down
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let W = 0;
    let H = 0;
    const resize = () => {
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const sprites = makeSprites();
    const dark = document.documentElement.dataset.theme === 'dark';
    const wash = dark ? [122, 46, 74] : [247, 190, 205];
    const petals = [];
    let carry = 0;
    let last = performance.now();
    startRef.current = last;
    let raf = 0;

    const spawn = (now, fromAnywhere) => {
      const big = between(now, T.gust, T.full);
      let x;
      let y;
      if (fromAnywhere) {
        // during the gust petals also blow in from the top and the left
        if (Math.random() < 0.6) {
          x = Math.random() * W * 1.1 - W * 0.1;
          y = -30;
        } else {
          x = -30;
          y = Math.random() * H;
        }
      } else {
        // from inside the crown of the tree
        const a = Math.random() * Math.PI * 2;
        const r = Math.sqrt(Math.random());
        x = W / 2 + Math.cos(a) * r * Math.max(W * 0.36, 240);
        y = H * 0.36 + Math.sin(a) * r * H * 0.2;
      }
      petals.push({
        x,
        y,
        vy: 35 + Math.random() * 55,
        sway: 20 + Math.random() * 40,
        phase: Math.random() * Math.PI * 2,
        freq: 0.8 + Math.random() * 1.4,
        rot: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 3,
        flip: Math.random() * Math.PI,
        flipSpeed: 2 + Math.random() * 3,
        size: 6 + Math.random() * 6 + big * 14,
        color: Math.floor(Math.random() * COLORS.length),
        alpha: 0.75 + Math.random() * 0.25,
      });
    };

    const frame = (t) => {
      const dt = Math.min((t - last) / 1000, 0.05);
      last = t;
      const now = t - startRef.current;

      // how many petals per second, and how hard the wind blows
      const rate =
        now < T.firstPetals ? 0 : now < T.gust ? 40 + 120 * between(now, T.firstPetals, T.gust) : now < T.reveal ? 300 + 900 * ease(between(now, T.gust, T.full)) : 0;
      const wind = 30 + 260 * ease(between(now, T.gust, T.full)) + 1600 * ease(between(now, T.reveal, T.end));

      // a phone screen needs fewer petals than a laptop to look just as full
      const area = Math.min(1, Math.max(0.35, (W * H) / (1440 * 900)));
      carry += rate * area * dt;
      while (carry >= 1 && petals.length < MAX_PETALS * area) {
        spawn(now, now > T.gust && Math.random() < 0.55);
        carry -= 1;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalAlpha = 1;
      ctx.clearRect(0, 0, W, H);

      // a soft pink wash rises with the gust so the screen truly fills
      const fill = ease(between(now, T.gust + 400, T.full)) * (1 - ease(between(now, T.reveal, T.end - 200)));
      if (fill > 0) {
        ctx.fillStyle = `rgba(${wash[0]}, ${wash[1]}, ${wash[2]}, ${0.94 * fill})`;
        ctx.fillRect(0, 0, W, H);
      }

      const time = t / 1000;
      for (let i = petals.length - 1; i >= 0; i -= 1) {
        const p = petals[i];
        p.x += (wind + Math.sin(time * p.freq + p.phase) * p.sway) * dt;
        p.y += p.vy * dt * (1 + 0.6 * ease(between(now, T.gust, T.full)));
        p.rot += p.spin * dt;
        p.flip += p.flipSpeed * dt;
        if (p.y > H + 40 || p.x > W + 60) petals.splice(i, 1);
        else drawPetal(ctx, sprites, p, dpr);
      }

      if (now >= T.full && phase !== 'full' && !finished.current.reveal) setPhase('full');
      if (now >= T.reveal && !finished.current.reveal) {
        finished.current.reveal = true;
        setPhase('reveal');
        onReveal?.();
      }
      if (now >= T.end && !finished.current.done) {
        finished.current.done = true;
        onDone?.();
        return;
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className={`intro intro--${phase}`} aria-hidden={phase === 'reveal' ? true : undefined}>
      <div className="intro__sky" />
      <CherryTree className="intro__tree" />
      <canvas ref={canvasRef} className="intro__petals" />
      <div className="intro__title">
        <span className="intro__name">petal &amp; post</span>
        <span className="intro__line">A little something, just for you.</span>
      </div>
      <button ref={skipRef} type="button" className="intro__skip" onClick={skip}>
        Skip intro
      </button>
    </div>
  );
}
