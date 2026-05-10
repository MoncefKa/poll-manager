import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();

  if (loading) return <div className="page-shell"><div className="loader-card">Loading your workspace...</div></div>;
  if (!user) return <Navigate to="/auth" replace />;

  return <>{children}</>;
}
