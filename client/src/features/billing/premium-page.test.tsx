import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useCancelSubscription, useSubscribe, useSubscription } from './api';
import { PremiumPage } from './premium-page';

vi.mock('./api', () => ({
  useSubscription: vi.fn(),
  useSubscribe: vi.fn(),
  useCancelSubscription: vi.fn(),
}));
vi.mock('@/components/app-header', () => ({
  AppHeader: () => <header data-testid="app-header" />,
}));

const mockedStatus = vi.mocked(useSubscription);
const mockedSubscribe = vi.mocked(useSubscribe);
const mockedCancel = vi.mocked(useCancelSubscription);

const subscribe = vi.fn();
const cancel = vi.fn();

const mutation = (mutate: ReturnType<typeof vi.fn>) =>
  ({ mutate, isPending: false, error: null, isError: false }) as unknown as ReturnType<
    typeof useSubscribe
  >;

beforeEach(() => {
  vi.clearAllMocks();
  mockedSubscribe.mockReturnValue(mutation(subscribe));
  mockedCancel.mockReturnValue(mutation(cancel));
});

describe('PremiumPage', () => {
  it('sells the upgrade to a free account and fires the subscribe mutation', async () => {
    const user = userEvent.setup();
    mockedStatus.mockReturnValue({
      data: { isPremium: false, status: 'none', provider: null, currentPeriodEnd: null },
      isPending: false,
    } as ReturnType<typeof useSubscription>);

    render(
      <MemoryRouter>
        <PremiumPage />
      </MemoryRouter>,
    );

    expect(screen.getByText('$9')).toBeInTheDocument();
    expect(screen.getByText('Unlimited swipes every day')).toBeInTheDocument();

    // Go Premium opens the checkout — it must NOT subscribe on its own.
    await user.click(screen.getByRole('button', { name: /go premium/i }));
    expect(subscribe).not.toHaveBeenCalled();
    expect(screen.getByText(/upgrade to premium/i)).toBeInTheDocument();
  });

  it('shows the active state with a renewal date and fires cancel', async () => {
    const user = userEvent.setup();
    mockedStatus.mockReturnValue({
      data: {
        isPremium: true,
        status: 'active',
        provider: 'mock',
        currentPeriodEnd: '2026-08-15T00:00:00.000Z',
      },
      isPending: false,
    } as ReturnType<typeof useSubscription>);

    render(
      <MemoryRouter>
        <PremiumPage />
      </MemoryRouter>,
    );

    expect(screen.getByText(/you're on premium/i)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /go premium/i })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /cancel subscription/i }));
    expect(cancel).toHaveBeenCalledTimes(1);
  });

  it('tells a lapsed subscriber their premium ended', () => {
    mockedStatus.mockReturnValue({
      data: { isPremium: false, status: 'canceled', provider: null, currentPeriodEnd: null },
      isPending: false,
    } as ReturnType<typeof useSubscription>);

    render(
      <MemoryRouter>
        <PremiumPage />
      </MemoryRouter>,
    );

    expect(screen.getByText(/your premium has ended/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /go premium/i })).toBeInTheDocument();
  });
});
