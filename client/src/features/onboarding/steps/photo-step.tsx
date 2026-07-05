import { type UserProfile } from '@skillder/shared';
import { useMutation } from '@tanstack/react-query';
import { ArrowRight, Camera, CircleAlert } from 'lucide-react';
import { useRef } from 'react';
import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { getApiError } from '@/lib/api';
import { uploadAvatar } from '@/features/profile/api';

interface PhotoStepProps {
  profile: UserProfile;
  onSaved: (profile: UserProfile) => void;
  onSkip: () => void;
}

const initialsOf = (name: string): string =>
  name
    .split(' ')
    .map((part) => part[0] ?? '')
    .join('')
    .slice(0, 2)
    .toUpperCase();

const PhotoStep = ({ profile, onSaved, onSkip }: PhotoStepProps) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const mutation = useMutation({ mutationFn: uploadAvatar });

  const current = mutation.data ?? profile;

  return (
    <div className="flex flex-col items-center gap-5 text-center">
      <Avatar
        name={current.name}
        initials={initialsOf(current.name)}
        imageUrl={current.avatarUrl}
        size={112}
        ring
      />

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="sr-only"
        aria-label="Choose a profile photo"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) mutation.mutate(file);
          e.target.value = '';
        }}
      />

      {mutation.isError && (
        <p role="alert" className="m-0 flex items-center gap-2 text-sm font-medium text-error-fg">
          <CircleAlert size={15} aria-hidden />
          {getApiError(mutation.error).message}
        </p>
      )}

      <p className="m-0 max-w-[360px] text-sm text-muted">
        JPEG, PNG or WebP, up to 5MB. Profiles with a photo get noticeably more matches.
      </p>

      <div className="flex w-full flex-col gap-2.5">
        <Button
          size="lg"
          variant={current.avatarUrl ? 'secondary' : 'primary'}
          disabled={mutation.isPending}
          onClick={() => inputRef.current?.click()}
        >
          <Camera size={16} aria-hidden />
          {mutation.isPending
            ? 'Uploading…'
            : current.avatarUrl
              ? 'Choose a different photo'
              : 'Choose a photo'}
        </Button>

        {current.avatarUrl ? (
          <Button size="lg" onClick={() => onSaved(current)}>
            Continue
            <ArrowRight size={16} aria-hidden />
          </Button>
        ) : (
          <Button variant="ghost" onClick={onSkip}>
            Skip for now
          </Button>
        )}
      </div>
    </div>
  );
};

export { PhotoStep };
