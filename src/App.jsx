import { lazy, Suspense } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import Layout from './components/layout/Layout.jsx';
import Home from './pages/Home.jsx';
import Garden from './pages/Garden.jsx';

// The studio and the letter composer are only downloaded when someone opens them.
const Create = lazy(() => import('./pages/Create.jsx'));
const Write = lazy(() => import('./pages/Write.jsx'));
import Inbox from './pages/Inbox.jsx';
import Profile from './pages/Profile.jsx';
import NotFound from './pages/NotFound.jsx';

export default function App() {
  const location = useLocation();

  return (
    <Layout>
      {/* `key` makes the fade play whenever the page changes */}
      <AnimatePresence mode="wait">
        <Suspense fallback={<div className="page-loading" role="status">Gathering flowers…</div>} key={location.pathname}>
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={<Home />} />
          <Route path="/garden" element={<Garden />} />
          <Route path="/create" element={<Create />} />
          <Route path="/create/letter" element={<Write />} />
          <Route path="/inbox" element={<Inbox />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
        </Suspense>
      </AnimatePresence>
    </Layout>
  );
}
