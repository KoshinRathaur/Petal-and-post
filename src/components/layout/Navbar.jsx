import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import WaxSeal from '../ui/WaxSeal.jsx';
import ThemeToggle from '../ui/ThemeToggle.jsx';
import { useAuth } from '../../auth/AuthProvider.jsx';
import './Navbar.css';

const LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/garden', label: 'The Garden' },
  { to: '/create', label: 'Create' },
  { to: '/inbox', label: 'Inbox' },
  { to: '/profile', label: 'My Profile' },
];

export default function Navbar({ unreadCount = 0 }) {
  const [open, setOpen] = useState(false);
  const { configured, user, profile } = useAuth();
  const { pathname } = useLocation();

  // Close the mobile menu after navigating.
  useEffect(() => setOpen(false), [pathname]);

  return (
    <header className="nav">
      <div className="container nav__inner">
        <Link to="/" className="nav__logo" aria-label="Petal & Post, home">
          <WaxSeal size={34} />
          <span>petal &amp; post</span>
        </Link>

        <div className="nav__end">
        <ThemeToggle />
        {configured &&
          (user ? (
            <Link to="/profile" className="nav__avatar" aria-label={`Your profile${profile ? `, @${profile.username}` : ''}`}>
              {(profile?.display_name || profile?.username || user.email || '?').charAt(0).toUpperCase()}
            </Link>
          ) : (
            <Link to="/signin" className="nav__signin">
              Sign in
            </Link>
          ))}
        <button
          className="nav__toggle"
          aria-expanded={open}
          aria-controls="nav-links"
          onClick={() => setOpen((v) => !v)}
        >
          <span className="visually-hidden">Menu</span>
          <span className="nav__toggle-bar" />
          <span className="nav__toggle-bar" />
        </button>
        </div>

        <nav id="nav-links" className={`nav__links ${open ? 'is-open' : ''}`} aria-label="Main">
          {LINKS.map((link) => (
            <NavLink key={link.to} to={link.to} end={link.end} className="nav__link">
              {link.label}
              {link.to === '/inbox' && unreadCount > 0 && (
                <span className="nav__badge" aria-label={`${unreadCount} unopened`}>
                  {unreadCount}
                </span>
              )}
            </NavLink>
          ))}
        </nav>
      </div>
    </header>
  );
}
