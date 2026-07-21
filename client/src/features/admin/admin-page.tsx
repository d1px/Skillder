import {
  type AdminListingRow,
  type AdminReportRow,
  type AdminUserRow,
  type ReportStatus,
} from '@skillder/shared';
import {
  Ban,
  CalendarCheck,
  CheckCheck,
  Crown,
  Flag,
  Heart,
  LayoutList,
  RotateCcw,
  Search,
  Star,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { AppHeader } from '@/components/app-header';
import { StatsCard } from '@/components/stats-card';
import { Badge, CategoryBadge, FormatBadge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Segmented } from '@/components/ui/segmented';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuthStore } from '@/stores/auth-store';
import { useThemeStore } from '@/stores/theme-store';
import {
  useAdminListings,
  useAdminReports,
  useAdminStats,
  useAdminUsers,
  useRemoveListing,
  useResolveReport,
  useSetForcedTheme,
  useSuspendUser,
} from './api';

const fmtDate = (iso: string): string =>
  new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <section className="mt-10">
    <h2 className="mb-3 text-sm font-bold tracking-[0.06em] text-muted uppercase">{title}</h2>
    {children}
  </section>
);

const Pager = ({
  page,
  totalPages,
  onPage,
}: {
  page: number;
  totalPages: number;
  onPage: (p: number) => void;
}) => (
  <div className="mt-3 flex items-center justify-between text-sm text-muted">
    <span>
      Page {page} of {totalPages}
    </span>
    <div className="flex gap-2">
      <Button variant="secondary" size="sm" disabled={page <= 1} onClick={() => onPage(page - 1)}>
        Previous
      </Button>
      <Button
        variant="secondary"
        size="sm"
        disabled={page >= totalPages}
        onClick={() => onPage(page + 1)}
      >
        Next
      </Button>
    </div>
  </div>
);

const StatsGrid = () => {
  const { data: stats, isPending } = useAdminStats();

  if (isPending || !stats) {
    return (
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4 lg:grid-cols-7">
        {Array.from({ length: 7 }, (_, i) => (
          <Skeleton key={i} className="h-28 rounded-lg" />
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-4 lg:grid-cols-7">
      <StatsCard
        icon={Users}
        tone="primary"
        label="Total users"
        value={String(stats.users.total)}
      />
      <StatsCard icon={Crown} tone="amber" label="Premium" value={String(stats.users.premium)} />
      <StatsCard icon={Ban} tone="coral" label="Suspended" value={String(stats.users.suspended)} />
      <StatsCard
        icon={LayoutList}
        tone="blue"
        label="Listings"
        value={`${stats.listings.active}/${stats.listings.total}`}
      />
      <StatsCard icon={Heart} tone="coral" label="Matches" value={String(stats.matches)} />
      <StatsCard
        icon={CalendarCheck}
        tone="mint"
        label="Sessions done"
        value={String(stats.sessions.completed)}
      />
      <StatsCard icon={Flag} tone="amber" label="Open reports" value={String(stats.reportsOpen)} />
    </div>
  );
};

const UserRowView = ({ user, meId }: { user: AdminUserRow; meId: string }) => {
  const suspend = useSuspendUser();
  const isSelf = user.id === meId;
  const isAdmin = user.role === 'admin';

  return (
    <tr className="border-t border-border">
      <td className="py-2.5 pr-3">
        <div className="font-semibold text-ink">{user.name}</div>
        <div className="text-xs text-muted">{user.email}</div>
      </td>
      <td className="px-3">
        {isAdmin ? (
          <Badge className="bg-primary-50 text-primary-700">Admin</Badge>
        ) : user.isPremium ? (
          <Badge className="bg-gradient-primary text-white">Premium</Badge>
        ) : (
          <Badge className="bg-surface-2 text-ink-2">Free</Badge>
        )}
      </td>
      <td className="px-3">
        {user.suspended ? (
          <Badge className="bg-error-bg text-error-fg">Suspended</Badge>
        ) : (
          <Badge className="bg-success-bg text-success-fg">Active</Badge>
        )}
      </td>
      <td className="hidden px-3 text-sm text-muted sm:table-cell">
        <span className="inline-flex items-center gap-1">
          <Star size={12} className="text-warning-fg" aria-hidden />
          {user.rating.average.toFixed(1)} ({user.rating.count})
        </span>
      </td>
      <td className="hidden px-3 text-sm text-muted md:table-cell">{fmtDate(user.createdAt)}</td>
      <td className="pl-3 text-right">
        {isSelf || isAdmin ? (
          <span className="text-xs text-muted">·</span>
        ) : user.suspended ? (
          <Button
            variant="secondary"
            size="sm"
            disabled={suspend.isPending}
            onClick={() => suspend.mutate({ id: user.id, suspended: false })}
          >
            <RotateCcw size={13} aria-hidden />
            Reactivate
          </Button>
        ) : (
          <Button
            variant="ghost"
            size="sm"
            className="text-error-fg hover:bg-error-bg"
            disabled={suspend.isPending}
            onClick={() => suspend.mutate({ id: user.id, suspended: true })}
          >
            <Ban size={13} aria-hidden />
            Suspend
          </Button>
        )}
      </td>
    </tr>
  );
};

const UsersTable = () => {
  const meId = useAuthStore((s) => s.user?.id ?? '');
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const { data, isPending } = useAdminUsers(q, page);

  return (
    <Card className="p-4">
      <div className="mb-3 flex items-center gap-2 rounded-lg border border-border bg-surface-2 px-3">
        <Search size={15} className="text-muted" aria-hidden />
        <Input
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setPage(1);
          }}
          placeholder="Search by name or email…"
          className="border-none bg-transparent px-0 focus:border-transparent focus:ring-0"
        />
      </div>

      {isPending || !data ? (
        <Skeleton className="h-64 w-full rounded-lg" />
      ) : data.items.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted">No users match that search.</p>
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="text-xs tracking-wide text-muted uppercase">
                  <th className="pb-1 pr-3 font-semibold">User</th>
                  <th className="px-3 pb-1 font-semibold">Plan</th>
                  <th className="px-3 pb-1 font-semibold">Status</th>
                  <th className="hidden px-3 pb-1 font-semibold sm:table-cell">Rating</th>
                  <th className="hidden px-3 pb-1 font-semibold md:table-cell">Joined</th>
                  <th className="pb-1 pl-3 text-right font-semibold">Action</th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((user) => (
                  <UserRowView key={user.id} user={user} meId={meId} />
                ))}
              </tbody>
            </table>
          </div>
          <Pager page={data.page} totalPages={data.totalPages} onPage={setPage} />
        </>
      )}
    </Card>
  );
};

