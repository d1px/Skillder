import { profileBasicsSchema, type UserProfile } from '@skillder/shared';
import { standardSchemaResolver } from '@hookform/resolvers/standard-schema';
import { useMutation } from '@tanstack/react-query';
import { ArrowRight } from 'lucide-react';
import { useForm } from 'react-hook-form';
import type { z } from 'zod';
import { FormField } from '@/components/form-field';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { updateProfile } from '@/features/profile/api';

type BasicsValues = z.infer<typeof profileBasicsSchema>;

interface BasicsStepProps {
  profile: UserProfile;
  onSaved: (profile: UserProfile) => void;
}

const BasicsStep = ({ profile, onSaved }: BasicsStepProps) => {
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<BasicsValues>({
    resolver: standardSchemaResolver(profileBasicsSchema),
    defaultValues: { bio: profile.bio, city: profile.city },
  });

  const mutation = useMutation({ mutationFn: updateProfile, onSuccess: onSaved });
  const bioLength = watch('bio').length;

  return (
    <form
      noValidate
      onSubmit={(e) => void handleSubmit((values) => mutation.mutate(values))(e)}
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

      <FormField
        label="Short bio"
        htmlFor="ob-bio"
        error={errors.bio?.message}
        hint={`${bioLength}/500 · optional`}
      >
        <Textarea
          id="ob-bio"
          placeholder="What do you do? What gets you excited to teach — or to learn?"
          maxLength={500}
          {...register('bio')}
        />
      </FormField>

      <Button type="submit" size="lg" disabled={mutation.isPending}>
        {mutation.isPending ? 'Saving…' : 'Continue'}
        <ArrowRight size={16} aria-hidden />
      </Button>
    </form>
  );
};

export { BasicsStep };
