import { type ApiEnvelope, type ConversationDto, type MessageDto } from '@skillder/shared';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';

const unwrap = <T>(envelope: ApiEnvelope<T>): T => {
  if (!envelope.success || envelope.data === null) {
    throw new Error(envelope.message);
  }
  return envelope.data;
};

export const CONVERSATIONS_KEY = ['conversations'] as const;
export const messagesKey = (matchId: string) => ['messages', matchId] as const;

export const fetchConversations = async (): Promise<ConversationDto[]> => {
  const res = await api.get<ApiEnvelope<ConversationDto[]>>('/conversations');
  return unwrap(res.data);
};

export const useConversations = () =>
  useQuery({ queryKey: CONVERSATIONS_KEY, queryFn: fetchConversations, staleTime: 15_000 });

export const fetchMessages = async (matchId: string): Promise<MessageDto[]> => {
  const res = await api.get<ApiEnvelope<MessageDto[]>>(`/matches/${matchId}/messages`, {
    params: { limit: 40 },
  });
  return unwrap(res.data);
};

export const useMessages = (matchId: string) =>
  useQuery({
    queryKey: messagesKey(matchId),
    queryFn: () => fetchMessages(matchId),
    enabled: matchId !== '',
    staleTime: 10_000,
  });

export const sendMessageRequest = async (matchId: string, body: string): Promise<MessageDto> => {
  const res = await api.post<ApiEnvelope<MessageDto>>(`/matches/${matchId}/messages`, { body });
  return unwrap(res.data);
};

export const markConversationRead = async (matchId: string): Promise<void> => {
  await api.post(`/matches/${matchId}/read`);
};
