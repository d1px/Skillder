import {
  type DiscoverProfile,
  type MessageDto,
  type NotificationDto,
  type NotificationsResponse,
  type SessionDto,
} from '@skillder/shared';
import { useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { connectSocket, disconnectSocket } from '@/lib/socket';
import { MATCHES_QUERY_KEY } from '@/features/discover/api';
import { CONVERSATIONS_KEY, messagesKey } from '@/features/chat/api';
import { NOTIFICATIONS_KEY } from '@/features/notifications/api';
import { sessionsKey } from '@/features/sessions/api';
import { useAuthStore } from '@/stores/auth-store';
import { useSocketStore } from '@/stores/socket-store';
import { useThemeStore } from '@/stores/theme-store';

/**
 * Owns the socket lifecycle for the whole app: connects while authenticated,
 * disconnects on logout, and funnels every server event into the query cache
 * or the socket store. Mounted once, high in the tree.
 */
export const useRealtime = (): void => {
  const status = useAuthStore((s) => s.status);
  const queryClient = useQueryClient();

  useEffect(() => {
    if (status !== 'authenticated') {
      disconnectSocket();
      useSocketStore.getState().reset();
      return;
    }

    const socket = connectSocket();
    const store = useSocketStore.getState();

    const onConnect = (): void => store.setStatus('connected');
    const onDisconnect = (): void => store.setStatus('disconnected');

    const onMessage = (message: MessageDto): void => {
      // Append to an open thread (dedupe, the sender receives this too).
      queryClient.setQueryData<MessageDto[]>(messagesKey(message.matchId), (old) =>
        !old || old.some((m) => m.id === message.id) ? old : [...old, message],
      );
      // Refresh the inbox for last-message + unread badges.
      void queryClient.invalidateQueries({ queryKey: CONVERSATIONS_KEY });
    };

    const onRead = (payload: { matchId: string; readAt: string }): void => {
      queryClient.setQueryData<MessageDto[]>(messagesKey(payload.matchId), (old) =>
        old?.map((m) => (m.readAt ? m : { ...m, readAt: payload.readAt })),
      );
    };

    const onPresence = (payload: { userId: string; online: boolean }): void => {
      store.setOnline(payload.userId, payload.online);
    };

    const onTyping = (payload: { matchId: string; userId: string; typing: boolean }): void => {
      store.setTyping(payload.matchId, payload.userId, payload.typing);
    };

    const onMatch = (payload: {
      matchId: string;
      partner: DiscoverProfile;
      matchedAt: string;
    }): void => {
      store.setIncomingMatch(payload);
      void queryClient.invalidateQueries({ queryKey: MATCHES_QUERY_KEY });
      void queryClient.invalidateQueries({ queryKey: CONVERSATIONS_KEY });
    };

    const onMatchRemoved = (payload: { matchId: string }): void => {
      // The other person unmatched, drop the thread and refresh the lists.
      queryClient.removeQueries({ queryKey: messagesKey(payload.matchId) });
      void queryClient.invalidateQueries({ queryKey: MATCHES_QUERY_KEY });
      void queryClient.invalidateQueries({ queryKey: CONVERSATIONS_KEY });
    };

    const onSession = (session: SessionDto): void => {
      // Upsert the session into its match's cache so the panel updates live.
      queryClient.setQueryData<SessionDto[]>(sessionsKey(session.matchId), (old) => {
        if (!old) return [session];
        const exists = old.some((s) => s.id === session.id);
        return exists ? old.map((s) => (s.id === session.id ? session : s)) : [session, ...old];
      });
    };

    const onThemeSetting = (payload: { forcedTheme: 'light' | 'dark' | null }): void => {
      // The admin changed the app-wide theme, everyone switches on the spot.
      useThemeStore.getState().setForcedTheme(payload.forcedTheme);
    };

    const onNotification = (notification: NotificationDto): void => {
      // Prepend into the bell feed and bump the badge, no refetch needed.
      queryClient.setQueryData<NotificationsResponse>(NOTIFICATIONS_KEY, (old) =>
        old
          ? { unread: old.unread + 1, items: [notification, ...old.items].slice(0, 30) }
          : { unread: 1, items: [notification] },
      );
    };

    store.setStatus(socket.connected ? 'connected' : 'connecting');
    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('message:new', onMessage);
    socket.on('message:read', onRead);
    socket.on('presence:update', onPresence);
    socket.on('typing:update', onTyping);
    socket.on('match:new', onMatch);
    socket.on('match:removed', onMatchRemoved);
    socket.on('session:update', onSession);
    socket.on('notification:new', onNotification);
    socket.on('settings:theme', onThemeSetting);

    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('message:new', onMessage);
      socket.off('message:read', onRead);
      socket.off('presence:update', onPresence);
      socket.off('typing:update', onTyping);
      socket.off('match:new', onMatch);
      socket.off('match:removed', onMatchRemoved);
      socket.off('session:update', onSession);
      socket.off('notification:new', onNotification);
      socket.off('settings:theme', onThemeSetting);
    };
  }, [status, queryClient]);
};
