// "Save as an image": makes a bouquet card and downloads it, or opens the
// phone's share sheet where that's possible.

import { useState } from 'react';
import { flowerSaying } from '../../lib/flowerMessage';

const fileName = (title) =>
  `${(title || 'bouquet').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'bouquet'}.png`;

export default function CardButton({ arrangement, title, fromLine, className = 'btn btn--ghost' }) {
  const [state, setState] = useState('idle'); // idle | working | done | error

  const make = async () => {
    setState('working');
    try {
      // loaded only when someone asks for a card, to keep the site quick
      const { makeCardBlob } = await import('../../lib/shareCard.jsx');
      const blob = await makeCardBlob({ arrangement, title, fromLine, saying: flowerSaying(arrangement.items).sentence });
      const file = new File([blob], fileName(title), { type: 'image/png' });

      if (navigator.canShare?.({ files: [file] }) && window.matchMedia('(pointer: coarse)').matches) {
        await navigator.share({ files: [file], title }).catch(() => {});
      } else {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = file.name;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 2000);
      }
      setState('done');
      setTimeout(() => setState('idle'), 2500);
    } catch (err) {
      console.error(err);
      setState('error');
    }
  };

  return (
    <button type="button" className={className} onClick={make} disabled={state === 'working'}>
      {state === 'working' ? 'Making your card…' : state === 'done' ? 'Card saved' : state === 'error' ? 'Couldn’t make the card. Try again' : 'Save as an image'}
    </button>
  );
}
