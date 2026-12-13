import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from './AuthProvider.jsx';
import NotConnected from '../components/ui/NotConnected.jsx';

// Wrap a page in this to keep it for signed-in people only.
export default function RequireAuth({ children }) {
  const { configured, loading, user } = useAuth();
  const location = useLocation();

  if (!configured) return <NotConnected />;
  if (loading) return <div className="page-loading" role="status">Checking who you are…</div>;
  if (!user) return <Navigate to={`/signin?next=${encodeURIComponent(location.pathname)}`} replace />;
  return children;
}
