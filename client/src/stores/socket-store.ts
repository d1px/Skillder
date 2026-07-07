import { type DiscoverProfile } from '@skillder/shared';
import { create } from 'zustand';

export type ConnectionStatus = 'idle' | 'connecting' | 'connected' | 'disconnected';

interface IncomingMatch {
  matchId: string;
  partner: DiscoverProfile;
  matchedAt: string;
}

interface SocketState {
  status: ConnectionStatus;
  /** Ids of matched partners currently online. */
  online: Set<string>;
  /** matchId → set of partner userIds currently typing. */
  typing: Record<string, string[]>;
  /** A match that arrived over the wire — drives the global celebration modal. */
  incomingMatch: IncomingMatch | null;

  setStatus: (status: ConnectionStatus) => void;
  setOnline: (userId: string, online: boolean) => void;
  setTyping: (matchId: string, userId: string, typing: boolean) => void;
  setIncomingMatch: (match: IncomingMatch | null) => void;
  reset: () => void;
}

export const useSocketStore = create<SocketState>((set) => ({
  status: 'idle',
  online: new Set(),
  typing: {},
  incomingMatch: null,

  setStatus: (status) => set({ status }),

  setOnline: (userId, online) =>
    set((state) => {
      const next = new Set(state.online);
      if (online) next.add(userId);
      else next.delete(userId);
      return { online: next };
    }),

  setTyping: (matchId, userId, typing) =>
    set((state) => {
      const current = state.typing[matchId] ?? [];
      const next = typing
        ? current.includes(userId)
          ? current
          : [...current, userId]
        : current.filter((id) => id !== userId);
      return { typing: { ...state.typing, [matchId]: next } };
    }),

  setIncomingMatch: (incomingMatch) => set({ incomingMatch }),

  reset: () => set({ status: 'disconnected', online: new Set(), typing: {}, incomingMatch: null }),
}));
