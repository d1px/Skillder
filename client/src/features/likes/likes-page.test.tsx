import { type DiscoverProfile } from '@skillder/shared';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useAuthStore } from '@/stores/auth-store';
import { useLikes } from './api';
import { LikesPage } from './likes-page';

vi.mock('./api', () => ({
  LIKES_QUERY_KEY: ['likes'],
  useLikes: vi.fn(),
}));
vi.mock('@/features/discover/api', () => ({
  MATCHES_QUERY_KEY: ['matches'],
  postSwipe: vi.fn(),
}));
vi.mock('@/components/app-header', () => ({
  AppHeader: () => <header data-testid="app-header" />,
}));

const mockedLikes = vi.mocked(useLikes);

const profile = (id: string, name: string): DiscoverProfile => ({
  id,
  name,
  city: 'London, UK',
  bio: '',
  avatarUrl: null,
  isPremium: false,
  rating: { average: 4.5, count: 3 },
  skillsOffered: [{ name: 'React', category: 'tech', proficiency: 'expert' }],
  skillsWanted: [{ name: 'Spanish', category: 'language' }],
  preferences: { format: 'Online', availability: ['evenings'] },
  compatibility: 72,
  verified: false,
  badges: [],
});

const setPlan = (isPremium: boolean) => {
  useAuthStore.setState({
    status: 'authenticated',
    accessToken: 't',
    user: {
      id: 'me',
      name: 'Demo User',
      email: 'user@skillder.app',
      role: 'user',
      isPremium,
      emailVerified: false,
      onboardingCompleted: true,
      avatarUrl: null,
      createdAt: new Date().toISOString(),
    },
  });
};

const renderPage = () => {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <LikesPage />
      </MemoryRouter>
    </QueryClientProvider>,
  );
};

beforeEach(() => {
  vi.clearAllMocks();
});

describe('LikesPage', () => {
  it('shows the locked teaser with the real count on the free plan', () => {
    setPlan(false);
    mockedLikes.mockReturnValue({
      data: { count: 3, profiles: [] },
      isPending: false,
      isError: false,
      refetch: vi.fn(),
    } as unknown as ReturnType<typeof useLikes>);
    renderPage();

    expect(screen.getByText('3 people like you')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /unlock with premium/i })).toBeInTheDocument();
    // No faces on the free plan, the server sent no profiles to show.
    expect(screen.queryByRole('button', { name: /like back/i })).not.toBeInTheDocument();
  });

  it('shows the full grid with like-back actions for premium', () => {
    setPlan(true);
    mockedLikes.mockReturnValue({
      data: { count: 2, profiles: [profile('a', 'Hana Kim'), profile('b', 'Tom Harris')] },
      isPending: false,
      isError: false,
      refetch: vi.fn(),
    } as unknown as ReturnType<typeof useLikes>);
    renderPage();

    expect(screen.getByText('Hana Kim')).toBeInTheDocument();
    expect(screen.getByText('Tom Harris')).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /like back/i })).toHaveLength(2);
    expect(screen.queryByRole('link', { name: /unlock with premium/i })).not.toBeInTheDocument();
  });

  it('shows the premium empty state when nobody is waiting', () => {
    setPlan(true);
    mockedLikes.mockReturnValue({
      data: { count: 0, profiles: [] },
      isPending: false,
      isError: false,
      refetch: vi.fn(),
    } as unknown as ReturnType<typeof useLikes>);
    renderPage();

    expect(screen.getByText('No likes yet')).toBeInTheDocument();
  });
});
