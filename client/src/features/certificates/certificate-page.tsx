import { ArrowLeft, Award, Download } from 'lucide-react';
import { Link, useParams } from 'react-router';
import { Logo } from '@/components/logo';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useCertificate } from './api';

const formatDate = (iso: string): string =>
  new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' });

/**
 * The completion diploma — the one deliberate exception to the app design
 * system. It carries its own fixed, print-correct palette (cream + ink + gold)
 * so it always reads like a real certificate, on screen and on paper. "Download
 * PDF" opens the browser print dialog; the print stylesheet drops everything
 * but the diploma itself.
 */
const CertificatePage = () => {
  const { id } = useParams();
  const { data: cert, isPending, isError } = useCertificate(id);

  return (
    <div className="min-h-screen bg-canvas px-4 py-8">
      {/* Print rules: only the diploma survives, on white, in landscape. */}
      <style>{`@media print {
        @page { size: A4 landscape; margin: 10mm; }
        body { background: #ffffff !important; }
        .no-print { display: none !important; }
        .diploma { box-shadow: none !important; margin: 0 !important; }
      }`}</style>

      {/* Action bar (never printed). */}
      <div className="no-print mx-auto mb-6 flex max-w-4xl items-center justify-between print:hidden">
        <Button asChild variant="ghost" size="sm">
          <Link to="/app/profile">
            <ArrowLeft size={16} aria-hidden />
            Back to profile
          </Link>
        </Button>
        {cert && (
          <Button size="sm" onClick={() => window.print()}>
            <Download size={16} aria-hidden />
            Download PDF
          </Button>
        )}
      </div>

      {isPending ? (
        <Skeleton className="mx-auto h-[520px] w-full max-w-4xl rounded-2xl" />
      ) : isError || !cert ? (
        <div className="mx-auto max-w-md rounded-2xl border border-border bg-surface p-10 text-center">
          <p className="mt-0 mb-4 text-muted">This certificate could not be found.</p>
          <Button asChild size="sm">
            <Link to="/app/profile">Back to profile</Link>
          </Button>
        </div>
      ) : (
        <article
          className="diploma relative mx-auto max-w-4xl overflow-hidden rounded-2xl bg-[#fbf9f4] px-8 py-12 text-center text-[#23203a] shadow-xl sm:px-16 sm:py-16"
          style={{
            backgroundImage:
              'radial-gradient(circle at 50% 0%, rgba(110,69,242,0.06), transparent 60%)',
          }}
        >
          {/* Ornamental double frame. */}
          <div className="pointer-events-none absolute inset-3 rounded-xl border border-[#b98a2f]/40" />
          <div className="pointer-events-none absolute inset-4 rounded-lg border border-[#6e45f2]/20" />

          <div className="relative">
            <div className="flex items-center justify-center gap-2.5">
              {/* Printable diploma: the mark must not be a link. */}
              <Logo size={30} showWord={false} to={null} />
              <span className="font-display text-sm font-bold tracking-[0.35em] text-[#23203a] uppercase">
                Skillder
              </span>
            </div>

            <p className="mt-8 font-display text-xs font-semibold tracking-[0.4em] text-[#b98a2f] uppercase">
              Certificate of Completion
            </p>

            <p className="mt-8 text-sm text-[#6b6680]">This certifies that</p>
            <h1
              className="mx-auto mt-2 mb-0 max-w-2xl text-4xl font-semibold text-[#23203a] sm:text-5xl"
              style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
            >
              {cert.recipientName}
            </h1>

            <p className="mx-auto mt-6 max-w-lg text-sm leading-relaxed text-[#6b6680]">
              has completed a peer to peer skill exchange in
            </p>
            <p className="mt-2 font-display text-2xl font-bold text-[#6e45f2] sm:text-3xl">
              {cert.skill}
            </p>
            <p className="mt-2 text-sm text-[#6b6680]">
              mentored by <span className="font-semibold text-[#23203a]">{cert.mentorName}</span>
            </p>

            {/* Seal */}
            <div className="mt-9 flex justify-center">
              <span className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-[#6e45f2] to-[#fb5e40] text-white shadow-lg ring-4 ring-[#fbf9f4]">
                <Award size={28} aria-hidden />
              </span>
            </div>

            <div className="mx-auto mt-8 grid max-w-lg grid-cols-2 gap-6 border-t border-[#23203a]/10 pt-6 text-left">
              <div>
                <p className="m-0 text-[10px] font-bold tracking-[0.12em] text-[#b98a2f] uppercase">
                  Date issued
                </p>
                <p className="m-0 mt-1 text-sm font-medium text-[#23203a]">
                  {formatDate(cert.completedAt)}
                </p>
              </div>
              <div className="text-right">
                <p className="m-0 text-[10px] font-bold tracking-[0.12em] text-[#b98a2f] uppercase">
                  Verification
                </p>
                <p className="m-0 mt-1 font-mono text-sm font-medium text-[#23203a]">{cert.id}</p>
              </div>
            </div>
          </div>
        </article>
      )}
    </div>
  );
};

export { CertificatePage };
