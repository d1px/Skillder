import { type ConversationDto } from '@skillder/shared';
import { NavLink } from 'react-router';
import { Avatar, gradientFor } from '@/components/ui/avatar';
import { useSocketStore } from '@/stores/socket-store';
import { cn } from '@/lib/utils';

const initialsOf = (name: string): string =>
  name
    .split(' ')
    .map((part) => part[0] ?? '')
    .join('')
    .slice(0, 2)
    .toUpperCase();

const timeAgo = (iso: string): string => {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60_000);
  if (mins < 1) return 'now';
  if (mins < 60) return `${mins}m`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h`;
  return `${Math.floor(hrs / 24)}d`;
};

const ConversationRow = ({ conversation }: { conversation: ConversationDto }) => {
  const { partner, lastMessage, unreadCount } = conversation;
  const onlineFromSocket = useSocketStore((s) => s.online.has(partner.id));
  const online = onlineFromSocket || conversation.partnerOnline;

  return (
    <NavLink
      to={`/messages/${conversation.matchId}`}
      className={({ isActive }) =>
        cn(
          'flex items-center gap-3 rounded-xl px-3 py-2.5 no-underline transition-colors',
          isActive ? 'bg-primary-50' : 'hover:bg-surface-2',
        )
      }
    >
      <div className="relative shrink-0">
        <Avatar
          name={partner.name}
          initials={initialsOf(partner.name)}
          gradient={gradientFor(partner.name)}
          imageUrl={partner.avatarUrl}
          size={48}
        />
        {online && (
          <span
            className="absolute right-0 bottom-0 h-3.5 w-3.5 rounded-full border-2 border-surface bg-success"
            title="Online"
          />
        )}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate font-display text-sm font-bold text-ink">{partner.name}</span>
          {lastMessage && (
            <span className="shrink-0 text-[11px] text-muted">
              {timeAgo(lastMessage.createdAt)}
            </span>
          )}
        </div>
        <div className="flex items-center justify-between gap-2">
          <span
            className={cn(
              'truncate text-[13px]',
              unreadCount > 0 ? 'font-semibold text-ink' : 'text-muted',
            )}
          >
            {lastMessage ? lastMessage.body : 'Say hello 👋'}
          </span>
          {unreadCount > 0 && (
            <span className="inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-gradient-primary px-1.5 text-[11px] font-bold text-white">
              {unreadCount}
            </span>
          )}
        </div>
      </div>
    </NavLink>
  );
};

interface ConversationListProps {
  conversations: ConversationDto[];
  className?: string;
}

const ConversationList = ({ conversations, className }: ConversationListProps) => (
  <div className={cn('flex flex-col gap-1', className)}>
    {conversations.map((conversation) => (
      <ConversationRow key={conversation.matchId} conversation={conversation} />
    ))}
  </div>
);

export { ConversationList };
