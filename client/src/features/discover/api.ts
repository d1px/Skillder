import {
  type ApiEnvelope,
  type DiscoverResponse,
  type MatchDto,
  type SwipeDirection,
  type SwipeResult,
} from '@skillder/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';

const unwrap = <T>(envelope: ApiEnvelope<T>): T => {
  if (!envelope.success || envelope.data === null) {
    throw new Error(envelope.message);
  }
  return envelope.data;
};

export const DISCOVER_QUERY_KEY = ['discover'] as const;
export const MATCHES_QUERY_KEY = ['matches'] as const;

export const fetchDiscover = async (): Promise<DiscoverResponse> => {
  const res = await api.get<ApiEnvelope<DiscoverResponse>>('/discover', { params: { limit: 15 } });
  return unwrap(res.data);
};

export const useDiscover = () =>
  useQuery({
    queryKey: DISCOVER_QUERY_KEY,
    queryFn: fetchDiscover,
    // The deck is a session artifact, always start from the server truth.
    staleTime: 0,
    gcTime: 0,
  });

export const postSwipe = async (
  targetId: string,
  direction: SwipeDirection,
): Promise<SwipeResult> => {
  const res = await api.post<ApiEnvelope<SwipeResult>>('/swipes', { targetId, direction });
  return unwrap(res.data);
};

export const fetchMatches = async (): Promise<MatchDto[]> => {
  const res = await api.get<ApiEnvelope<MatchDto[]>>('/matches');
  return unwrap(res.data);
};

export const useMatches = () =>
  useQuery({
    queryKey: MATCHES_QUERY_KEY,
    queryFn: fetchMatches,
    staleTime: 30_000,
  });

export const unmatch = async (matchId: string): Promise<void> => {
  await api.delete(`/matches/${matchId}`);
};

/** Removes a match (and its conversation), then refreshes the matches list. */
export const useUnmatch = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: unmatch,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: MATCHES_QUERY_KEY });
    },
  });
};