const ListingRowView = ({ listing }: { listing: AdminListingRow }) => {
  const remove = useRemoveListing();

  return (
    <tr className="border-t border-border">
      <td className="py-2.5 pr-3">
        <div className="font-semibold text-ink">{listing.title}</div>
        <div className="text-xs text-muted">
          {listing.owner.name} · {listing.owner.email}
        </div>
      </td>
      <td className="px-3">
        <CategoryBadge category={listing.category} />
      </td>
      <td className="hidden px-3 sm:table-cell">
        <FormatBadge format={listing.format} />
      </td>
      <td className="px-3">
        {listing.isActive ? (
          <Badge className="bg-success-bg text-success-fg">Active</Badge>
        ) : (
          <Badge className="bg-surface-2 text-ink-2">Paused</Badge>
        )}
      </td>
      <td className="hidden px-3 text-sm text-muted md:table-cell">{fmtDate(listing.createdAt)}</td>
      <td className="pl-3 text-right">
        <Button
          variant="ghost"
          size="sm"
          className="text-error-fg hover:bg-error-bg"
          disabled={remove.isPending}
          onClick={() => {
            if (window.confirm(`Remove "${listing.title}"? This can't be undone.`)) {
              remove.mutate(listing.id);
            }
          }}
        >
          <Trash2 size={13} aria-hidden />
          Remove
        </Button>
      </td>
    </tr>
  );
};

const ListingsTable = () => {
  const [page, setPage] = useState(1);
  const { data, isPending } = useAdminListings(page);

  return (
    <Card className="p-4">
      {isPending || !data ? (
        <Skeleton className="h-64 w-full rounded-lg" />
      ) : data.items.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted">No listings yet.</p>
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="text-xs tracking-wide text-muted uppercase">
                  <th className="pb-1 pr-3 font-semibold">Listing</th>
                  <th className="px-3 pb-1 font-semibold">Category</th>
                  <th className="hidden px-3 pb-1 font-semibold sm:table-cell">Format</th>
                  <th className="px-3 pb-1 font-semibold">Status</th>
                  <th className="hidden px-3 pb-1 font-semibold md:table-cell">Created</th>
                  <th className="pb-1 pl-3 text-right font-semibold">Action</th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((listing) => (
                  <ListingRowView key={listing.id} listing={listing} />
                ))}
              </tbody>
            </table>
          </div>
          <Pager page={data.page} totalPages={data.totalPages} onPage={setPage} />
        </>
      )}
    </Card>
  );
};

