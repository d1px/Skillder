import { type ApiEnvelope, type CompletionCertificateDto } from '@skillder/shared';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';

const unwrap = <T>(envelope: ApiEnvelope<T>): T => {
  if (!envelope.success || envelope.data === null) {
    throw new Error(envelope.message);
  }
  return envelope.data;
};

export const CERTIFICATES_QUERY_KEY = ['certificates'] as const;

/** Every diploma the signed-in member has earned. */
export const useMyCertificates = () =>
  useQuery({
    queryKey: CERTIFICATES_QUERY_KEY,
    queryFn: async (): Promise<CompletionCertificateDto[]> => {
      const res =
        await api.get<ApiEnvelope<{ certificates: CompletionCertificateDto[] }>>('/certificates');
      return unwrap(res.data).certificates;
    },
    staleTime: 30_000,
  });

/** One diploma by its public serial. */
export const useCertificate = (serial: string | undefined) =>
  useQuery({
    queryKey: [...CERTIFICATES_QUERY_KEY, serial],
    enabled: Boolean(serial),
    queryFn: async (): Promise<CompletionCertificateDto> => {
      const res = await api.get<ApiEnvelope<CompletionCertificateDto>>(`/certificates/${serial}`);
      return unwrap(res.data);
    },
  });
