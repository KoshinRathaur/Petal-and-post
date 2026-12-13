import BouquetScene from '../flowers/BouquetScene.jsx';
import Dialog from './Dialog.jsx';

export default function SavedDialog({ open, onClose, saved, inAccount, onOpen, onDelete }) {
  return (
    <Dialog open={open} onClose={onClose} labelledBy="saved-title" className="dialog--saved">
      <div className="dialog__head">
        <h2 id="saved-title">Saved bouquets</h2>
        <button className="dialog__close" onClick={onClose} aria-label="Close">×</button>
      </div>
      <p className="saved__note">
        {inAccount
          ? 'These are saved in your account, so they follow you to any device.'
          : 'These are kept in this browser only. Sign in to save bouquets to your account.'}
      </p>
      {saved.length === 0 ? (
        <p className="saved__empty">Nothing saved yet. Arrange a bouquet, then press Save.</p>
      ) : (
        <ul className="saved__list">
          {saved.map((entry) => (
            <li key={entry.id} className="saved__item">
              <BouquetScene arrangement={entry.arrangement} className="saved__art" title="" />
              {entry.letter?.title && <span className="saved__title">{entry.letter.title}</span>}
              <span className="saved__date">
                {new Date(entry.savedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
              </span>
              <div className="saved__actions">
                <button className="chip" onClick={() => onOpen(entry)}>Open</button>
                {!entry.sent && (
                  <button className="chip chip--danger" onClick={() => onDelete(entry.id)}>
                    Delete
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </Dialog>
  );
}
