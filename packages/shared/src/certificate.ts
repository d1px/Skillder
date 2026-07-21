import { z } from 'zod';

/**
 * Certificates come in two flavours: ones a member uploads to prove a skill
 * (CertificateDto), and ones Skillder auto-issues when two members complete a
 * skill exchange (CompletionCertificateDto).
 */

/** A credential a member uploaded to their profile. */
export interface CertificateDto {
  id: string;
  name: string;
  url: string;
  uploadedAt: string;
}

/** The file rides as multipart; only the display name is JSON-validated. */
export const uploadCertificateSchema = z.object({
  name: z.string().trim().min(2, 'Name the certificate').max(80, 'Name is too long'),
});
export type UploadCertificateInput = z.infer<typeof uploadCertificateSchema>;

/** Auto-issued proof that a member completed a skill exchange with a partner. */
export interface CompletionCertificateDto {
  /** Deterministic id: hash(sessionId + userId + secret). */
  id: string;
  sessionId: string;
  recipientName: string;
  mentorName: string;
  skill: string;
  completedAt: string;
}
