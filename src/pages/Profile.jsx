import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Page from '../components/layout/Page.jsx';
import BouquetScene from '../components/flowers/BouquetScene.jsx';
import { useAuth } from '../auth/AuthProvider.jsx';
import { friendlyError } from '../lib/supabase';
import { deleteFromCloud, listMyBouquets, saveToCloud, shareUrl } from '../lib/cloudBouquets';
import { deleteSaved, listSaved, saveDraft, saveLetterDraft } from '../components/studio/storage';
import './Profile.css';

export default function Profile() {
  const { profile, profileLoading, user, updateProfile, signOut } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [nameState, setNameState] = useState({ status: 'idle', message: '' });
  const [bouquets, setBouquets] = useState(null); // null = still loading
  const [loadError, setLoadError] = useState('');
  const [deviceCount, setDeviceCount] = useState(() => listSaved().length);
  const [moving, setMoving] = useState(false);
  const [moveMessage, setMoveMessage] = useState('');

  useEffect(() => setName(profile?.display_name ?? ''), [profile]);

  const load = useCallback(async () => {
    setLoadError('');
    try {
      setBouquets(await listMyBouquets());
    } catch (err) {
      setLoadError(friendlyError(err));
      setBouquets([]);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const saveName = async (e) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (trimmed.length > 50) {
      setNameState({ status: 'error', message: 'Keep it under 50 characters.' });
      return;
    }
    setNameState({ status: 'saving', message: '' });
    try {
      await updateProfile({ display_name: trimmed || null });
      setNameState({ status: 'saved', message: 'Saved.' });
    } catch (err) {
      setNameState({ status: 'error', message: friendlyError(err) });
    }
  };

  const [copiedId, setCopiedId] = useState(null);

  const openIn = (b, path) => {
    saveDraft(b.arrangement);
    if (b.letter) saveLetterDraft(b.letter);
    navigate(path);
  };

  const copyLink = async (b) => {
    try {
      await navigator.clipboard.writeText(shareUrl(b.shareToken));
      setCopiedId(b.id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      window.prompt('Copy this link:', shareUrl(b.shareToken));
    }
  };

  const remove = async (b) => {
    try {
      await deleteFromCloud(b.id);
      setBouquets((list) => list.filter((x) => x.id !== b.id));
    } catch (err) {
      setLoadError(friendlyError(err));
    }
  };

  // Copy bouquets saved in this browser (before signing in) into the account.
  const moveDeviceBouquets = async () => {
    setMoving(true);
    setMoveMessage('');
    let moved = 0;
    for (const entry of listSaved()) {
      try {
        await saveToCloud(entry.arrangement, entry.letter);
        deleteSaved(entry.id);
        moved += 1;
      } catch (err) {
        setMoveMessage(`Moved ${moved}. One couldn't be moved: ${friendlyError(err)}`);
        break;
      }
    }
    setDeviceCount(listSaved().length);
    if (moved && !listSaved().length) setMoveMessage(`Moved ${moved} ${moved === 1 ? 'bouquet' : 'bouquets'} into your account.`);
    setMoving(false);
    load();
  };

  if (profileLoading && !profile) return <div className="page-loading" role="status">Opening your profile…</div>;

  if (!profile) {
    return (
      <Page className="container profile">
        <h1>Your profile couldn&rsquo;t be found</h1>
        <p className="profile__muted">
          You&rsquo;re signed in as {user?.email}, but there&rsquo;s no profile row for this account. This usually means the database
          setup (the SQL file) hadn&rsquo;t been run when the account was made. Run it, then make a new account.
        </p>
        <button className="btn btn--ghost" onClick={signOut}>Sign out</button>
      </Page>
    );
  }

  const joined = new Date(profile.created_at).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
  const initial = (profile.display_name || profile.username).charAt(0).toUpperCase();

  return (
    <Page className="container profile">
      <header className="profile__head">
        <div className="profile__avatar" aria-hidden="true">{initial}</div>
        <div>
          <h1>{profile.display_name || `@${profile.username}`}</h1>
          <p className="profile__muted">
            @{profile.username}, here since {joined}
          </p>
        </div>
        <button className="btn btn--ghost profile__signout" onClick={signOut}>
          Sign out
        </button>
      </header>

      <Link to="/garden/mine" className="profile__garden">
        <span>
          <strong>My Forever Garden</strong>
          <span className="profile__muted">Every bouquet you&rsquo;ve received and sent, with your notes.</span>
        </span>
        <span className="btn btn--primary">Visit</span>
      </Link>

      <section className="profile__panel" aria-labelledby="details-title">
        <h2 id="details-title">Your details</h2>
        <form className="profile__form" onSubmit={saveName}>
          <div className="field">
            <label htmlFor="profile-name">Your name</label>
            <input
              id="profile-name"
              type="text"
              value={name}
              maxLength={60}
              onChange={(e) => {
                setName(e.target.value);
                setNameState({ status: 'idle', message: '' });
              }}
              placeholder="How you sign your letters"
            />
            {nameState.message && (
              <p className={nameState.status === 'error' ? 'field__error' : 'field__hint'} role="status">
                {nameState.message}
              </p>
            )}
          </div>
          <button className="btn btn--primary" disabled={nameState.status === 'saving'}>
            {nameState.status === 'saving' ? 'Saving…' : 'Save name'}
          </button>
        </form>
        <p className="profile__muted profile__small">
          Your username and email: @{profile.username}, {user.email}. Usernames can&rsquo;t be changed, so people can always find you.
        </p>
      </section>

      {deviceCount > 0 && (
        <section className="profile__panel profile__panel--note" aria-labelledby="device-title">
          <h2 id="device-title">On this device</h2>
          <p>
            You saved {deviceCount} {deviceCount === 1 ? 'bouquet' : 'bouquets'} in this browser before signing in. Move them into your
            account to keep them on any device.
          </p>
          <button className="btn btn--primary" onClick={moveDeviceBouquets} disabled={moving}>
            {moving ? 'Moving…' : 'Move them into my account'}
          </button>
          {moveMessage && <p className="field__hint" role="status">{moveMessage}</p>}
        </section>
      )}
      {deviceCount === 0 && moveMessage && <p className="field__hint profile__moved" role="status">{moveMessage}</p>}

      <section aria-labelledby="made-title" className="profile__made">
        <div className="profile__made-head">
          <h2 id="made-title">Bouquets you&rsquo;ve made</h2>
          <Link to="/create" className="btn btn--quiet">Make another</Link>
        </div>

        {loadError && <p className="form-error" role="alert">{loadError}</p>}
        {bouquets === null && <p className="profile__muted" role="status">Fetching your bouquets…</p>}
        {bouquets?.length === 0 && !loadError && (
          <div className="profile__empty">
            <p>You haven&rsquo;t saved a bouquet to your account yet.</p>
            <Link to="/create" className="btn btn--primary">Arrange your first bouquet</Link>
          </div>
        )}
        {bouquets?.length > 0 && (
          <ul className="profile__grid">
            {bouquets.map((b) => (
              <li key={b.id} className="profile__card">
                <div className="profile__card-art">
                  <BouquetScene arrangement={b.arrangement} title={b.letter?.title || 'A bouquet'} />
                </div>
                <span className={`badge ${b.sent ? 'badge--sent' : ''}`}>
                  {b.sent ? (b.recipientUsername ? `Sent to @${b.recipientUsername}` : 'Shared by link') : 'Draft'}
                </span>
                {b.sent && new Date(b.arrivesOn) > new Date() && (
                  <span className="badge badge--capsule">
                    Arrives {new Date(b.arrivesOn).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}
                  </span>
                )}
                <h3>{b.letter?.title || 'Untitled bouquet'}</h3>
                <p className="profile__muted profile__small">
                  {new Date(b.sentAt ?? b.savedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                </p>
                <div className="profile__card-actions">
                  {b.sent ? (
                    <>
                      <button className="chip" onClick={() => copyLink(b)}>{copiedId === b.id ? 'Copied' : 'Copy link'}</button>
                      <Link className="chip" to={`/b/${b.shareToken}`}>View</Link>
                      <button className="chip" onClick={() => openIn(b, '/create')}>Make a copy</button>
                    </>
                  ) : (
                    <>
                      <button className="chip" onClick={() => openIn(b, '/create')}>Open in studio</button>
                      {b.letter?.title && b.letter?.message && (
                        <button className="chip" onClick={() => openIn(b, '/create/send')}>Send</button>
                      )}
                      <button className="chip chip--danger" onClick={() => remove(b)}>
                        Delete
                      </button>
                    </>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </Page>
  );
}
