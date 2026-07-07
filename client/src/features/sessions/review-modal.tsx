import { type SessionDto } from '@skillder/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { CircleAlert, Send } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Modal } from '@/components/ui/modal';
import { StarRating } from '@/components/ui/star-rating';
import { Textarea } from '@/components/ui/textarea';
import { getApiError } from '@/lib/api';
import { reputationKey, reviewSession, sessionsKey } from './api';

interface ReviewModalProps {
  session: SessionDto | null;
  onClose: () => void;
}

const ReviewModal = ({ session, onClose }: ReviewModalProps) => {
  const [rating, setRating] = useState(5);
  const [text, setText] = useState('');
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: () => reviewSession(session!.id, { rating, text }),
    onSuccess: () => {
      if (!session) return;
      // Flag the session reviewed so the prompt disappears; refresh the partner's reputation.
      queryClient.setQueryData<SessionDto[]>(sessionsKey(session.matchId), (old) =>
        old?.map((s) => (s.id === session.id ? { ...s, reviewedByMe: true } : s)),
      );
      void queryClient.invalidateQueries({ queryKey: reputationKey(session.partner.id) });
      setText('');
      setRating(5);
      onClose();
    },
  });

  return (
    <Modal
      open={session !== null}
      onClose={onClose}
      title="Leave a review"
      subtitle={session ? `How was your session with ${session.partner.name}?` : ''}
    >
      <div className="flex flex-col gap-4">
        {mutation.isError && (
          <div
            role="alert"
            className="flex items-center gap-2 rounded-md bg-error-bg px-3.5 py-2.5 text-sm font-medium text-error-fg"
          >
            <CircleAlert size={15} aria-hidden />
            {getApiError(mutation.error).message}
          </div>
        )}

        <div className="flex flex-col items-center gap-2 py-2">
          <StarRating value={rating} size={36} onChange={setRating} />
          <span className="text-sm text-muted">
            {['', 'Poor', 'Fair', 'Good', 'Great', 'Excellent'][rating]}
          </span>
        </div>

        <Textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Share what went well (optional)…"
          maxLength={1000}
        />

        <Button size="lg" onClick={() => mutation.mutate()} disabled={mutation.isPending}>
          <Send size={16} aria-hidden />
          {mutation.isPending ? 'Submitting…' : 'Submit review'}
        </Button>
      </div>
    </Modal>
  );
};

export { ReviewModal };
