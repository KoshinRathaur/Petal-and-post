import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Page from '../components/layout/Page.jsx';
import Envelope from '../components/inbox/Envelope.jsx';
import { useAuth } from '../auth/AuthProvider.jsx';
import { friendlyError } from '../lib/supabase';
import { getInbox } from '../lib/inbox';
import './Inbox.css';

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'new', label: 'Unopened' },
  { id: 'kept', label: 'Kept' },
];

const shortDate = (iso) => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });

export default function Inbox() {
  const { profile, refreshUnread } = useAuth();
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let cancelled = false;
    getInbox()
      .then((list) => !cancelled && setItems(list))
      .catch((err) => {
        if (cancelled) return;
        setError(friendlyError(err));
        setItems([]);
      });
    refreshUnread();
    return () => {
      cancelled = true;
    };
  }, [refreshUnread]);

  const unopened = items?.filter((b) => !b.opened).length ?? 0;
  const shown = (items ?? []).filter((b) => (filter === 'new' ? !b.opened : filter === 'kept' ? b.kept : true));

  const copyUsername = async () => {
    try {
      await navigator.clipboard.writeText(`@${profile.username}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* nothing to do; the username is on screen */
    }
  };

  return (
    <Page className="container inbox">
      <header className="inbox__head">
        <div>
          <h1>Your little inbox</h1>
          {items && items.length > 0 && (
            <p className="inbox__count">
              {unopened === 0 ? 'Everything is opened.' : `${unopened} ${unopened === 1 ? 'envelope is' : 'envelopes are'} waiting to be opened.`}
            </p>
          )}
        </div>
        {items && items.length > 0 && (
          <div className="inbox__filters" role="group" aria-label="Show">
            {FILTERS.map((f) => (
              <button key={f.id} className={`chip ${filter === f.id ? 'is-on' : ''}`} aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}>
                {f.label}
              </button>
            ))}
          </div>
        )}
      </header>

      {error && (
        <p className="form-error" role="alert">
          {error} If you haven&rsquo;t yet, run <code>supabase/migrations/0003_inbox.sql</code> in Supabase.
        </p>
      )}

      {items === null && (
        <p className="inbox__loading" role="status">
          Checking the post…
        </p>
      )}

      {items && items.length === 0 && !error && (
        <section className="inbox__empty">
          <div className="inbox__empty-art" aria-hidden="true">
            <Envelope state="sealed" />
          </div>
          <h2>Nothing here yet</h2>
          <p>When someone sends you flowers, they&rsquo;ll arrive here as a sealed envelope for you to open.</p>
          {profile && (
            <p className="inbox__share">
              Your username is <strong>@{profile.username}</strong>.{' '}
              <button className="btn btn--quiet" onClick={copyUsername}>
                {copied ? 'Copied' : 'Copy it'}
              </button>{' '}
              to share with people who might send you some.
            </p>
          )}
          <Link to="/create" className="btn btn--primary">
            Send someone flowers
          </Link>
        </section>
      )}

      {items && items.length > 0 && shown.length === 0 && (
        <p className="inbox__none">{filter === 'new' ? 'No unopened envelopes. You’ve read them all.' : 'You haven’t kept any yet. Open an envelope and choose “Keep in my garden”.'}</p>
      )}

      {shown.length > 0 && (
        <ul className="inbox__grid">
          {shown.map((b) => (
            <li key={b.id}>
              <Link to={`/inbox/${b.id}`} className={`mail ${b.opened ? '' : 'is-new'}`}>
                <div className="mail__art">
                  <Envelope arrangement={b.arrangement} letter={b.letter} state={b.opened ? 'open' : 'sealed'} />
                </div>
                <div className="mail__text">
                  {!b.opened && <span className="mail__new">New</span>}
                  {b.kept && <span className="mail__kept">Kept</span>}
                  <h2 className="mail__title">{b.letter.title}</h2>
                  {b.letter.replyTo && <p className="reply-to reply-to--small">In reply to &ldquo;{b.letter.replyTo}&rdquo;</p>}
                  <p className="mail__from">
                    {b.from ? `From ${b.from}` : 'From someone who thinks of you'}, {shortDate(b.sentOn)}
                  </p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Page>
  );
}
