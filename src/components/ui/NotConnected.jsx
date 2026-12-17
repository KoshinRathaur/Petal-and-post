import Page from '../layout/Page.jsx';
import FlowerArt from '../flowers/FlowerArt.jsx';
import './Unfinished.css';

// Shown when the app has no Supabase settings yet (no .env.local).
export default function NotConnected() {
  return (
    <Page className="container unfinished">
      <FlowerArt type="forgetmenot" className="unfinished__art" />
      <h1>Accounts aren&rsquo;t switched on yet</h1>
      <p>
        This copy of Petal &amp; Post isn&rsquo;t connected to a Supabase project. Add your project URL and publishable key to{' '}
        <code>.env.local</code> (see &ldquo;Phase 4 setup&rdquo; in docs/GUIDE.md), then restart <code>npm run dev</code>.
      </p>
      <p>Everything else still works, and bouquets save on this device in the meantime.</p>
    </Page>
  );
}
