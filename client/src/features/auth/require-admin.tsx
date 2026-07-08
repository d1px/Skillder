import { Navigate, Outlet } from 'react-router';
import { useAuthStore } from '@/stores/auth-store';

/**
 * Sits inside RequireAuth: only admins reach the moderation console. The role
 * rides on the AuthUser the session bootstrap returns, so this needs no extra
 * request — and the server re-checks the role on every /api/admin call anyway.
 */
const RequireAdmin = () => {
  const user = useAuthStore((s) => s.user);

  if (!user || user.role !== 'admin') {
    return <Navigate to="/app" replace />;
  }
  return <Outlet />;
};

export { RequireAdmin };
