import { Navigate, Outlet, useLocation } from 'react-router';
import { useAuthStore } from '@/stores/auth-store';

/**
 * Route guard: the root loader has already awaited ensureSession(), so by the
 * time this renders the status is settled — guests bounce to /auth and are
 * sent back to where they came from after logging in.
 */
const RequireAuth = () => {
  const status = useAuthStore((s) => s.status);
  const location = useLocation();

  if (status !== 'authenticated') {
    return <Navigate to="/auth" replace state={{ from: location }} />;
  }
  return <Outlet />;
};

export { RequireAuth };
