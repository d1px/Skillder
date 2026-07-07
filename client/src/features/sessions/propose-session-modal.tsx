import { SESSION_FORMATS, type SessionDto, type UserProfile } from '@skillder/shared';
import { standardSchemaResolver } from '@hookform/resolvers/standard-schema';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { CalendarPlus, CircleAlert } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { FormField } from '@/components/form-field';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Modal } from '@/components/ui/modal';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useMe } from '@/features/profile/api';
import { getApiError } from '@/lib/api';
import { proposeSession, sessionsKey } from './api';

/**
 * Form schema, not the API schema: the datetime-local input yields
 * "2026-07-08T18:00" (no seconds/zone), so `scheduledAt` is a plain string
 * here and converted to a full ISO timestamp before the request.
 */
const formSchema = z.object({
  offeredSkill: z.string().trim().min(2, 'Pick a skill to teach').max(60),
  wantedSkill: z.string().trim().min(2, 'Pick a skill to learn').max(60),
  scheduledAt: z.string().min(1, 'Choose a date and time'),
  format: z.enum(SESSION_FORMATS),
  note: z.string().trim().max(500),
});
type FormValues = z.infer<typeof formSchema>;

/** Sensible default: tomorrow at 18:00, formatted for a datetime-local input. */
const defaultWhen = (): string => {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  d.setHours(18, 0, 0, 0);
  const pad = (n: number): string => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

interface ProposeSessionModalProps {
  matchId: string;
  partnerName: string;
  open: boolean;
  onClose: () => void;
}

const skillOptions = (profile: UserProfile | undefined, kind: 'offered' | 'wanted'): string[] => {
  if (!profile) return [];
  return kind === 'offered'
    ? profile.skillsOffered.map((s) => s.name)
    : profile.skillsWanted.map((s) => s.name);
};

const ProposeSessionModal = ({ matchId, partnerName, open, onClose }: ProposeSessionModalProps) => {
  const { data: me } = useMe();
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: standardSchemaResolver(formSchema),
    defaultValues: {
      offeredSkill: '',
      wantedSkill: '',
      scheduledAt: defaultWhen(),
      format: 'Online',
      note: '',
    },
  });

  const mutation = useMutation({
    mutationFn: (values: FormValues) =>
      proposeSession(matchId, {
        ...values,
        scheduledAt: new Date(values.scheduledAt).toISOString(),
      }),
    onSuccess: (session: SessionDto) => {
      queryClient.setQueryData<SessionDto[]>(sessionsKey(matchId), (old) =>
        old ? [session, ...old] : [session],
      );
      reset();
      onClose();
    },
  });

  const offered = skillOptions(me, 'offered');
  const wanted = skillOptions(me, 'wanted');

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Schedule a session"
      subtitle={`Propose a skill swap with ${partnerName}`}
    >
      <form
        noValidate
        onSubmit={(e) => void handleSubmit((values) => mutation.mutate(values))(e)}
        className="flex flex-col gap-4"
      >
        {mutation.isError && (
          <div
            role="alert"
            className="flex items-center gap-2 rounded-md bg-error-bg px-3.5 py-2.5 text-sm font-medium text-error-fg"
          >
            <CircleAlert size={15} aria-hidden />
            {getApiError(mutation.error).message}
          </div>
        )}

        <FormField label="You'll teach" htmlFor="offered" error={errors.offeredSkill?.message}>
          {offered.length > 0 ? (
            <Select id="offered" aria-label="Skill you'll teach" {...register('offeredSkill')}>
              <option value="">Select a skill…</option>
              {offered.map((skill) => (
                <option key={skill} value={skill}>
                  {skill}
                </option>
              ))}
            </Select>
          ) : (
            <Input id="offered" placeholder="e.g. React" {...register('offeredSkill')} />
          )}
        </FormField>

        <FormField label="You'll learn" htmlFor="wanted" error={errors.wantedSkill?.message}>
          {wanted.length > 0 ? (
            <Select id="wanted" aria-label="Skill you'll learn" {...register('wantedSkill')}>
              <option value="">Select a skill…</option>
              {wanted.map((skill) => (
                <option key={skill} value={skill}>
                  {skill}
                </option>
              ))}
            </Select>
          ) : (
            <Input id="wanted" placeholder="e.g. Spanish" {...register('wantedSkill')} />
          )}
        </FormField>

        <div className="grid grid-cols-2 gap-3">
          <FormField label="When" htmlFor="when" error={errors.scheduledAt?.message}>
            <Input id="when" type="datetime-local" {...register('scheduledAt')} />
          </FormField>
          <FormField label="Format" htmlFor="format">
            <Select id="format" aria-label="Format" {...register('format')}>
              <option value="Online">Online</option>
              <option value="In-Person">In-Person</option>
              <option value="Both">Either</option>
            </Select>
          </FormField>
        </div>

        <FormField label="Note (optional)" htmlFor="note" error={errors.note?.message}>
          <Textarea
            id="note"
            className="min-h-[72px]"
            placeholder="Anything they should prepare or bring?"
            {...register('note')}
          />
        </FormField>

        <Button type="submit" size="lg" disabled={mutation.isPending}>
          <CalendarPlus size={16} aria-hidden />
          {mutation.isPending ? 'Sending…' : 'Send proposal'}
        </Button>
      </form>
    </Modal>
  );
};

export { ProposeSessionModal };
