import { type ConversationDto, type MessageDto } from '@skillder/shared';
import { useMutation } from '@tanstack/react-query';
import { ArrowLeft, Check, CheckCheck, Send } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router';
import { Avatar, gradientFor } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { getSocket } from '@/lib/socket';
import { SessionPanel } from '@/features/sessions/session-panel';
import { useAuthStore } from '@/stores/auth-store';
import { useSocketStore } from '@/stores/socket-store';
import { cn } from '@/lib/utils';
import { markConversationRead, sendMessageRequest, useMessages } from './api';

const initialsOf = (name: string): string =>
  name
    .split(' ')
    .map((part) => part[0] ?? '')
    .join('')
    .slice(0, 2)
    .toUpperCase();

const dayLabel = (iso: string): string => {
  const d = new Date(iso);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  if (d.toDateString() === today.toDateString()) return 'Today';
  if (d.toDateString() === yesterday.toDateString()) return 'Yesterday';
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
};

const clockTime = (iso: string): string =>
  new Date(iso).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });

const MessageBubble = ({ message, mine }: { message: MessageDto; mine: boolean }) => (
  <div className={cn('flex', mine ? 'justify-end' : 'justify-start')}>
    <div
      className={cn(
        'max-w-[75%] rounded-2xl px-3.5 py-2 text-[15px] leading-snug',
        mine
          ? 'rounded-br-md bg-gradient-primary text-white'
          : 'rounded-bl-md bg-surface-2 text-ink',
      )}
    >
      <p className="m-0 break-words whitespace-pre-wrap">{message.body}</p>
      <div
        className={cn(
          'mt-0.5 flex items-center justify-end gap-1 text-[10px]',
          mine ? 'text-white/70' : 'text-muted',
        )}
      >
        {clockTime(message.createdAt)}
        {mine &&
          (message.readAt ? (
            <CheckCheck size={12} aria-label="Read" />
          ) : (
            <Check size={12} aria-label="Sent" />
          ))}
      </div>
    </div>
  </div>
);

interface MessageThreadProps {
  conversation: ConversationDto;
}

const MessageThread = ({ conversation }: MessageThreadProps) => {
  const { matchId, partner } = conversation;
  const meId = useAuthStore((s) => s.user?.id ?? '');
  const { data: messages, isPending } = useMessages(matchId);

  const onlineFromSocket = useSocketStore((s) => s.online.has(partner.id));
  const online = onlineFromSocket || conversation.partnerOnline;
  const partnerTyping = useSocketStore((s) => (s.typing[matchId] ?? []).includes(partner.id));

  const [draft, setDraft] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);
  const typingTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Join the conversation room (for typing) and mark it read on open.
  useEffect(() => {
    const socket = getSocket();
    socket?.emit('conversation:join', matchId);
    void markConversationRead(matchId);
    return () => {
      socket?.emit('typing:stop', matchId);
      socket?.emit('conversation:leave', matchId);
    };
  }, [matchId]);

  // Keep pinned to the newest message + re-mark read as they arrive.
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    if (messages && messages.length > 0) void markConversationRead(matchId);
  }, [messages, matchId]);

  const sendMutation = useMutation({
    mutationFn: (body: string) => sendMessageRequest(matchId, body),
  });

  const emitTyping = (typing: boolean): void => {
    getSocket()?.emit(typing ? 'typing:start' : 'typing:stop', matchId);
  };

  const onDraftChange = (value: string): void => {
    setDraft(value);
    emitTyping(true);
    if (typingTimer.current) clearTimeout(typingTimer.current);
    typingTimer.current = setTimeout(() => emitTyping(false), 1500);
  };

  const submit = (): void => {
    const body = draft.trim();
    if (!body) return;
    setDraft('');
    emitTyping(false);
    sendMutation.mutate(body); // the socket 'message:new' echo appends it
  };

  const grouped = useMemo(() => {
    const out: { label: string; items: MessageDto[] }[] = [];
    for (const message of messages ?? []) {
      const label = dayLabel(message.createdAt);
      const last = out[out.length - 1];
      if (last && last.label === label) last.items.push(message);
      else out.push({ label, items: [message] });
    }
    return out;
  }, [messages]);

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <header className="flex items-center gap-3 border-b border-border px-4 py-3">
        <Button asChild variant="ghost" size="icon-sm" className="md:hidden">
          <Link to="/messages" aria-label="Back to conversations">
            <ArrowLeft size={18} aria-hidden />
          </Link>
        </Button>
        <div className="relative">
          <Avatar
            name={partner.name}
            initials={initialsOf(partner.name)}
            gradient={gradientFor(partner.name)}
            imageUrl={partner.avatarUrl}
            size={40}
          />
          {online && (
            <span className="absolute right-0 bottom-0 h-3 w-3 rounded-full border-2 border-surface bg-success" />
          )}
        </div>
        <div>
          <div className="font-display text-[15px] font-bold text-ink">{partner.name}</div>
          <div className="text-xs text-muted">
            {partnerTyping ? 'typing…' : online ? 'Online' : 'Offline'}
          </div>
        </div>
      </header>

      {/* Sessions strip */}
      <SessionPanel matchId={matchId} partnerName={partner.name} />

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4">
        {isPending ? (
          <div className="flex h-full items-center justify-center text-sm text-muted">
            Loading messages…
          </div>
        ) : (messages?.length ?? 0) === 0 ? (
          <div className="flex h-full flex-col items-center justify-center gap-2 text-center">
            <Avatar
              name={partner.name}
              initials={initialsOf(partner.name)}
              gradient={gradientFor(partner.name)}
              imageUrl={partner.avatarUrl}
              size={64}
              ring
            />
            <p className="m-0 mt-2 font-semibold text-ink">You matched with {partner.name}</p>
            <p className="m-0 max-w-[280px] text-sm text-muted">
              Break the ice — mention the skill you'd love to trade.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-2.5">
            {grouped.map((group) => (
              <div key={group.label} className="flex flex-col gap-2.5">
                <div className="my-1 flex justify-center">
                  <span className="rounded-pill bg-surface-2 px-2.5 py-0.5 text-[11px] font-semibold text-muted">
                    {group.label}
                  </span>
                </div>
                {group.items.map((message) => (
                  <MessageBubble
                    key={message.id}
                    message={message}
                    mine={message.senderId === meId}
                  />
                ))}
              </div>
            ))}
            {partnerTyping && (
              <div className="flex justify-start">
                <div className="rounded-2xl rounded-bl-md bg-surface-2 px-4 py-2.5">
                  <span className="flex gap-1">
                    {[0, 150, 300].map((delay) => (
                      <span
                        key={delay}
                        className="h-1.5 w-1.5 animate-bounce rounded-full bg-muted"
                        style={{ animationDelay: `${delay}ms` }}
                      />
                    ))}
                  </span>
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>
        )}
      </div>

      {/* Composer */}
      <form
        className="flex items-center gap-2 border-t border-border p-3"
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <input
          value={draft}
          onChange={(e) => onDraftChange(e.target.value)}
          placeholder={`Message ${partner.name.split(' ')[0]}…`}
          aria-label="Message"
          className="h-11 flex-1 rounded-pill border border-border-strong bg-surface px-4 text-sm text-ink outline-none focus:border-primary-500 focus:ring-4 focus:ring-focus-ring"
        />
        <Button type="submit" size="icon" aria-label="Send" disabled={!draft.trim()}>
          <Send size={18} aria-hidden />
        </Button>
      </form>
    </div>
  );
};

export { MessageThread };
