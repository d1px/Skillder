import { type ApiEnvelope, type LikesResponse } from '@skillder/shared';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';

const unwrap = <T>(envelope: ApiEnvelope<T>): T => {
  if (!envelope.success || envelope.data === null) {
    throw new Error(envelope.message);
  }
  return envelope.data;
};

export const LIKES_QUERY_KEY = ['likes'] as const;

export const fetchLikes = async (): Promise<LikesResponse> => {
  const res = await api.get<ApiEnvelope<LikesResponse>>('/discover/likes');
  return unwrap(res.data);
};

/** Who liked you. Free plans get `count` only; premium also gets `profiles`. */
export const useLikes = () =>
  useQuery({
    queryKey: LIKES_QUERY_KEY,
    queryFn: fetchLikes,
    staleTime: 15_000,
  });
