import { type ReactNode } from 'react';
import { Link } from 'react-router';
import { Logo } from '@/components/logo';
import { ThemeToggle } from '@/components/theme-toggle';
import { Button } from '@/components/ui/button';

interface LegalPageProps {
  title: string;
  /** ISO date the document last changed, e.g. '2026-07-22'. */
  updated: string;
  /** One line under the title explaining what the document covers. */
  intro: string;
  children: ReactNode;
}

/** A titled block of legal copy. Keeps both documents structured the same. */
export const LegalSection = ({ heading, children }: { heading: string; children: ReactNode }) => (
  <section className="mt-10">
    <h2 className="m-0 mb-3 font-display text-xl font-bold text-ink">{heading}</h2>
    <div className="flex flex-col gap-3 leading-relaxed text-ink-2">{children}</div>
  </section>
);

/** Bulleted list with the same rhythm as the rest of the copy. */
export const LegalList = ({ items }: { items: string[] }) => (
  <ul className="m-0 flex list-disc flex-col gap-2 pl-5 text-ink-2">
    {items.map((item) => (
      <li key={item}>{item}</li>
    ))}
  </ul>
);

/**
 * Shared shell for the policy documents. Deliberately plain: no gradients or
 * glow, because these pages exist to be read (and to be checked by app store
 * reviewers), not to impress.
 */
export const LegalPage = ({ title, updated, intro, children }: LegalPageProps) => (
  <div className="min-h-screen bg-canvas">
    <header className="border-b border-border">
      <div className="container-page flex items-center justify-between py-4">
        <Link to="/" aria-label="Skillder home" className="no-underline">
          <Logo size={32} />
        </Link>
        <div className="flex items-center gap-3">
          <ThemeToggle />
          <Button asChild variant="secondary" size="sm">
            <Link to="/">Back to Skillder</Link>
          </Button>
        </div>
      </div>
    </header>

    <main className="container-page py-14">
      <div className="mx-auto max-w-[720px]">
        <h1 className="m-0 font-display text-4xl font-extrabold tracking-[-0.02em] text-ink">
          {title}
        </h1>
        <p className="mt-2 mb-0 text-sm text-muted">
          Last updated{' '}
          {new Date(updated).toLocaleDateString(undefined, {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
          })}
        </p>
        <p className="mt-5 mb-0 text-lg leading-relaxed text-muted">{intro}</p>

        {children}

        <div className="mt-12 border-t border-border pt-6">
          <p className="m-0 text-sm text-muted">
            Questions about this document? Email{' '}
            <a href="mailto:privacy@skillder.app" className="text-primary-600">
              privacy@skillder.app
            </a>
            .
          </p>
        </div>
      </div>
    </main>
  </div>
);
