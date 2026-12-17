// Draws a bouquet card as a PNG image, ready to download or share.
//
// How: the bouquet (an SVG) is turned into an image and drawn onto a <canvas>,
// then the title and "from" line are written on top with the site's fonts,
// and the canvas is saved as a PNG. Everything happens in the browser.

import { renderToStaticMarkup } from 'react-dom/server';
import BouquetScene from '../components/flowers/BouquetScene.jsx';

const W = 1080; // 4:5, the shape Instagram and WhatsApp statuses like
const H = 1350;

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

// Shrink the font until the text fits the width.
function fitFont(ctx, text, style, family, start, min, maxWidth) {
  let size = start;
  do {
    ctx.font = `${style} ${size}px ${family}`;
    if (ctx.measureText(text).width <= maxWidth) break;
    size -= 2;
  } while (size > min);
  return size;
}

export async function makeCardBlob({ arrangement, title, fromLine, saying }) {
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  // background: the same sky-to-blush wash as the site
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#cfdcff');
  bg.addColorStop(0.55, '#ece9fb');
  bg.addColorStop(1, '#ffe1ea');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);
  const glow = ctx.createRadialGradient(W * 0.82, 90, 10, W * 0.82, 90, 520);
  glow.addColorStop(0, 'rgba(255, 226, 163, 0.85)');
  glow.addColorStop(1, 'rgba(255, 226, 163, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  // the bouquet
  const svg = renderToStaticMarkup(<BouquetScene arrangement={arrangement} xmlns="http://www.w3.org/2000/svg" />);
  const img = await loadImage(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`);
  ctx.drawImage(img, 165, 40, 750, 900);

  // words
  await Promise.all([
    document.fonts.load('italic 400 72px "Bodoni Moda Variable"'),
    document.fonts.load('400 48px "La Belle Aurore"'),
    document.fonts.load('400 28px "Jost Variable"'),
  ]).catch(() => {});

  ctx.textAlign = 'center';
  ctx.fillStyle = '#1e3a33';
  fitFont(ctx, title, 'italic 400', '"Bodoni Moda Variable", Georgia, serif', 78, 40, W - 140);
  ctx.fillText(title, W / 2, 1040);

  if (fromLine) {
    ctx.fillStyle = '#c9345c';
    fitFont(ctx, fromLine, '400', '"La Belle Aurore", cursive', 46, 26, W - 160);
    ctx.fillText(fromLine, W / 2, 1115);
  }
  if (saying) {
    ctx.fillStyle = '#4a6159';
    fitFont(ctx, saying, '400', '"Jost Variable", sans-serif', 30, 20, W - 180);
    ctx.fillText(saying, W / 2, 1185);
  }

  ctx.fillStyle = 'rgba(30, 58, 51, 0.65)';
  ctx.font = 'italic 400 34px "Bodoni Moda Variable", Georgia, serif';
  ctx.fillText('petal & post', W / 2, 1290);

  return new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
}
