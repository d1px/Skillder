import { ArrowLeft } from 'lucide-react';
import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/stores/auth-store';
import { AuthShowcase } from './auth-showcase';
import { LoginForm } from './login-form';
import { RegisterForm } from './register-form';

type Mode = 'login' | 'register';

/** Split-screen auth page ported from the prototype: showcase left, form right. */
const AuthPage = () => {
  const [mode, setMode] = useState<Mode>('login');
  const navigate = useNavigate();
  const location = useLocation();

  const onSuccess = (): void => {
    const user = useAuthStore.getState().user;
    if (user?.role === 'admin') {
      void navigate('/admin', { replace: true });
      return;
    }
    const from = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname;
    void navigate(from ?? '/app', { replace: true });
  };

  return (
    <div className="min-h-screen bg-canvas p-6">
      <div className="mx-auto grid min-h-[calc(100vh-48px)] max-w-[1240px] grid-cols-1 items-stretch gap-6 lg:grid-cols-2">
        <AuthShowcase mode={mode} />

        <div className="page-in flex flex-col rounded-2xl border border-border bg-surface p-6 shadow-sm sm:p-12">
          <div className="mb-8 flex items-center justify-between">
            <Button asChild variant="ghost" size="sm" className="-ml-2">
              <Link to="/">
                <ArrowLeft size={14} aria-hidden />
                Back
              </Link>
            </Button>
            <div
              className="flex rounded-pill bg-surface-2 p-[3px]"
              role="tablist"
              aria-label="Log in or sign up"
            >
              {(['login', 'register'] as const).map((m) => (
                <button
                  key={m}
                  role="tab"
                  aria-selected={mode === m}
                  onClick={() => setMode(m)}
                  className={cn(
                    'cursor-pointer rounded-pill border-none px-4 py-2 font-display text-[13px] font-semibold transition-colors',
                    mode === m ? 'bg-surface text-ink shadow-xs' : 'bg-transparent text-muted',
                  )}
                >
                  {m === 'login' ? 'Log in' : 'Sign up'}
                </button>
              ))}
            </div>
          </div>

          <div className="mb-8">
            <h1 className="mb-2 text-4xl font-extrabold tracking-[-0.025em] text-ink">
              {mode === 'login' ? 'Welcome back' : 'Create your account'}
            </h1>
            <p className="m-0 text-muted">
              {mode === 'login' ? (
                <>
                  New here?{' '}
                  <button
                    onClick={() => setMode('register')}
                    className="cursor-pointer border-none bg-transparent p-0 font-semibold text-primary-600"
                  >
                    Create an account
                  </button>
                  .
                </>
              ) : (
                <>
                  Already a member?{' '}
                  <button
                    onClick={() => setMode('login')}
                    className="cursor-pointer border-none bg-transparent p-0 font-semibold text-primary-600"
                  >
                    Log in instead
                  </button>
                  .
                </>
              )}
            </p>
          </div>

          {mode === 'login' ? (
            <LoginForm onSuccess={onSuccess} />
          ) : (
            <RegisterForm onSuccess={onSuccess} />
          )}

          <div className="my-6 flex items-center gap-3">
            <div className="h-px flex-1 bg-border" />
            <span className="text-xs font-semibold tracking-[0.08em] text-muted uppercase">
              or continue with
            </span>
            <div className="h-px flex-1 bg-border" />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <Button
              variant="secondary"
              type="button"
              disabled
              title="OAuth arrives in a later release"
            >
              Google · soon
            </Button>
            <Button
              variant="secondary"
              type="button"
              disabled
              title="OAuth arrives in a later release"
            >
              GitHub · soon
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export { AuthPage };
