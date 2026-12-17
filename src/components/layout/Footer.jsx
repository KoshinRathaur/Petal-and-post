import { Link } from 'react-router-dom';
import './Footer.css';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <p className="footer__quote">
          Some things are difficult to say. Sometimes, you just need to send flowers.
        </p>
        <div className="footer__bottom">
          <span className="footer__mark">petal &amp; post</span>
          <nav className="footer__links" aria-label="Footer">
            <Link to="/garden">The Garden</Link>
            <Link to="/create">Create a bouquet</Link>
            <Link to="/inbox">Inbox</Link>
            <Link to="/?intro=1">Watch the intro again</Link>
          </nav>
          <span className="footer__note">Arranged by hand, {new Date().getFullYear()}</span>
        </div>
      </div>
    </footer>
  );
}
