import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { LoadingState } from '@/components/feedback/LoadingState';
import { useSession } from './useAuth';

export function ProtectedRoute() {
  const location = useLocation();
  const session = useSession();

  if (session.isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <LoadingState label="Проверка сессии…" />
      </div>
    );
  }

  if (!session.data?.authenticated) {
    const from = `${location.pathname}${location.search}`;
    return <Navigate to="/login" replace state={{ from }} />;
  }

  return <Outlet />;
}

export function GuestOnlyRoute() {
  const location = useLocation();
  const session = useSession();

  if (session.isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <LoadingState label="Проверка сессии…" />
      </div>
    );
  }

  if (session.data?.authenticated) {
    const from = (location.state as { from?: string } | null)?.from;
    const target =
      from && from !== '/login' && !from.startsWith('/404') ? from : '/';
    return <Navigate to={target} replace />;
  }

  return <Outlet />;
}
