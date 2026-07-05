import { loginSchema, type LoginInput } from '@skillder/shared';
import { standardSchemaResolver } from '@hookform/resolvers/standard-schema';
import { useMutation } from '@tanstack/react-query';
import { ArrowRight, CircleAlert } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { FormField } from '@/components/form-field';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { PasswordInput } from '@/components/ui/password-input';
import { getApiError } from '@/lib/api';
import { useAuthStore } from '@/stores/auth-store';
import { loginRequest } from './api';

interface LoginFormProps {
  onSuccess: () => void;
}

/**
 * The form validates with the SAME Zod schema the server validates with
 * (@skillder/shared) — client and API can never disagree on what's valid.
 */
const LoginForm = ({ onSuccess }: LoginFormProps) => {
  const setSession = useAuthStore((s) => s.setSession);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: standardSchemaResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const mutation = useMutation({
    mutationFn: loginRequest,
    onSuccess: ({ user, accessToken }) => {
      setSession(user, accessToken);
      onSuccess();
    },
  });

  return (
    <form
      noValidate
      onSubmit={(e) => void handleSubmit((values) => mutation.mutate(values))(e)}
      className="flex flex-col gap-4"
    >
      {mutation.isError && (
        <div
          role="alert"
          className="flex items-center gap-2.5 rounded-md bg-error-bg px-3.5 py-3 text-sm font-medium text-error-fg"
        >
          <CircleAlert size={16} aria-hidden className="shrink-0" />
          {getApiError(mutation.error).message}
        </div>
      )}

      <FormField label="Email" htmlFor="login-email" error={errors.email?.message}>
        <Input
          id="login-email"
          type="email"
          autoComplete="email"
          placeholder="you@email.com"
          {...register('email')}
        />
      </FormField>

      <FormField
        label="Password"
        htmlFor="login-password"
        error={errors.password?.message}
        hint={
          <button
            type="button"
            className="cursor-pointer border-none bg-transparent p-0 font-semibold text-primary-600"
          >
            Forgot?
          </button>
        }
      >
        <PasswordInput
          id="login-password"
          autoComplete="current-password"
          placeholder="••••••••"
          {...register('password')}
        />
      </FormField>

      <Button type="submit" size="lg" className="mt-2 w-full" disabled={mutation.isPending}>
        {mutation.isPending ? 'Logging in…' : 'Log in'}
        <ArrowRight size={16} aria-hidden />
      </Button>
    </form>
  );
};

export { LoginForm };
