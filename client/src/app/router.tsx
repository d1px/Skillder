import { createBrowserRouter } from 'react-router';
import { RealtimeLayer } from '@/app/realtime-layer';
import { BootSplash } from '@/components/boot-splash';
import { RequireAdmin } from '@/features/auth/require-admin';
import { RequireAuth } from '@/features/auth/require-auth';
import { RequireOnboarded } from '@/features/auth/require-onboarded';
import { HomePage } from '@/features/home/home-page';
import { ensureSession } from '@/lib/api';

/**
 * Every page below the landing screen is a lazy route: React Router keeps the
 * current UI on screen while the chunk loads, so navigation never flashes a
 * spinner, first paint just stops paying for pages it isn't showing. Guards
 * and the realtime layer stay eager; they're tiny and wrap everything.
 */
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
      {
        path: 'design',
        lazy: async () => ({
          Component: (await import('@/features/design-system/design-system-page')).DesignSystemPage,
        }),
      },
      {
        path: 'auth',
        lazy: async () => ({ Component: (await import('@/features/auth/auth-page')).AuthPage }),
      },
      {
        path: 'forgot-password',
        lazy: async () => ({
          Component: (await import('@/features/auth/forgot-password-page')).ForgotPasswordPage,
        }),
      },
      {
        path: 'reset-password',
        lazy: async () => ({
          Component: (await import('@/features/auth/reset-password-page')).ResetPasswordPage,
        }),
      },
      {
        path: 'verify-email',
        lazy: async () => ({
          Component: (await import('@/features/auth/verify-email-page')).VerifyEmailPage,
        }),
      },
      {
        path: 'privacy',
        lazy: async () => ({
          Component: (await import('@/features/legal/privacy-page')).PrivacyPage,
        }),
      },
      {
        path: 'terms',
        lazy: async () => ({
          Component: (await import('@/features/legal/terms-page')).TermsPage,
        }),
      },
      {
        // Public pricing. `/app/premium` is the signed in page that actually
        // takes payment; this one exists so the tiers can be read without an
        // account.
        path: 'subscription',
        lazy: async () => ({
          Component: (await import('@/features/billing/subscription-page')).SubscriptionPage,
        }),
      },
      {
        path: 'browse',
        lazy: async () => ({
          Component: (await import('@/features/listings/browse-page')).BrowsePage,
        }),
      },
      {
        path: 'listings/:id',
        lazy: async () => ({
          Component: (await import('@/features/listings/listing-detail-page')).ListingDetailPage,
        }),
      },
      {
        element: <RequireAuth />,
        children: [
          {
            path: 'onboarding',
            lazy: async () => ({
              Component: (await import('@/features/onboarding/onboarding-page')).OnboardingPage,
            }),
          },
          {
            element: <RequireOnboarded />,
            children: [
              {
                path: 'app',
                children: [
                  {
                    index: true,
                    lazy: async () => ({
                      Component: (await import('@/features/discover/discover-page')).DiscoverPage,
                    }),
                  },
                  {
                    path: 'profile',
                    lazy: async () => ({
                      Component: (await import('@/features/dashboard/dashboard-page'))
                        .DashboardPage,
                    }),
                  },
                  {
                    path: 'profile/edit',
                    lazy: async () => ({
                      Component: (await import('@/features/profile/edit-profile-page'))
                        .EditProfilePage,
                    }),
                  },
                  {
                    path: 'likes',
                    lazy: async () => ({
                      Component: (await import('@/features/likes/likes-page')).LikesPage,
                    }),
                  },
                  {
                    path: 'premium',
                    lazy: async () => ({
                      Component: (await import('@/features/billing/premium-page')).PremiumPage,
                    }),
                  },
                  {
                    path: 'certificates/:id',
                    lazy: async () => ({
                      Component: (await import('@/features/certificates/certificate-page'))
                        .CertificatePage,
                    }),
                  },
                ],
              },
              {
                path: 'matches',
                lazy: async () => ({
                  Component: (await import('@/features/discover/matches-page')).MatchesPage,
                }),
              },
              {
                path: 'messages',
                lazy: async () => ({
                  Component: (await import('@/features/chat/chat-page')).ChatPage,
                }),
              },
              {
                path: 'messages/:matchId',
                lazy: async () => ({
                  Component: (await import('@/features/chat/chat-page')).ChatPage,
                }),
              },
            ],
          },
          {
            element: <RequireAdmin />,
            children: [
              {
                path: 'admin',
                async lazy() {
                  const { AdminPage } = await import('@/features/admin/admin-page');
                  return { Component: AdminPage };
                },
              },
            ],
          },
        ],
      },
      // Catch all. Must stay LAST: React Router matches in order, so anything
      // below this would be unreachable.
      {
        path: '*',
        lazy: async () => ({
          Component: (await import('@/features/errors/not-found-page')).NotFoundPage,
        }),
      },
    ],
  },
]);
