import BouquetScene from '../flowers/BouquetScene.jsx';
import Dialog from './Dialog.jsx';
import { flowerSaying } from '../../lib/flowerMessage';

export default function PreviewDialog({ open, onClose, arrangement, onSave }) {
  const { sentence, secrets } = flowerSaying(arrangement.items);
  return (
    <Dialog open={open} onClose={onClose} labelledBy="preview-title" className="dialog--preview">
      <h2 id="preview-title" className="visually-hidden">Preview of your bouquet</h2>
      <div className="preview__stage">
        <BouquetScene arrangement={arrangement} animate className="preview__svg" />
      </div>
      {sentence && <p className="preview__says">{sentence}</p>}
      {secrets.map((line) => (
        <p key={line} className="preview__says preview__secret">
          Hidden message: {line}
        </p>
      ))}
      <div className="dialog__actions">
        <button className="btn btn--quiet" onClick={onClose}>Keep arranging</button>
        <button className="btn btn--primary" onClick={onSave}>Save bouquet</button>
      </div>
    </Dialog>
  );
}
