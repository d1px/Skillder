import { ArrowLeft, ArrowRight } from 'lucide-react';
import { Link } from 'react-router';
import { Logo } from '@/components/logo';
import { SearchBar } from '@/components/search-bar';
import { SkillListingCard } from '@/components/skill-listing-card';
import { StatsCard } from '@/components/stats-card';
import { EmptyState } from '@/components/empty-state';
import { ThemeToggle } from '@/components/theme-toggle';
import { Avatar } from '@/components/ui/avatar';
import { CategoryBadge, FormatBadge, StatusBadge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { StarRating } from '@/components/ui/star-rating';
import { CATEGORY_IDS } from '@/lib/categories';
import { useState } from 'react';
import { CheckCheck, Clock, Package, Star } from 'lucide-react';
import { DEMO_LISTING, DEMO_USERS } from './demo-data';

const SWATCHES = [
  { name: 'Primary 500', hex: '#6E45F2', cls: 'bg-primary-500', token: '--color-primary-500' },
  { name: 'Primary 700', hex: '#4621B8', cls: 'bg-primary-700', token: '--color-primary-700' },
  {
    name: 'Secondary 500',
    hex: '#FB5E40',
    cls: 'bg-secondary-500',
    token: '--color-secondary-500',
  },
  { name: 'Mint 500', hex: '#14B987', cls: 'bg-accent-500', token: '--color-accent-500' },
  { name: 'Ink', hex: '#14132B', cls: 'bg-ink', token: '--color-ink' },
  { name: 'Muted', hex: '#6B6A86', cls: 'bg-muted', token: '--color-muted' },
  { name: 'Background', hex: '#FAF9F7', cls: 'bg-canvas', token: '--color-bg' },
  { name: 'Surface', hex: '#FFFFFF', cls: 'bg-surface', token: '--color-surface' },
  { name: 'Success', hex: '#14B987', cls: 'bg-success', token: '--color-success' },
  { name: 'Warning', hex: '#E49B17', cls: 'bg-warning', token: '--color-warning' },
  { name: 'Error', hex: '#E5484D', cls: 'bg-error', token: '--color-error' },
  { name: 'Info', hex: '#3B82F6', cls: 'bg-info', token: '--color-info' },
];

const TYPE_SCALE = [
  { px: 64, weight: 800, sample: 'Trade Skills.' },
  { px: 48, weight: 700, sample: 'Grow Together.' },
  { px: 32, weight: 700, sample: 'How it works' },
  { px: 24, weight: 600, sample: 'Featured listings' },
  { px: 18, weight: 600, sample: 'Subheading text' },
  { px: 16, weight: 400, sample: 'Body — the quick brown fox.' },
  { px: 14, weight: 500, sample: 'Label / metadata' },
  { px: 12, weight: 600, sample: 'CAPTION · OVERLINE' },
];

const Section = ({
  title,
  kicker,
  children,
}: {
  title: string;
  kicker: string;
  children: React.ReactNode;
}) => (
  <section className="mb-14 flex flex-col gap-5">
    <header>
      <div className="mb-1.5 text-xs font-bold tracking-[0.1em] text-primary-600 uppercase">
        {kicker}
      </div>
      <h2 className="text-[28px] font-extrabold tracking-[-0.025em] text-ink">{title}</h2>
    </header>
    {children}
  </section>
);

const Label = ({ children }: { children: React.ReactNode }) => (
  <div className="mb-3 text-xs font-bold tracking-[0.08em] text-muted uppercase">{children}</div>
);

/** Living reference for every token and primitive — the app-side twin of the prototype's design page. */
const DesignSystemPage = () => {
  const [search, setSearch] = useState('');
  const [rating, setRating] = useState(4);

  return (
    <div className="min-h-screen bg-canvas">
      {/* Reference-page toolbar */}
      <header className="nav-blur sticky top-0 z-50 border-b border-border">
        <div className="container-page flex h-14 items-center justify-between">
          <div className="flex items-center gap-4">
            <Logo size={26} />
            <span className="hidden text-sm font-semibold text-muted sm:inline">
              Design system reference
            </span>
          </div>
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <Button asChild variant="ghost" size="sm">
              <Link to="/">
                <ArrowLeft size={14} aria-hidden />
                Back
              </Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="container-page page-in pt-10 pb-20">
        <header className="mb-10">
          <div className="mb-2 text-xs font-bold tracking-[0.1em] text-primary-600 uppercase">
            Skillder / Foundations
          </div>
          <h1 className="mb-3 text-5xl font-extrabold tracking-[-0.03em] text-ink">
            The Design System
          </h1>
          <p className="max-w-[640px] text-lg leading-normal text-muted">
            A bold violet × coral palette, Plus Jakarta Sans for display, Inter for body, and a
            tight set of components that show up on every page.
          </p>
        </header>

        {/* ============ 01 COLOUR ============ */}
        <Section title="Colour" kicker="01 — Tokens">
          <div className="grid grid-cols-[repeat(auto-fill,minmax(180px,1fr))] gap-3.5">
            {SWATCHES.map((swatch) => (
              <Card key={swatch.token} className="overflow-hidden">
                <div className={`h-20 border-b border-border ${swatch.cls}`} />
                <div className="p-3">
                  <div className="text-sm font-bold text-ink">{swatch.name}</div>
                  <div className="mt-0.5 font-mono text-xs text-muted">{swatch.hex}</div>
                  <div className="mt-0.5 font-mono text-[11px] text-muted-2">{swatch.token}</div>
                </div>
              </Card>
            ))}
          </div>

          <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-3.5">
            <Card className="overflow-hidden">
              <div className="h-[100px] bg-gradient-primary" />
              <div className="p-3">
                <div className="text-sm font-bold text-ink">Signature gradient</div>
                <div className="mt-0.5 font-mono text-xs text-muted">--gradient-primary</div>
              </div>
            </Card>
            <Card className="overflow-hidden">
              <div className="h-[100px] bg-gradient-soft" />
              <div className="p-3">
                <div className="text-sm font-bold text-ink">Soft tint</div>
                <div className="mt-0.5 font-mono text-xs text-muted">--gradient-soft</div>
              </div>
            </Card>
            <Card className="overflow-hidden">
              <div className="h-[100px] bg-ink bg-gradient-mesh" />
              <div className="p-3">
                <div className="text-sm font-bold text-ink">Mesh (hero ink)</div>
                <div className="mt-0.5 font-mono text-xs text-muted">--gradient-mesh on ink</div>
              </div>
            </Card>
          </div>

          <Card className="p-6">
            <Label>Gradient text</Label>
            <div className="text-gradient font-display text-4xl font-extrabold tracking-[-0.03em]">
              Trade skills. Grow together.
            </div>
          </Card>
        </Section>

        {/* ============ 02 TYPOGRAPHY ============ */}
        <Section title="Typography" kicker="02 — Scale">
          <Card className="flex flex-col gap-3.5 p-6">
            {TYPE_SCALE.map((row) => (
              <div
                key={row.px}
                className="grid grid-cols-[90px_1fr] items-baseline gap-6 border-b border-border pb-3"
              >
                <div className="font-mono text-xs text-muted">
                  {row.px}px · {row.weight}
                </div>
                <div
                  className="leading-[1.1] text-ink"
                  style={{
                    fontFamily: row.px >= 24 ? 'var(--font-display)' : 'var(--font-body)',
                    fontSize: row.px,
                    fontWeight: row.weight,
                    letterSpacing: row.px >= 24 ? '-0.025em' : 0,
                  }}
                >
                  {row.sample}
                </div>
              </div>
            ))}
          </Card>
          <div className="grid grid-cols-[repeat(auto-fit,minmax(280px,1fr))] gap-3.5">
            <Card className="p-5">
              <div className="text-xs font-semibold text-muted">Display</div>
              <div className="font-display text-[32px] font-extrabold tracking-[-0.03em] text-ink">
                Plus Jakarta Sans
              </div>
              <div className="mt-1.5 text-[13px] text-muted">400 / 500 / 600 / 700 / 800</div>
            </Card>
            <Card className="p-5">
              <div className="text-xs font-semibold text-muted">Body</div>
              <div className="font-body text-[28px] font-medium text-ink">Inter</div>
              <div className="mt-1.5 text-[13px] text-muted">400 / 500 / 600 / 700</div>
            </Card>
          </div>
        </Section>

        {/* ============ 03 GEOMETRY ============ */}
        <Section title="Spacing & radius" kicker="03 — Geometry">
          <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-3.5">
            <Card className="p-5">
              <div className="mb-2.5 font-bold text-ink">Spacing scale</div>
              {[4, 8, 12, 16, 24, 32, 48].map((n) => (
                <div key={n} className="flex items-center gap-3 py-1">
                  <div className="w-10 font-mono text-xs text-muted">{n}px</div>
                  <div className="h-3 rounded-[3px] bg-primary-500" style={{ width: n }} />
                </div>
              ))}
            </Card>
            <Card className="p-5">
              <div className="mb-3.5 font-bold text-ink">Radius</div>
              <div className="flex flex-wrap gap-3.5">
                {[
                  { r: 6, label: 'sm' },
                  { r: 8, label: 'md (btn)' },
                  { r: 12, label: 'lg (card)' },
                  { r: 16, label: 'xl' },
                  { r: 999, label: 'pill' },
                ].map((box) => (
                  <div key={box.label} className="text-center">
                    <div
                      className="h-14 w-14 border-[1.5px] border-primary-300 bg-primary-100"
                      style={{ borderRadius: box.r }}
                    />
                    <div className="mt-1 font-mono text-[11px] text-muted">{box.label}</div>
                  </div>
                ))}
              </div>
            </Card>
            <Card className="p-5">
              <div className="mb-3.5 font-bold text-ink">Shadows</div>
              {(['xs', 'sm', 'md', 'lg'] as const).map((s) => (
                <div key={s} className="mb-3 flex items-center gap-3.5">
                  <div
                    className="h-10 w-14 rounded-md bg-surface"
                    style={{ boxShadow: `var(--shadow-${s})` }}
                  />
                  <div className="font-mono text-xs text-muted">--shadow-{s}</div>
                </div>
              ))}
            </Card>
          </div>
        </Section>

        {/* ============ 04 COMPONENTS ============ */}
        <Section title="Components" kicker="04 — Building blocks">
          <Card className="flex flex-col gap-6 p-6">
            <div>
              <Label>Buttons</Label>
              <div className="flex flex-wrap items-center gap-2.5">
                <Button>Get started</Button>
                <Button variant="solid">Solid ink</Button>
                <Button variant="secondary">Secondary</Button>
                <Button variant="ghost">Ghost</Button>
                <Button size="lg">
                  Large CTA <ArrowRight size={16} aria-hidden />
                </Button>
                <Button variant="secondary" size="sm">
                  Small
                </Button>
                <Button disabled>Disabled</Button>
              </div>
            </div>

            <div>
              <Label>Badges</Label>
              <div className="flex flex-wrap items-center gap-2">
                {CATEGORY_IDS.map((id) => (
                  <CategoryBadge key={id} category={id} />
                ))}
              </div>
              <div className="mt-2.5 flex flex-wrap items-center gap-2">
                <StatusBadge status="pending" />
                <StatusBadge status="accepted" />
                <StatusBadge status="completed" />
                <StatusBadge status="rejected" />
                <FormatBadge format="Online" />
                <FormatBadge format="In-Person" />
                <FormatBadge format="Both" />
              </div>
            </div>

            <div>
              <Label>Form controls</Label>
              <div className="grid max-w-[700px] grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-3">
                <Input placeholder="Email address" aria-label="Email address" />
                <Input type="password" placeholder="Password" aria-label="Password" />
                <SearchBar value={search} onChange={setSearch} placeholder="Search skills…" />
                <label className="inline-flex items-center gap-2 text-sm text-ink">
                  <input type="checkbox" className="checkbox" defaultChecked /> Remember me
                </label>
              </div>
            </div>

            <div>
              <Label>Stars · Avatars</Label>
              <div className="flex flex-wrap items-center gap-6">
                <StarRating value={4.9} size={18} showValue />
                <StarRating value={rating} size={18} onChange={setRating} />
                <div className="flex items-center">
                  {DEMO_USERS.map((user, i) => (
                    <div key={user.name} style={{ marginLeft: i === 0 ? 0 : -10 }}>
                      <Avatar
                        name={user.name}
                        initials={user.initials}
                        gradient={user.gradient}
                        size={36}
                        ring
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <Label>Skill listing card</Label>
              <div className="max-w-[360px]">
                <SkillListingCard listing={DEMO_LISTING} />
              </div>
            </div>
          </Card>
        </Section>

        {/* ============ 05 DATA DISPLAY ============ */}
        <Section title="Data display & states" kicker="05 — Feedback">
          <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-3.5">
            <StatsCard icon={Package} label="Active listings" value="3" tone="primary" />
            <StatsCard icon={Clock} label="Pending requests" value="2" tone="amber" />
            <StatsCard
              icon={CheckCheck}
              label="Completed exchanges"
              value="14"
              trend={12}
              tone="mint"
            />
            <StatsCard icon={Star} label="Average rating" value="4.9" tone="coral" />
          </div>

          <div className="grid grid-cols-[repeat(auto-fit,minmax(280px,1fr))] items-start gap-3.5">
            <EmptyState
              title="No listings match those filters"
              body="Try widening your category or rating filters, or clear the search box and start fresh."
              action={<Button size="sm">Reset filters</Button>}
            />
            <Card className="flex flex-col gap-3 p-5">
              <Label>Skeleton loading</Label>
              <div className="flex items-center gap-3">
                <Skeleton className="h-10 w-10 rounded-full" />
                <div className="flex flex-1 flex-col gap-2">
                  <Skeleton className="h-3.5 w-2/3" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
              </div>
              <Skeleton className="h-24 w-full rounded-lg" />
              <div className="mt-2 flex items-center gap-2 text-[13px] text-muted">
                <span className="pulse-dot" />
                Live indicator (.pulse-dot)
              </div>
            </Card>
          </div>
        </Section>
      </main>
    </div>
  );
};

export { DesignSystemPage };
