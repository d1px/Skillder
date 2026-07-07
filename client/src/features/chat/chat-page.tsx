import { MessageCircle } from 'lucide-react';
import { Link, useParams } from 'react-router';
import { AppHeader } from '@/components/app-header';
import { EmptyState } from '@/components/empty-state';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { useConversations } from './api';
import { ConversationList } from './conversation-list';
import { MessageThread } from './message-thread';

/**
 * Two-pane messenger: conversation list + active thread. On mobile only one
 * pane shows at a time, driven by whether a conversation is selected in the URL.
 */
const ChatPage = () => {
  const { matchId } = useParams();
  const { data: conversations, isPending, isError, refetch } = useConversations();

  const active = conversations?.find((c) => c.matchId === matchId);

  return (
    <div className="flex h-screen flex-col bg-canvas">
      <AppHeader />

      <main className="container-page flex min-h-0 flex-1 py-4">
        <Card className="flex min-h-0 w-full overflow-hidden">
          {/* List pane */}
          <div
            className={cn(
              'w-full shrink-0 flex-col border-r border-border md:flex md:w-[320px]',
              matchId ? 'hidden md:flex' : 'flex',
            )}
          >
            <div className="border-b border-border px-4 py-3">
              <h1 className="m-0 font-display text-lg font-bold text-ink">Messages</h1>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto p-2">
              {isPending ? (
                <div className="flex flex-col gap-2 p-1">
                  {Array.from({ length: 5 }, (_, i) => (
                    <Skeleton key={i} className="h-16 rounded-xl" />
                  ))}
                </div>
              ) : isError ? (
                <div className="p-4 text-center">
                  <p className="mt-0 mb-3 text-sm text-muted">Couldn't load conversations.</p>
                  <Button size="sm" onClick={() => void refetch()}>
                    Try again
                  </Button>
                </div>
              ) : conversations.length === 0 ? (
                <div className="p-4">
                  <EmptyState
                    icon={MessageCircle}
                    title="No conversations yet"
                    body="Match with someone in Discover, then start a chat here."
                    action={
                      <Button asChild size="sm">
                        <Link to="/app">Find matches</Link>
                      </Button>
                    }
                  />
                </div>
              ) : (
                <ConversationList conversations={conversations} />
              )}
            </div>
          </div>

          {/* Thread pane */}
          <div className={cn('min-h-0 flex-1', matchId ? 'flex' : 'hidden md:flex')}>
            {active ? (
              <div className="min-h-0 w-full">
                <MessageThread conversation={active} />
              </div>
            ) : (
              <div className="flex w-full flex-col items-center justify-center gap-3 p-8 text-center">
                <span className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-soft text-primary-600">
                  <MessageCircle size={28} aria-hidden />
                </span>
                <p className="m-0 font-semibold text-ink">Your messages</p>
                <p className="m-0 max-w-[300px] text-sm text-muted">
                  Select a conversation to start chatting with your matches.
                </p>
              </div>
            )}
          </div>
        </Card>
      </main>
    </div>
  );
};

export { ChatPage };
