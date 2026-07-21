import { registerSchema } from '@skillder/shared';
import { standardSchemaResolver } from '@hookform/resolvers/standard-schema';
import { useMutation } from '@tanstack/react-query';
import { ArrowRight, CircleAlert } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { FormField } from '@/components/form-field';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { PasswordInput } from '@/components/ui/password-input';
import { getApiError } from '@/lib/api';
import { useAuthStore } from '@/stores/auth-store';
import { registerRequest } from './api';

/** The shared API schema, extended with client-only fields (confirm + terms). */
const registerFormSchema = registerSchema
  .extend({
    confirmPassword: z.string(),
    agree: z.boolean().refine((v) => v, 'Please accept the terms to continue'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords do not match',
  });

type RegisterFormValues = z.infer<typeof registerFormSchema>;

interface RegisterFormProps {
  onSuccess: () => void;
}

const RegisterForm = ({ onSuccess }: RegisterFormProps) => {
  const setSession = useAuthStore((s) => s.setSession);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: standardSchemaResolver(registerFormSchema),
    defaultValues: { name: '', email: '', password: '', confirmPassword: '', agree: false },
  });

  const mutation = useMutation({
    mutationFn: registerRequest,
    onSuccess: ({ user, accessToken }) => {
      setSession(user, accessToken);
      onSuccess();
    },
  });

  const submit = (values: RegisterFormValues): void => {
    const { name, email, password } = values;
    mutation.mutate({ name, email, password });
  };

  return (
    <form noValidate onSubmit={(e) => void handleSubmit(submit)(e)} className="flex flex-col gap-4">
      {mutation.isError && (
        <div
          role="alert"
          className="flex items-center gap-2.5 rounded-md bg-error-bg px-3.5 py-3 text-sm font-medium text-error-fg"
        >
          <CircleAlert size={16} aria-hidden className="shrink-0" />
          {getApiError(mutation.error).message}
        </div>
      )}

      <FormField label="Full name" htmlFor="reg-name" error={errors.name?.message}>
        <Input
          id="reg-name"
          autoComplete="name"
          placeholder="e.g. Maya Chen"
          {...register('name')}
        />
      </FormField>

      <FormField label="Email" htmlFor="reg-email" error={errors.email?.message}>
        <Input
          id="reg-email"
          type="email"
          autoComplete="email"
          placeholder="you@email.com"
          {...register('email')}
        />
      </FormField>

      <FormField
        label="Password"
        htmlFor="reg-password"
        error={errors.password?.message}
        hint="10+ characters with an uppercase letter, a number, and a symbol"
      >
        <PasswordInput
          id="reg-password"
          autoComplete="new-password"
          placeholder="Create a strong password"
          {...register('password')}
        />
      </FormField>

      <FormField
        label="Confirm password"
        htmlFor="reg-confirm"
        error={errors.confirmPassword?.message}
      >
        <PasswordInput
          id="reg-confirm"
          autoComplete="new-password"
          placeholder="Enter it again"
          {...register('confirmPassword')}
        />
      </FormField>

      <div>
        <label className="inline-flex cursor-pointer items-start gap-2 text-[13px] leading-normal text-ink">
          <input type="checkbox" className="checkbox mt-0.5" {...register('agree')} />
          <span>
            I agree to the <span className="font-semibold text-primary-600">Terms</span> and{' '}
            <span className="font-semibold text-primary-600">Community Guidelines</span>.
          </span>
        </label>
        {errors.agree && (
          <p role="alert" className="mt-1.5 text-[13px] font-medium text-error-fg">
            {errors.agree.message}
          </p>
        )}
      </div>

      <Button type="submit" size="lg" className="mt-2 w-full" disabled={mutation.isPending}>
        {mutation.isPending ? 'Creating account…' : 'Create my account'}
        <ArrowRight size={16} aria-hidden />
      </Button>

      <p className="m-0 text-center text-xs text-muted">
        You'll pick the skills you teach and want to learn right after this.
      </p>
    </form>
  );
};

export { RegisterForm };
