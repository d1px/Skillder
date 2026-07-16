import { createBrowserRouter } from 'react-router';
import { RealtimeLayer } from '@/app/realtime-layer';
import { BootSplash } from '@/components/boot-splash';
import { AdminPage } from '@/features/admin/admin-page';
import { AuthPage } from '@/features/auth/auth-page';
import { ForgotPasswordPage } from '@/features/auth/forgot-password-page';
import { RequireAdmin } from '@/features/auth/require-admin';
import { ResetPasswordPage } from '@/features/auth/reset-password-page';
import { RequireAuth } from '@/features/auth/require-auth';
import { RequireOnboarded } from '@/features/auth/require-onboarded';
import { PremiumPage } from '@/features/billing/premium-page';
import { ChatPage } from '@/features/chat/chat-page';
import { DashboardPage } from '@/features/dashboard/dashboard-page';
import { DesignSystemPage } from '@/features/design-system/design-system-page';
import { DiscoverPage } from '@/features/discover/discover-page';
import { MatchesPage } from '@/features/discover/matches-page';
import { LikesPage } from '@/features/likes/likes-page';
import { HomePage } from '@/features/home/home-page';
import { BrowsePage } from '@/features/listings/browse-page';
import { ListingDetailPage } from '@/features/listings/listing-detail-page';
import { OnboardingPage } from '@/features/onboarding/onboarding-page';
import { EditProfilePage } from '@/features/profile/edit-profile-page';
import { ensureSession } from '@/lib/api';

export const router = createBrowserRouter([
  {
    path: '/',
    // Root layout: owns the socket lifecycle + global match notification.
    element: <RealtimeLayer />,
    // Runs before the first render: restores the session from the refresh
    // cookie (or settles on "guest"), so guards never flicker or misfire.
    loader: () => ensureSession().then(() => null),
    hydrateFallbackElement: <BootSplash />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'design', element: <DesignSystemPage /> },
      { path: 'auth', element: <AuthPage /> },
      { path: 'forgot-password', element: <ForgotPasswordPage /> },
      { path: 'reset-password', element: <ResetPasswordPage /> },
      { path: 'browse', element: <BrowsePage /> },
      { path: 'listings/:id', element: <ListingDetailPage /> },
      {
        element: <RequireAuth />,
        children: [
          { path: 'onboarding', element: <OnboardingPage /> },
          {
            element: <RequireOnboarded />,
            children: [
              {
                path: 'app',
                children: [
                  { index: true, element: <DiscoverPage /> },
                  { path: 'profile', element: <DashboardPage /> },
                  { path: 'profile/edit', element: <EditProfilePage /> },
                  { path: 'likes', element: <LikesPage /> },
                  { path: 'premium', element: <PremiumPage /> },
                ],
              },
              { path: 'matches', element: <MatchesPage /> },
              { path: 'messages', element: <ChatPage /> },
              { path: 'messages/:matchId', element: <ChatPage /> },
            ],
          },
          {
            element: <RequireAdmin />,
            children: [{ path: 'admin', element: <AdminPage /> }],
          },
        ],
      },
    ],
  },
]);
