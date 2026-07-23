import { type ClientToServerEvents, type ServerToClientEvents } from '@skillder/shared';
import { io, type Socket } from 'socket.io-client';
import { refreshSession } from '@/lib/api';
import { API_ORIGIN } from '@/lib/api-origin';
import { useAuthStore } from '@/stores/auth-store';

export type AppClientSocket = Socket<ServerToClientEvents, ClientToServerEvents>;

let socket: AppClientSocket | null = null;

/**
 * One shared socket for the whole app. The access token lives in memory and
 * expires every 15 minutes, so the `auth` callback always reads the CURRENT
 * token, and an auth-flavoured connect error triggers a refresh + retry, the
 * same silent-refresh contract the axios layer uses, applied to the socket.
 */
export const getSocket = (): AppClientSocket | null => socket;

export const connectSocket = (): AppClientSocket => {
  if (socket) return socket;

  // On the web `API_ORIGIN` is empty, so this stays same origin exactly as
  // before: Vite proxies /socket.io in dev, the server handles it in prod.
  // Wrapper builds point it at the deployed API, which has no same origin.
  socket = io(API_ORIGIN || undefined, {
    path: '/socket.io',
    autoConnect: true,
    auth: (cb) => cb({ token: useAuthStore.getState().accessToken ?? '' }),
  });

  socket.on('connect_error', (err) => {
    // A rejected handshake usually means the access token expired. Refresh
    // once and let socket.io reconnect with the new token.
    if (/token/i.test(err.message)) {
      void refreshSession().then((token) => {
        if (token) socket?.connect();
      });
    }
  });

  return socket;
};

export const disconnectSocket = (): void => {
  socket?.disconnect();
  socket = null;
};