const ReportRowView = ({ report }: { report: AdminReportRow }) => {
  const resolve = useResolveReport();
  const open = report.status === 'open';

  return (
    <tr className="border-t border-border align-top">
      <td className="py-2.5 pr-3">
        <div className="font-semibold text-ink">{report.targetLabel}</div>
        <div className="text-xs text-muted capitalize">{report.targetType}</div>
      </td>
      <td className="px-3">
        <Badge className="bg-warning-bg text-warning-fg capitalize">{report.reason}</Badge>
        {report.details && (
          <p className="m-0 mt-1 max-w-[260px] text-xs text-muted">{report.details}</p>
        )}
      </td>
      <td className="hidden px-3 text-sm text-muted sm:table-cell">
        {report.reporter.name}
        <div className="text-xs">{report.reporter.email}</div>
      </td>
      <td className="px-3">
        {open ? (
          <Badge className="bg-error-bg text-error-fg">Open</Badge>
        ) : (
          <Badge className="bg-surface-2 text-ink-2 capitalize">{report.status}</Badge>
        )}
      </td>
      <td className="hidden px-3 text-sm text-muted md:table-cell">{fmtDate(report.createdAt)}</td>
      <td className="pl-3 text-right">
        {open ? (
          <div className="flex justify-end gap-1.5">
            <Button
              variant="secondary"
              size="sm"
              disabled={resolve.isPending}
              onClick={() => resolve.mutate({ id: report.id, status: 'resolved' })}
            >
              <CheckCheck size={13} aria-hidden />
              Resolve
            </Button>
            <Button
              variant="ghost"
              size="sm"
              disabled={resolve.isPending}
              onClick={() => resolve.mutate({ id: report.id, status: 'dismissed' })}
            >
              <X size={13} aria-hidden />
              Dismiss
            </Button>
          </div>
        ) : (
          <span className="text-xs text-muted">·</span>
        )}
      </td>
    </tr>
  );
};

const ReportsTable = () => {
  const [status, setStatus] = useState<ReportStatus | 'all'>('open');
  const [page, setPage] = useState(1);
  const { data, isPending } = useAdminReports(status, page);

  return (
    <Card className="p-4">
      <div className="mb-3 max-w-[360px]">
        <Segmented
          aria-label="Report status filter"
          options={[
            { value: 'open', label: 'Open' },
            { value: 'resolved', label: 'Resolved' },
            { value: 'dismissed', label: 'Dismissed' },
            { value: 'all', label: 'All' },
          ]}
          value={status}
          onChange={(next) => {
            setStatus(next);
            setPage(1);
          }}
        />
      </div>

      {isPending || !data ? (
        <Skeleton className="h-40 w-full rounded-lg" />
      ) : data.items.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted">
          {status === 'open' ? 'No open reports, the queue is clear.' : 'Nothing here.'}
        </p>
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="text-xs tracking-wide text-muted uppercase">
                  <th className="pb-1 pr-3 font-semibold">Target</th>
                  <th className="px-3 pb-1 font-semibold">Reason</th>
                  <th className="hidden px-3 pb-1 font-semibold sm:table-cell">Reported by</th>
                  <th className="px-3 pb-1 font-semibold">Status</th>
                  <th className="hidden px-3 pb-1 font-semibold md:table-cell">Filed</th>
                  <th className="pb-1 pl-3 text-right font-semibold">Action</th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((report) => (
                  <ReportRowView key={report.id} report={report} />
                ))}
              </tbody>
            </table>
          </div>
          <Pager page={data.page} totalPages={data.totalPages} onPage={setPage} />
        </>
      )}
    </Card>
  );
};

/** The moderation console (route: /admin, admins only). */
/**
 * App-wide theme control. Whatever the admin picks here is forced on every
 * user, live, their personal toggle greys out until "Users choose" hands the
 * choice back.
 */
const ThemeControl = () => {
  const forcedTheme = useThemeStore((s) => s.forcedTheme);
  const setForced = useSetForcedTheme();

  const value: 'light' | 'dark' | 'off' = forcedTheme ?? 'off';
  const pick = (next: 'light' | 'dark' | 'off'): void => {
    const forced = next === 'off' ? null : next;
    // Optimistic: the admin sees it flip instantly; the socket confirms for all.
    useThemeStore.getState().setForcedTheme(forced);
    setForced.mutate(forced);
  };

  return (
    <Card className="flex flex-wrap items-center justify-between gap-4 p-5">
      <div className="min-w-0">
        <p className="m-0 text-sm font-semibold text-ink">App theme, for everyone</p>
        <p className="m-0 mt-0.5 text-xs text-muted">
          {forcedTheme
            ? `Every user currently sees the ${forcedTheme} theme. Their own toggle is off.`
            : 'Users pick their own light or dark mode.'}
        </p>
      </div>
      <Segmented
        aria-label="App-wide theme"
        className="w-[260px]"
        options={[
          { value: 'off', label: 'Users choose' },
          { value: 'light', label: 'Light' },
          { value: 'dark', label: 'Dark' },
        ]}
        value={value}
        onChange={pick}
      />
    </Card>
  );
};

const AdminPage = () => (
  <div className="min-h-screen bg-canvas">
    <AppHeader />

    <main className="container-page page-in pt-10 pb-20">
      <h1 className="m-0 mb-6 text-[28px] font-extrabold tracking-[-0.025em] text-ink">
        Admin console
      </h1>

      <StatsGrid />

      <Section title="App theme">
        <ThemeControl />
      </Section>

      <Section title="Reports">
        <ReportsTable />
      </Section>

      <Section title="Users">
        <UsersTable />
      </Section>

      <Section title="Listings">
        <ListingsTable />
      </Section>
    </main>
  </div>
);

export { AdminPage };
