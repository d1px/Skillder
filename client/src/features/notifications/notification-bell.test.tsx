import { type NotificationsResponse } from '@skillder/shared';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useMarkAllRead, useNotifications } from './api';
import { NotificationBell } from './notification-bell';

vi.mock('./api', () => ({
  useNotifications: vi.fn(),
  useMarkAllRead: vi.fn(),
}));

const mockedFeed = vi.mocked(useNotifications);
const mockedMarkRead = vi.mocked(useMarkAllRead);
const markAllRead = vi.fn();

const feed = (data: NotificationsResponse) =>
  mockedFeed.mockReturnValue({ data } as ReturnType<typeof useNotifications>);

const renderBell = () =>
  render(
    <MemoryRouter>
      <NotificationBell />
    </MemoryRouter>,
  );

beforeEach(() => {
  vi.clearAllMocks();
  mockedMarkRead.mockReturnValue({ mutate: markAllRead } as unknown as ReturnType<
    typeof useMarkAllRead
  >);
});

describe('NotificationBell', () => {
  it('shows the unread badge and lists the feed on open, marking it read', async () => {
    const user = userEvent.setup();
    feed({
      unread: 2,
      items: [
        {
          id: 'n1',
          type: 'match',
          title: "It's a match!",
          body: 'You and Diego both want to trade skills.',
          link: '/matches',
          read: false,
          createdAt: new Date().toISOString(),
        },
        {
          id: 'n2',
          type: 'review',
          title: 'You received a review',
          body: 'Maya rated you 5★',
          link: '/app/profile',
          read: true,
          createdAt: new Date(Date.now() - 3 * 86_400_000).toISOString(),
        },
      ],
    });
    renderBell();

    const button = screen.getByRole('button', { name: 'Notifications (2 unread)' });
    expect(button).toHaveTextContent('2');

    await user.click(button);
    expect(screen.getByText("It's a match!")).toBeInTheDocument();
    expect(screen.getByText('You received a review')).toBeInTheDocument();
    // Opening the panel counts as reading.
    expect(markAllRead).toHaveBeenCalledTimes(1);
  });

  it('does not mark read when everything already is', async () => {
    const user = userEvent.setup();
    feed({ unread: 0, items: [] });
    renderBell();

    await user.click(screen.getByRole('button', { name: 'Notifications' }));
    expect(screen.getByText(/nothing yet/i)).toBeInTheDocument();
    expect(markAllRead).not.toHaveBeenCalled();
  });
});
