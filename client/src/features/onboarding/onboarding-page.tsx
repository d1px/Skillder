import { type UserProfile } from '@skillder/shared';
import { useQueryClient } from '@tanstack/react-query';
import { ArrowLeft } from 'lucide-react';
import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router';
import { Logo } from '@/components/logo';
import { ThemeToggle } from '@/components/theme-toggle';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { ME_QUERY_KEY, useMe } from '@/features/profile/api';
import { BasicsStep } from './steps/basics-step';
import { PhotoStep } from './steps/photo-step';
import { PreferencesStep } from './steps/preferences-step';
import { SkillsStep } from './steps/skills-step';

const STEPS = [
  { title: 'Tell us about you', subtitle: 'Where are you, and what are you about?' },
  { title: 'Add a photo', subtitle: 'Put a face to the name.' },
  { title: 'What can you teach?', subtitle: 'The skills you bring to the table.' },
  { title: 'What do you want to learn?', subtitle: 'The skills you want in return.' },
  { title: 'When and how do you meet?', subtitle: 'So we match you with compatible people.' },
] as const;

/** Five-step wizard filling the profile; the server re-validates completeness at the end. */
const OnboardingPage = () => {
  const { data: profile, isPending, isError, refetch } = useMe();
  const [step, setStep] = useState(0);
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  // Completed users have no business here (fresh visits — not mid-wizard finishes).
  if (profile?.onboardingCompleted && step === 0) {
    return <Navigate to="/app" replace />;
  }

  const advance = (updated?: UserProfile): void => {
    if (updated) queryClient.setQueryData(ME_QUERY_KEY, updated);
    setStep((s) => Math.min(s + 1, STEPS.length - 1));
  };

  const finish = (updated: UserProfile): void => {
    queryClient.setQueryData(ME_QUERY_KEY, updated);
    void navigate('/app', { replace: true });
  };

  const meta = STEPS[step] as (typeof STEPS)[number];
  const progress = ((step + 1) / STEPS.length) * 100;

  return (
    <div className="min-h-screen bg-canvas">
      <header className="container-page flex h-16 items-center justify-between">
        <Logo size={28} />
        <ThemeToggle />
      </header>

      <main className="container-page page-in flex justify-center pt-6 pb-20">
        <div className="w-full max-w-[640px]">
          {/* Progress */}
          <div className="mb-6">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-bold tracking-[0.08em] text-primary-600 uppercase">
                Step {step + 1} of {STEPS.length}
              </span>
              {step > 0 && (
                <Button variant="ghost" size="sm" onClick={() => setStep((s) => s - 1)}>
                  <ArrowLeft size={14} aria-hidden />
                  Back
                </Button>
              )}
            </div>
            <div
              role="progressbar"
              aria-valuenow={step + 1}
              aria-valuemin={1}
              aria-valuemax={STEPS.length}
              aria-label="Onboarding progress"
              className="h-1.5 overflow-hidden rounded-pill bg-surface-2"
            >
              <div
                className="h-full rounded-pill bg-gradient-primary transition-[width] duration-500 ease-out"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          <h1 className="mb-1.5 text-[32px] font-extrabold tracking-[-0.025em] text-ink">
            {meta.title}
          </h1>
          <p className="mt-0 mb-6 text-muted">{meta.subtitle}</p>

          <Card className="p-6 sm:p-8">
            {isPending ? (
              <div className="flex flex-col gap-3">
                <Skeleton className="h-11 w-full" />
                <Skeleton className="h-28 w-full" />
                <Skeleton className="h-12 w-full" />
              </div>
            ) : isError || !profile ? (
              <div className="flex flex-col items-center gap-3 py-6 text-center">
                <p className="m-0 text-muted">Couldn't load your profile.</p>
                <Button variant="secondary" size="sm" onClick={() => void refetch()}>
                  Try again
                </Button>
              </div>
            ) : (
              <>
                {step === 0 && <BasicsStep profile={profile} onSaved={advance} />}
                {step === 1 && (
                  <PhotoStep profile={profile} onSaved={advance} onSkip={() => advance()} />
                )}
                {step === 2 && <SkillsStep mode="offered" profile={profile} onSaved={advance} />}
                {step === 3 && <SkillsStep mode="wanted" profile={profile} onSaved={advance} />}
                {step === 4 && <PreferencesStep profile={profile} onFinished={finish} />}
              </>
            )}
          </Card>
        </div>
      </main>
    </div>
  );
};

export { OnboardingPage };
