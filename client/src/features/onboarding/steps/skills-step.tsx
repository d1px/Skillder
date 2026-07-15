import { type SkillOffered, type UserProfile } from '@skillder/shared';
import { useMutation } from '@tanstack/react-query';
import { ArrowRight } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { SkillListEditor } from '@/components/skill-list-editor';
import { updateProfile } from '@/features/profile/api';

interface SkillsStepProps {
  /** 'offered' collects proficiency; 'wanted' doesn't. */
  mode: 'offered' | 'wanted';
  profile: UserProfile;
  onSaved: (profile: UserProfile) => void;
}

const SkillsStep = ({ mode, profile, onSaved }: SkillsStepProps) => {
  const offered = mode === 'offered';
  // Wanted skills ride the editor with a dummy proficiency, stripped on save.
  const [skills, setSkills] = useState<SkillOffered[]>(() =>
    offered
      ? profile.skillsOffered
      : profile.skillsWanted.map((s) => ({ ...s, proficiency: 'beginner' as const })),
  );

  const mutation = useMutation({ mutationFn: updateProfile, onSuccess: onSaved });

  const save = (): void => {
    mutation.mutate(
      offered
        ? { skillsOffered: skills }
        : { skillsWanted: skills.map(({ name, category }) => ({ name, category })) },
    );
  };

  return (
    <div className="flex flex-col gap-5">
      <SkillListEditor mode={mode} skills={skills} onChange={setSkills} />

      <Button size="lg" onClick={save} disabled={skills.length === 0 || mutation.isPending}>
        {mutation.isPending ? 'Saving…' : 'Continue'}
        <ArrowRight size={16} aria-hidden />
      </Button>
    </div>
  );
};

export { SkillsStep };
