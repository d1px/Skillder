import {
  type ApiEnvelope,
  type ProposeSessionInput,
  type ReputationDto,
  type RespondSessionInput,
  type ReviewInput,
  type SessionDto,
} from '@skillder/shared';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';

const unwrap = <T>(envelope: ApiEnvelope<T>): T => {
  if (!envelope.success || envelope.data === null) {
    throw new Error(envelope.message);
  }
  return envelope.data;
};

export const sessionsKey = (matchId: string) => ['sessions', matchId] as const;
export const reputationKey = (userId: string) => ['reputation', userId] as const;

export const fetchSessions = async (matchId: string): Promise<SessionDto[]> => {
  const res = await api.get<ApiEnvelope<SessionDto[]>>(`/matches/${matchId}/sessions`);
  return unwrap(res.data);
};

export const useSessions = (matchId: string) =>
  useQuery({
    queryKey: sessionsKey(matchId),
    queryFn: () => fetchSessions(matchId),
    enabled: matchId !== '',
    staleTime: 10_000,
  });

export const proposeSession = async (
  matchId: string,
  input: ProposeSessionInput,
): Promise<SessionDto> => {
  const res = await api.post<ApiEnvelope<SessionDto>>(`/matches/${matchId}/sessions`, input);
  return unwrap(res.data);
};

export const respondSession = async (
  sessionId: string,
  action: RespondSessionInput['action'],
): Promise<SessionDto> => {
  const res = await api.post<ApiEnvelope<SessionDto>>(`/sessions/${sessionId}/respond`, { action });
  return unwrap(res.data);
};

export const reviewSession = async (sessionId: string, input: ReviewInput): Promise<void> => {
  await api.post(`/sessions/${sessionId}/review`, input);
};

export const fetchReputation = async (userId: string): Promise<ReputationDto> => {
  const res = await api.get<ApiEnvelope<ReputationDto>>(`/users/${userId}/reputation`);
  return unwrap(res.data);
};

export const useReputation = (userId: string) =>
  useQuery({
    queryKey: reputationKey(userId),
    queryFn: () => fetchReputation(userId),
    enabled: userId !== '',
    staleTime: 30_000,
  });

export const endorseSkill = async (userId: string, skill: string): Promise<void> => {
  await api.post(`/users/${userId}/endorse`, { skill });
};
