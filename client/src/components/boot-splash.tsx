import { Logo } from '@/components/logo';

/** Full-screen brand splash shown while the root loader restores the session. */
const BootSplash = () => (
  <div className="flex min-h-screen items-center justify-center bg-canvas">
    <div className="fade-up">
      <Logo size={40} />
    </div>
  </div>
);

export { BootSplash };
