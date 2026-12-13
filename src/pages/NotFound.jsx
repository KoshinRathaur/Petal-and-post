import { Link } from 'react-router-dom';
import Page from '../components/layout/Page.jsx';
import FlowerArt from '../components/flowers/FlowerArt.jsx';
import '../components/ui/Unfinished.css';

export default function NotFound() {
  return (
    <Page className="container unfinished">
      <FlowerArt type="daisy" className="unfinished__art" />
      <h1>This page has wilted</h1>
      <p>The address may be mistyped, or the page has moved.</p>
      <p />
      <Link to="/" className="btn btn--primary">
        Go to the homepage
      </Link>
    </Page>
  );
}
