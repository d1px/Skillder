import { forgotPasswordSchema, type ForgotPasswordInput } from '@skillder/shared';
import { standardSchemaResolver } from '@hookform/resolvers/standard-schema';
import { useMutation } from '@tanstack/react-query';
import { ArrowLeft, MailCheck, Send } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router';
import { FormField } from '@/components/form-field';
import { Logo } from '@/components/logo';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { api } from '@/lib/api';

/**
 * Ask for a reset link. The API answers the same way whether or not the email
 * exists, and so does this page — no account enumeration, no exceptions.
 */
const ForgotPasswordPage = () => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordInput>({
    resolver: standardSchemaResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  });

  const mutation = useMutation({
    mutationFn: async (input: ForgotPasswordInput): Promise<void> => {
      await api.post('/auth/forgot', input);
    },
  });

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-canvas p-5">
      <Logo size={30} />

      <Card className="w-full max-w-[420px] p-7">
        {mutation.isSuccess ? (
          <div className="flex flex-col items-center gap-4 text-center">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-success-bg text-success-fg">
              <MailCheck size={20} aria-hidden />
            </span>
            <h1 className="m-0 text-xl font-bold text-ink">Check your inbox</h1>
            <p className="m-0 text-sm leading-relaxed text-muted">
              If that email has an account, a reset link is on its way. It works once and expires in
              an hour.
            </p>
            <Button asChild variant="secondary" size="sm">
              <Link to="/auth">Back to log in</Link>
            </Button>
          </div>
        ) : (
          <>
            <h1 className="mt-0 mb-1 text-xl font-bold text-ink">Forgot your password?</h1>
            <p className="mt-0 mb-5 text-sm text-muted">
              Enter your email and we'll send you a link to set a new one.
            </p>

            <form
              noValidate
              onSubmit={(e) => void handleSubmit((values) => mutation.mutate(values))(e)}
              className="flex flex-col gap-4"
            >
              <FormField label="Email" htmlFor="forgot-email" error={errors.email?.message}>
                <Input
                  id="forgot-email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@email.com"
                  {...register('email')}
                />
              </FormField>

              <Button type="submit" size="lg" className="w-full" disabled={mutation.isPending}>
                <Send size={15} aria-hidden />
                {mutation.isPending ? 'Sending…' : 'Send reset link'}
              </Button>
            </form>
          </>
        )}
      </Card>

      <Link
        to="/auth"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted no-underline hover:text-ink"
      >
        <ArrowLeft size={14} aria-hidden />
        Back to log in
      </Link>
    </div>
  );
};

export { ForgotPasswordPage };
