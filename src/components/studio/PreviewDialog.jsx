import BouquetScene from '../flowers/BouquetScene.jsx';
import Dialog from './Dialog.jsx';
import { bouquetMeanings } from './Inspector.jsx';

function sentence(notes) {
  const parts = notes.map((n, i) => (i === 0 ? n : n.charAt(0).toLowerCase() + n.slice(1)));
  if (parts.length <= 1) return parts[0] ?? '';
  return `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}`;
}

export default function PreviewDialog({ open, onClose, arrangement, onSave }) {
  const notes = [...new Set(bouquetMeanings(arrangement.items).map((m) => m.note))];
  return (
    <Dialog open={open} onClose={onClose} labelledBy="preview-title" className="dialog--preview">
      <h2 id="preview-title" className="visually-hidden">Preview of your bouquet</h2>
      <div className="preview__stage">
        <BouquetScene arrangement={arrangement} animate className="preview__svg" />
      </div>
      {notes.length > 0 && <p className="preview__says">{sentence(notes)}.</p>}
      <div className="dialog__actions">
        <button className="btn btn--quiet" onClick={onClose}>Keep arranging</button>
        <button className="btn btn--primary" onClick={onSave}>Save bouquet</button>
      </div>
    </Dialog>
  );
}
