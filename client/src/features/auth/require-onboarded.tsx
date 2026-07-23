import { Navigate, Outlet } from 'react-router';
import { useAuthStore } from '@/stores/auth-store';

/**
 * Sits inside RequireAuth: users who never finished the wizard are sent back
 * to it before they can reach the app shell. The flag lives on the AuthUser
 * the session bootstrap returns, so this needs no extra request.
 */
const RequireOnboarded = () => {
  const user = useAuthStore((s) => s.user);

  if (user && user.role === 'admin') {
    return <Navigate to="/admin" replace />;
  }
  if (user && !user.onboardingCompleted) {
    return <Navigate to="/onboarding" replace />;
  }
  return <Outlet />;
};

export { RequireOnboarded };
