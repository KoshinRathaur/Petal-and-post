import { lazy, Suspense } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import Layout from './components/layout/Layout.jsx';
import Home from './pages/Home.jsx';

// These pages are only downloaded when someone opens them, which keeps the
// first visit to the homepage quick.
const Garden = lazy(() => import('./pages/Garden.jsx'));
const Profile = lazy(() => import('./pages/Profile.jsx'));
const AuthPage = lazy(() => import('./pages/AuthPage.jsx'));
const Create = lazy(() => import('./pages/Create.jsx'));
const Write = lazy(() => import('./pages/Write.jsx'));
const Send = lazy(() => import('./pages/Send.jsx'));
const Shared = lazy(() => import('./pages/Shared.jsx'));
const Inbox = lazy(() => import('./pages/Inbox.jsx'));
const OpenBouquet = lazy(() => import('./pages/OpenBouquet.jsx'));
const MyGarden = lazy(() => import('./pages/MyGarden.jsx'));
const Memory = lazy(() => import('./pages/Memory.jsx'));
import RequireAuth from './auth/RequireAuth.jsx';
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
          <Route
            path="/garden/mine"
            element={
              <RequireAuth>
                <MyGarden />
              </RequireAuth>
            }
          />
          <Route
            path="/garden/mine/:id"
            element={
              <RequireAuth>
                <Memory />
              </RequireAuth>
            }
          />
          <Route path="/create" element={<Create />} />
          <Route path="/create/letter" element={<Write />} />
          <Route path="/create/send" element={<Send />} />
          <Route path="/b/:token" element={<Shared />} />
          <Route
            path="/inbox"
            element={
              <RequireAuth>
                <Inbox />
              </RequireAuth>
            }
          />
          <Route
            path="/inbox/:id"
            element={
              <RequireAuth>
                <OpenBouquet />
              </RequireAuth>
            }
          />
          <Route
            path="/profile"
            element={
              <RequireAuth>
                <Profile />
              </RequireAuth>
            }
          />
          <Route path="/signin" element={<AuthPage mode="signin" />} />
          <Route path="/signup" element={<AuthPage mode="signup" />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
        </Suspense>
      </AnimatePresence>
    </Layout>
  );
}
