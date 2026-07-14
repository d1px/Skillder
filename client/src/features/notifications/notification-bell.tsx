import { type NotificationDto, type NotificationType } from '@skillder/shared';
import { Bell, CalendarClock, Heart, MessageCircle, Star, type LucideIcon } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { cn } from '@/lib/utils';
import { useMarkAllRead, useNotifications } from './api';

const TYPE_ICONS: Record<NotificationType, LucideIcon> = {
  match: Heart,
  message: MessageCircle,
  session: CalendarClock,
  review: Star,
};

/** "46m", "3h", "5d" — compact relative time for the feed rows. */
const timeAgo = (iso: string): string => {
  const minutes = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60_000));
  if (minutes < 1) return 'now';
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h`;
  return `${Math.round(hours / 24)}d`;
};

const NotificationRow = ({
  notification,
  onOpen,
}: {
  notification: NotificationDto;
  onOpen: (link: string) => void;
}) => {
  const Icon = TYPE_ICONS[notification.type];
  return (
    <li>
      <button
        type="button"
        onClick={() => onOpen(notification.link)}
        className={cn(
          'flex w-full cursor-pointer items-start gap-3 border-none px-4 py-3 text-left transition-colors',
          notification.read ? 'bg-transparent' : 'bg-primary-50/60',
          'hover:bg-surface-2',
        )}
      >
        <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-soft text-primary-600">
          <Icon size={15} aria-hidden />
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex items-baseline justify-between gap-2">
            <span
              className={cn(
                'truncate text-sm text-ink',
                notification.read ? 'font-medium' : 'font-bold',
              )}
            >
              {notification.title}
            </span>
            <span className="shrink-0 text-xs text-muted">{timeAgo(notification.createdAt)}</span>
          </span>
          {notification.body && (
            <span className="mt-0.5 line-clamp-2 block text-[13px] text-muted">
              {notification.body}
            </span>
          )}
        </span>
      </button>
    </li>
  );
};

/** The header bell: unread badge, dropdown feed, mark-read on open. */
const NotificationBell = () => {
  const { data } = useNotifications();
  const markAllRead = useMarkAllRead();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  const unread = data?.unread ?? 0;

  // Opening the panel counts as reading — the badge clears optimistically.
  const toggle = (): void => {
    setOpen((was) => {
      if (!was && unread > 0) markAllRead.mutate();
      return !was;
    });
  };

  useEffect(() => {
    if (!open) return;
    const onDocClick = (e: MouseEvent): void => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const openNotification = (link: string): void => {
    setOpen(false);
    void navigate(link);
  };

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        aria-label={unread > 0 ? `Notifications (${unread} unread)` : 'Notifications'}
        aria-expanded={open}
        onClick={toggle}
        className="relative inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border-none bg-transparent text-ink-2 transition-colors hover:bg-surface-2 hover:text-ink"
      >
        <Bell size={16} aria-hidden />
        {unread > 0 && (
          <span className="absolute top-0.5 right-0.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-gradient-primary px-1 text-[10px] font-bold text-white">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="fade-up absolute right-0 z-50 mt-2 w-[min(340px,90vw)] overflow-hidden rounded-xl border border-border bg-surface shadow-lg">
          <div className="border-b border-border px-4 py-2.5 text-xs font-bold tracking-[0.06em] text-muted uppercase">
            Notifications
          </div>
          {!data || data.items.length === 0 ? (
            <p className="m-0 px-4 py-8 text-center text-sm text-muted">
              Nothing yet — matches, messages and sessions land here.
            </p>
          ) : (
            <ul className="m-0 max-h-[380px] list-none divide-y divide-border overflow-y-auto p-0">
              {data.items.map((notification) => (
                <NotificationRow
                  key={notification.id}
                  notification={notification}
                  onOpen={openNotification}
                />
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
};

export { NotificationBell };
