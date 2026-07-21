import { useMutation } from '@tanstack/react-query';
import { BadgeCheck, CircleAlert } from 'lucide-react';
import { Link, useSearchParams } from 'react-router';
import { Logo } from '@/components/logo';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { api, getApiError } from '@/lib/api';

/** Confirm the emailed verification link (?token=…) and earn the badge. */
const VerifyEmailPage = () => {
  const [params] = useSearchParams();
  const token = params.get('token') ?? '';

  const mutation = useMutation({
    mutationFn: async (): Promise<void> => {
      await api.post('/auth/verify-email', { token });
    },
  });

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-canvas p-5">
      <Logo size={30} />

      <Card className="w-full max-w-[420px] p-7">
        {!token ? (
          <div className="flex flex-col items-center gap-4 text-center">
            <h1 className="m-0 text-xl font-bold text-ink">This link is incomplete</h1>
            <p className="m-0 text-sm text-muted">
              Open the link from your email again, or request a fresh one from your dashboard.
            </p>
            <Button asChild size="sm">
              <Link to="/app/profile">Go to your dashboard</Link>
            </Button>
          </div>
        ) : mutation.isSuccess ? (
          <div className="flex flex-col items-center gap-4 text-center">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-success-bg text-success-fg">
              <BadgeCheck size={20} aria-hidden />
            </span>
            <h1 className="m-0 text-xl font-bold text-ink">Email verified</h1>
            <p className="m-0 text-sm text-muted">
              The Verified badge now shows on your profile and on your card in Discover.
            </p>
            <Button asChild size="sm">
              <Link to="/app/profile">Back to your dashboard</Link>
            </Button>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-4 text-center">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-50 text-primary-600">
              <BadgeCheck size={20} aria-hidden />
            </span>
            <h1 className="m-0 text-xl font-bold text-ink">Verify your email</h1>
            <p className="m-0 text-sm text-muted">
              Confirm this address belongs to you. The link works once and expires 24 hours after it
              was sent.
            </p>

            {mutation.isError && (
              <div
                role="alert"
                className="flex w-full items-center gap-2.5 rounded-md bg-error-bg px-3.5 py-3 text-left text-sm font-medium text-error-fg"
              >
                <CircleAlert size={16} aria-hidden className="shrink-0" />
                {getApiError(mutation.error).message}
              </div>
            )}

            <Button
              size="lg"
              className="w-full"
              disabled={mutation.isPending}
              onClick={() => mutation.mutate()}
            >
              {mutation.isPending ? 'Verifying…' : 'Verify my email'}
            </Button>
          </div>
        )}
      </Card>
    </div>
  );
};

export { VerifyEmailPage };
