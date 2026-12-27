import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../state/AuthContext.js';

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12" aria-busy="true">
        <div className="h-8 w-48 animate-pulse rounded-lg bg-[#EFE6DC]" />
        <div className="mt-4 h-36 animate-pulse rounded-2xl bg-[#F4EDE5]" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  }

  return <>{children}</>;
}
