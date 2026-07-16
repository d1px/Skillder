import {
  REPORT_REASONS,
  type CreateReportInput,
  type ReportReason,
  type ReportTargetType,
} from '@skillder/shared';
import { useMutation } from '@tanstack/react-query';
import { CircleAlert, Flag } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { api, getApiError } from '@/lib/api';

const REASON_LABELS: Record<ReportReason, string> = {
  spam: 'Spam or advertising',
  inappropriate: 'Inappropriate content',
  scam: 'Scam or fraud',
  harassment: 'Harassment',
  other: 'Something else',
};

interface ReportModalProps {
  targetType: ReportTargetType;
  targetId: string;
  /** Shown in the subtitle so the reporter knows exactly what they're flagging. */
  targetLabel: string;
  open: boolean;
  onClose: () => void;
}

/** Flag a user or listing for moderation. Reports queue for admin review. */
const ReportModal = ({ targetType, targetId, targetLabel, open, onClose }: ReportModalProps) => {
  const [reason, setReason] = useState<ReportReason>('spam');
  const [details, setDetails] = useState('');

  const mutation = useMutation({
    mutationFn: async (): Promise<void> => {
      const body: CreateReportInput = {
        targetType,
        targetId,
        reason,
        details: details.trim() || undefined,
      };
      await api.post('/reports', body);
    },
  });

  const close = (): void => {
    mutation.reset();
    setDetails('');
    setReason('spam');
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={close}
      title={targetType === 'listing' ? 'Report this listing' : 'Report this member'}
      subtitle={targetLabel}
    >
      {mutation.isSuccess ? (
        <div className="flex flex-col items-center gap-4 py-4 text-center">
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-success-bg text-success-fg">
            <Flag size={20} aria-hidden />
          </span>
          <p className="m-0 max-w-[320px] text-sm text-muted">
            Thanks — your report is with our moderators. They review every flag and take action
            where needed.
          </p>
          <Button size="sm" onClick={close}>
            Done
          </Button>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="text-[13px] font-semibold text-ink">Reason</span>
            <Select value={reason} onChange={(e) => setReason(e.target.value as ReportReason)}>
              {REPORT_REASONS.map((r) => (
                <option key={r} value={r}>
                  {REASON_LABELS[r]}
                </option>
              ))}
            </Select>
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="flex items-baseline justify-between text-[13px] font-semibold text-ink">
              Details{' '}
              <span className="font-normal text-muted">optional · {details.length}/500</span>
            </span>
            <Textarea
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              maxLength={500}
              rows={3}
              placeholder="Anything that helps a moderator understand what happened"
            />
          </label>

          {mutation.isError && (
            <p
              role="alert"
              className="m-0 flex items-center gap-2 text-sm font-medium text-error-fg"
            >
              <CircleAlert size={15} aria-hidden />
              {getApiError(mutation.error).message}
            </p>
          )}

          <div className="flex justify-end gap-2">
            <Button variant="ghost" size="sm" onClick={close}>
              Cancel
            </Button>
            <Button size="sm" disabled={mutation.isPending} onClick={() => mutation.mutate()}>
              <Flag size={13} aria-hidden />
              {mutation.isPending ? 'Sending…' : 'Submit report'}
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
};

export { ReportModal };
