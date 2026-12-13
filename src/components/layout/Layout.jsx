import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Navbar from './Navbar.jsx';
import Footer from './Footer.jsx';

export default function Layout({ children }) {
  const { pathname } = useLocation();

  // Start each new page at the top.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      {/* unreadCount becomes real in Phase 6, when the inbox reads from Supabase */}
      <Navbar unreadCount={0} />
      <main id="main">{children}</main>
      <Footer />
    </>
  );
}
