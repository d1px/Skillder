import { z } from 'zod';
import { standardSchemaResolver } from '@hookform/resolvers/standard-schema';
import { useMutation } from '@tanstack/react-query';
import { CircleAlert, KeyRound, PartyPopper } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Link, useSearchParams } from 'react-router';
import { FormField } from '@/components/form-field';
import { Logo } from '@/components/logo';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { PasswordInput } from '@/components/ui/password-input';
import { api, getApiError } from '@/lib/api';

/** Form-only schema: the shared password rule plus a confirm field. */
const resetFormSchema = z
  .object({
    password: z
      .string()
      .min(8, 'Password needs at least 8 characters')
      .max(128, 'Password is too long'),
    confirm: z.string(),
  })
  .refine((values) => values.password === values.confirm, {
    path: ['confirm'],
    message: "Passwords don't match",
  });
type ResetFormValues = z.infer<typeof resetFormSchema>;

/** Set a new password via the emailed link (?token=…). */
const ResetPasswordPage = () => {
  const [params] = useSearchParams();
  const token = params.get('token') ?? '';

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetFormValues>({
    resolver: standardSchemaResolver(resetFormSchema),
    defaultValues: { password: '', confirm: '' },
  });

  const mutation = useMutation({
    mutationFn: async (values: ResetFormValues): Promise<void> => {
      await api.post('/auth/reset', { token, password: values.password });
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
              Open the link from your email again, or request a fresh one.
            </p>
            <Button asChild size="sm">
              <Link to="/forgot-password">Request a new link</Link>
            </Button>
          </div>
        ) : mutation.isSuccess ? (
          <div className="flex flex-col items-center gap-4 text-center">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-success-bg text-success-fg">
              <PartyPopper size={20} aria-hidden />
            </span>
            <h1 className="m-0 text-xl font-bold text-ink">Password updated</h1>
            <p className="m-0 text-sm text-muted">
              You're all set — log in with your new password. Any old sessions have been signed out.
            </p>
            <Button asChild size="sm">
              <Link to="/auth">Log in</Link>
            </Button>
          </div>
        ) : (
          <>
            <h1 className="mt-0 mb-1 text-xl font-bold text-ink">Set a new password</h1>
            <p className="mt-0 mb-5 text-sm text-muted">
              The link works once and expires an hour after it was sent.
            </p>

            {mutation.isError && (
              <div
                role="alert"
                className="mb-4 flex items-center gap-2.5 rounded-md bg-error-bg px-3.5 py-3 text-sm font-medium text-error-fg"
              >
                <CircleAlert size={16} aria-hidden className="shrink-0" />
                {getApiError(mutation.error).message}
              </div>
            )}

            <form
              noValidate
              onSubmit={(e) => void handleSubmit((values) => mutation.mutate(values))(e)}
              className="flex flex-col gap-4"
            >
              <FormField
                label="New password"
                htmlFor="reset-password"
                error={errors.password?.message}
              >
                <PasswordInput
                  id="reset-password"
                  autoComplete="new-password"
                  placeholder="••••••••"
                  {...register('password')}
                />
              </FormField>

              <FormField
                label="Confirm password"
                htmlFor="reset-confirm"
                error={errors.confirm?.message}
              >
                <PasswordInput
                  id="reset-confirm"
                  autoComplete="new-password"
                  placeholder="••••••••"
                  {...register('confirm')}
                />
              </FormField>

              <Button type="submit" size="lg" className="w-full" disabled={mutation.isPending}>
                <KeyRound size={15} aria-hidden />
                {mutation.isPending ? 'Updating…' : 'Update password'}
              </Button>
            </form>
          </>
        )}
      </Card>
    </div>
  );
};

export { ResetPasswordPage };
