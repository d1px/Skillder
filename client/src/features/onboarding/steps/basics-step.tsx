import { profileBasicsSchema, type UserProfile } from '@skillder/shared';
import { standardSchemaResolver } from '@hookform/resolvers/standard-schema';
import { useMutation } from '@tanstack/react-query';
import { ArrowRight, Camera, CircleAlert } from 'lucide-react';
import { useRef } from 'react';
import { useForm } from 'react-hook-form';
import type { z } from 'zod';
import { FormField } from '@/components/form-field';
import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { getApiError } from '@/lib/api';
import { updateProfile, uploadAvatar } from '@/features/profile/api';

type BasicsValues = z.infer<typeof profileBasicsSchema>;

interface BasicsStepProps {
  profile: UserProfile;
  onSaved: (profile: UserProfile) => void;
}

const initialsOf = (name: string): string =>
  name
    .split(' ')
    .map((part) => part[0] ?? '')
    .join('')
    .slice(0, 2)
    .toUpperCase();

/**
 * Combined first step: location, photo (right under the location), and bio.
 * Folding the old standalone photo screen in here keeps setup to four steps.
 * The photo uploads on its own the moment one is picked; the city and bio save
 * when the person continues.
 */
const BasicsStep = ({ profile, onSaved }: BasicsStepProps) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const photo = useMutation({ mutationFn: uploadAvatar });
  const current = photo.data ?? profile;

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<BasicsValues>({
    resolver: standardSchemaResolver(profileBasicsSchema),
    defaultValues: { bio: profile.bio, city: profile.city },
  });

  const save = useMutation({ mutationFn: updateProfile, onSuccess: onSaved });
  const bioLength = watch('bio').length;

  return (
    <form
      noValidate
      onSubmit={(e) => void handleSubmit((values) => save.mutate(values))(e)}
      className="flex flex-col gap-5"
    >
      <FormField label="Your city" htmlFor="ob-city" error={errors.city?.message}>
        <Input
          id="ob-city"
          placeholder="e.g. London, UK"
          autoComplete="address-level2"
          {...register('city')}
        />
      </FormField>

      {/* Photo, right under the location. */}
      <div className="flex flex-col gap-2.5">
        <span className="text-sm font-semibold text-ink">
          Profile photo <span className="font-normal text-muted">· optional</span>
        </span>
        <div className="flex items-center gap-4">
          <Avatar
            name={current.name}
            initials={initialsOf(current.name)}
            imageUrl={current.avatarUrl}
            size={72}
            ring
          />
          <div className="flex flex-col items-start gap-1.5">
            <Button
              type="button"
              size="sm"
              variant="secondary"
              disabled={photo.isPending}
              onClick={() => inputRef.current?.click()}
            >
              <Camera size={15} aria-hidden />
              {photo.isPending ? 'Uploading…' : current.avatarUrl ? 'Change photo' : 'Add a photo'}
            </Button>
            <span className="text-xs text-muted">JPEG, PNG or WebP, up to 5MB.</span>
          </div>
        </div>
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="sr-only"
          aria-label="Choose a profile photo"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) photo.mutate(file);
            e.target.value = '';
          }}
        />
        {photo.isError && (
          <p role="alert" className="m-0 flex items-center gap-2 text-sm font-medium text-error-fg">
            <CircleAlert size={15} aria-hidden />
            {getApiError(photo.error).message}
          </p>
        )}
      </div>

      <FormField
        label="Short bio"
        htmlFor="ob-bio"
        error={errors.bio?.message}
        hint={`${bioLength}/500 · optional`}
      >
        <Textarea
          id="ob-bio"
          placeholder="What do you do? What gets you excited to teach or to learn?"
          maxLength={500}
          {...register('bio')}
        />
      </FormField>

      <Button type="submit" size="lg" disabled={save.isPending}>
        {save.isPending ? 'Saving…' : 'Continue'}
        <ArrowRight size={16} aria-hidden />
      </Button>
    </form>
  );
};

export { BasicsStep };
