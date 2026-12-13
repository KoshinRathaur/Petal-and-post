import { Link } from 'react-router-dom';
import Page from '../layout/Page.jsx';
import FlowerArt from '../flowers/FlowerArt.jsx';
import './Unfinished.css';

// A temporary page for sections we haven't built yet.
// Each one is replaced by the real thing in a later phase.
export default function Unfinished({ title, text, phase, flower = 'tulip', variant }) {
  return (
    <Page className="container unfinished">
      <FlowerArt type={flower} variant={variant} className="unfinished__art" />
      <h1>{title}</h1>
      <p>{text}</p>
      <p className="unfinished__phase">Being built in phase {phase}</p>
      <Link to="/garden" className="btn btn--ghost">
        Browse the garden meanwhile
      </Link>
    </Page>
  );
}
