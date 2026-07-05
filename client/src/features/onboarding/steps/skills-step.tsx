import {
  PROFICIENCY_LEVELS,
  skillOfferedSchema,
  type CategoryId,
  type ProficiencyLevel,
  type SkillOffered,
  type UserProfile,
} from '@skillder/shared';
import { useMutation } from '@tanstack/react-query';
import { ArrowRight, Plus, X } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { CATEGORIES, CATEGORY_IDS } from '@/lib/categories';
import { cn } from '@/lib/utils';
import { updateProfile } from '@/features/profile/api';

const MAX_SKILLS = 10;

interface SkillsStepProps {
  /** 'offered' collects proficiency; 'wanted' doesn't. */
  mode: 'offered' | 'wanted';
  profile: UserProfile;
  onSaved: (profile: UserProfile) => void;
}

const SkillsStep = ({ mode, profile, onSaved }: SkillsStepProps) => {
  const offered = mode === 'offered';
  const [skills, setSkills] = useState<SkillOffered[]>(() =>
    offered
      ? profile.skillsOffered
      : profile.skillsWanted.map((s) => ({ ...s, proficiency: 'beginner' as const })),
  );
  const [name, setName] = useState('');
  const [category, setCategory] = useState<CategoryId>('tech');
  const [proficiency, setProficiency] = useState<ProficiencyLevel>('intermediate');
  const [error, setError] = useState<string | null>(null);

  const mutation = useMutation({ mutationFn: updateProfile, onSuccess: onSaved });

  const addSkill = (): void => {
    const parsed = skillOfferedSchema.safeParse({ name, category, proficiency });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Check the skill name');
      return;
    }
    if (skills.some((s) => s.name.toLowerCase() === parsed.data.name.toLowerCase())) {
      setError('You already added that skill');
      return;
    }
    setSkills((prev) => [...prev, parsed.data]);
    setName('');
    setError(null);
  };

  const save = (): void => {
    mutation.mutate(
      offered
        ? { skillsOffered: skills }
        : { skillsWanted: skills.map(({ name: n, category: c }) => ({ name: n, category: c })) },
    );
  };

  const full = skills.length >= MAX_SKILLS;

  return (
    <div className="flex flex-col gap-5">
      {/* Add-skill row */}
      <div className="flex flex-col gap-2.5">
        <div
          className={cn(
            'grid gap-2.5',
            offered ? 'sm:grid-cols-[1.4fr_1fr_1fr]' : 'sm:grid-cols-[1.6fr_1fr]',
          )}
        >
          <Input
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setError(null);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                addSkill();
              }
            }}
            placeholder={offered ? 'e.g. React, Watercolour, Yoga' : 'e.g. Spanish, Photography'}
            aria-label="Skill name"
            disabled={full}
          />
          <Select
            value={category}
            onChange={(e) => setCategory(e.target.value as CategoryId)}
            aria-label="Category"
            disabled={full}
          >
            {CATEGORY_IDS.map((id) => (
              <option key={id} value={id}>
                {CATEGORIES[id].name}
              </option>
            ))}
          </Select>
          {offered && (
            <Select
              value={proficiency}
              onChange={(e) => setProficiency(e.target.value as ProficiencyLevel)}
              aria-label="Proficiency"
              disabled={full}
            >
              {PROFICIENCY_LEVELS.map((level) => (
                <option key={level} value={level} className="capitalize">
                  {level.charAt(0).toUpperCase() + level.slice(1)}
                </option>
              ))}
            </Select>
          )}
        </div>

        <Button type="button" variant="secondary" size="sm" onClick={addSkill} disabled={full}>
          <Plus size={14} aria-hidden />
          {full ? `Maximum ${MAX_SKILLS} skills` : 'Add skill'}
        </Button>

        {error && (
          <p role="alert" className="m-0 text-[13px] font-medium text-error-fg">
            {error}
          </p>
        )}
      </div>

      {/* Added skills */}
      <div className="min-h-[64px] rounded-lg border border-dashed border-border-strong bg-surface-2/50 p-3">
        {skills.length === 0 ? (
          <p className="m-0 py-2 text-center text-sm text-muted">
            {offered
              ? 'Skills you add appear here — at least one to continue.'
              : 'Add at least one skill you’d love to learn.'}
          </p>
        ) : (
          <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
            {skills.map((skill) => {
              const meta = CATEGORIES[skill.category];
              return (
                <li key={skill.name}>
                  <Badge size="lg" className={meta.tone}>
                    <meta.icon size={13} strokeWidth={2.5} aria-hidden />
                    {skill.name}
                    {offered && <span className="opacity-70">· {skill.proficiency}</span>}
                    <button
                      type="button"
                      aria-label={`Remove ${skill.name}`}
                      onClick={() => setSkills((prev) => prev.filter((s) => s.name !== skill.name))}
                      className="ml-0.5 inline-flex cursor-pointer items-center border-none bg-transparent p-0 text-current opacity-70 hover:opacity-100"
                    >
                      <X size={13} strokeWidth={3} aria-hidden />
                    </button>
                  </Badge>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <Button size="lg" onClick={save} disabled={skills.length === 0 || mutation.isPending}>
        {mutation.isPending ? 'Saving…' : 'Continue'}
        <ArrowRight size={16} aria-hidden />
      </Button>
    </div>
  );
};

export { SkillsStep };
