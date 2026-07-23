import {
  type AdminListingRow,
  type AdminReportRow,
  type AdminUserRow,
  type ReportStatus,
} from '@skillder/shared';
import {
  Activity,
  Ban,
  Bell,
  Calendar as CalendarIcon,
  CalendarCheck,
  ChevronDown,
  ChevronRight,
  Coins,
  Crown,
  Eye,
  Flag,
  Globe,
  LayoutDashboard,
  LayoutList,
  LogOut,
  Moon,
  RotateCcw,
  Search,
  Settings,
  ShieldAlert,
  Sparkles,
  Star,
  Sun,
  Trash2,
  Users,
  Zap,
} from 'lucide-react';
import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { AnimatedGradient } from '@/components/animated-gradient';
import { Avatar } from '@/components/ui/avatar';
import { Badge, CategoryBadge, FormatBadge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ParallaxCard, ScrollReveal, TextScramble } from '@/components/ui/gsap';
import { Segmented } from '@/components/ui/segmented';
import { Skeleton } from '@/components/ui/skeleton';
import { logoutRequest } from '@/features/auth/api';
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

/* ------------------------------------------------ SKILLDER EXECUTIVE SIDEBAR --- */

const HORIZON_NAV = [
  { id: 'dashboard', label: 'Main Dashboard', icon: LayoutDashboard, badge: 'PRO' },
  { id: 'users', label: 'User Governance', icon: Users, badge: '33' },
  { id: 'listings', label: 'Skill Marketplace', icon: LayoutList, badge: '12' },
  { id: 'reports', label: 'Safety & Reports Queue', icon: Flag, badge: '2' },
  { id: 'analytics', label: 'Analytics & SLA', icon: Activity },
  { id: 'theme', label: 'System Theme Control', icon: Globe },
];

const HorizonSidebar = ({
  activeTab,
  onTabChange,
}: {
  activeTab: string;
  onTabChange: (id: string) => void;
}) => {
  const navigate = useNavigate();
  const logoutMutation = useMutation({
    mutationFn: logoutRequest,
    onSettled: () => void navigate('/', { replace: true }),
  });

  return (
    <aside className="w-64 shrink-0 hidden lg:flex flex-col justify-between border-r border-white/10 bg-black/60 p-5 backdrop-blur-2xl min-h-screen">
      <div>
        {/* Skillder Executive Brand Header */}
        <div className="mb-8 flex items-center gap-3 px-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-600 via-violet-600 to-purple-500 text-white shadow-lg shadow-indigo-500/30">
            <Sparkles size={20} />
          </div>
          <div>
            <div className="flex items-center gap-1.5 font-display text-lg font-black tracking-tight text-white">
              SKILLDER <span className="text-indigo-400 font-extrabold">PRO</span>
            </div>
            <p className="m-0 text-[10px] font-bold tracking-widest text-slate-400 uppercase">
              Executive Cockpit
            </p>
          </div>
        </div>

        {/* Navigation List */}
        <nav className="flex flex-col gap-1.5">
          {HORIZON_NAV.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onTabChange(item.id)}
                className={`group flex items-center justify-between rounded-xl px-3.5 py-3 text-xs font-bold transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-lg shadow-indigo-600/30'
                    : 'text-slate-400 hover:bg-white/5 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon
                    size={17}
                    className={isActive ? 'text-white' : 'text-slate-400 group-hover:text-white'}
                  />
                  <span>{item.label}</span>
                </div>
                {item.badge && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                      isActive ? 'bg-white/20 text-white' : 'bg-white/10 text-indigo-300'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Horizon Pro Upgrade Status Card & Logout */}
      <div className="space-y-3">
        <div className="rounded-2xl border border-white/10 bg-gradient-to-b from-indigo-900/40 to-slate-900/60 p-4 backdrop-blur-xl">
          <div className="flex items-center gap-2 text-xs font-bold text-indigo-300">
            <Crown size={14} className="text-amber-400" />
            Executive Supervisor Active
          </div>
          <p className="mt-1.5 text-[11px] text-slate-400 leading-relaxed">
            Realtime Socket monitoring, user governance & safety queue resolution enabled.
          </p>
          <div className="mt-3 flex items-center justify-between text-[10px] font-bold text-slate-300 border-t border-white/10 pt-2.5">
            <span>System SLA Guarantee</span>
            <span className="text-emerald-400">99.98% Optimal</span>
          </div>
        </div>

        <button
          disabled={logoutMutation.isPending}
          onClick={() => logoutMutation.mutate()}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-500/20 bg-red-500/10 py-2.5 text-xs font-bold text-red-400 hover:bg-red-500/20 hover:text-red-300 transition-colors"
        >
          <LogOut size={14} />
          {logoutMutation.isPending ? 'Logging out…' : 'Log out'}
        </button>
      </div>
    </aside>
  );
};

/* ------------------------------------------------ HORIZON UI HEADER --- */

const HorizonHeader = ({
  activeTabTitle,
  onTabChange,
}: {
  activeTabTitle: string;
  onTabChange?: (tab: string) => void;
}) => {
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const theme = useThemeStore((s) => s.theme);
  const toggle = useThemeStore((s) => s.toggle);
  const me = useAuthStore((s) => s.user);
  const navigate = useNavigate();

  const logoutMutation = useMutation({
    mutationFn: logoutRequest,
    onSettled: () => void navigate('/', { replace: true }),
  });

  return (
    <header className="sticky top-0 z-40 flex items-center justify-between border-b border-white/10 bg-black/50 px-6 py-4 backdrop-blur-2xl">
      <div>
        <div className="flex items-center gap-1.5 text-xs text-slate-400 font-medium">
          <span>Governance Cockpit</span>
          <ChevronRight size={12} />
          <span>Executive Overview</span>
          <ChevronRight size={12} />
          <span className="text-white font-semibold">{activeTabTitle}</span>
        </div>
        <h1 className="mt-0.5 m-0 font-display text-2xl font-black tracking-tight text-white">
          {activeTabTitle}
        </h1>
      </div>

      <div className="flex items-center gap-3">
        {/* Horizon Search Bar with ⌘K Badge */}
        <div className="relative hidden md:flex items-center">
          <Search size={15} className="absolute left-3.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search users, listings, or logs..."
            className="w-64 rounded-full border border-white/10 bg-white/5 py-2 pl-9 pr-12 text-xs text-white placeholder-slate-400 backdrop-blur-md focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
          <kbd className="absolute right-3 rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-bold text-slate-400">
            ⌘K
          </kbd>
        </div>

        {/* Notifications Dropdown Icon */}
        <button className="relative flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/5 text-slate-300 hover:bg-white/10 transition-colors">
          <Bell size={16} />
          <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-indigo-500 ring-2 ring-black" />
        </button>

        {/* Dark / Light Mode Toggle */}
        <button
          onClick={toggle}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/5 text-slate-300 hover:bg-white/10 transition-colors"
        >
          {theme === 'dark' ? <Sun size={16} className="text-amber-400" /> : <Moon size={16} />}
        </button>

        {/* Admin Avatar Hover Trigger Dropdown */}
        <div
          className="relative py-2"
          onMouseEnter={() => setShowProfileMenu(true)}
          onMouseLeave={() => setShowProfileMenu(false)}
        >
          <button className="flex items-center gap-2.5 pl-2 border-l border-white/10 cursor-pointer text-left bg-transparent border-none">
            <Avatar
              name={me?.name ?? 'Skillder Admin'}
              initials="AD"
              size={38}
              ring
              className="bg-gradient-to-tr from-indigo-600 to-violet-500 shadow-md shadow-indigo-500/30"
            />
            <div className="hidden sm:block text-left">
              <div className="text-xs font-bold text-white leading-tight flex items-center gap-1">
                {me?.name ?? 'Skillder Admin'}
                <ChevronDown
                  size={13}
                  className={`transition-transform duration-200 ${showProfileMenu ? 'rotate-180 text-indigo-400' : 'text-slate-400'}`}
                />
              </div>
              <div className="text-[10px] text-emerald-400 font-semibold flex items-center gap-1 mt-0.5">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Executive Admin
              </div>
            </div>
          </button>

          {/* Floating Executive Profile Hover Dropdown Menu */}
          {showProfileMenu && (
            <div className="absolute right-0 top-full z-50 mt-1 w-80 rounded-2xl border border-white/15 bg-black/90 p-5 shadow-2xl backdrop-blur-2xl transition-all">
              <AnimatedGradient
                colors={['#6E45F2', '#B65EE3', '#FB5E40']}
                speed={0.05}
                blur="heavy"
              />
              <div className="relative z-10 backdrop-blur-sm">
                {/* Profile Header Info */}
                <div className="flex items-center gap-3 border-b border-white/10 pb-4 mb-3">
                  <Avatar
                    name={me?.name ?? 'Skillder Admin'}
                    initials="AD"
                    size={46}
                    ring
                    className="bg-indigo-600 shadow-lg shadow-indigo-600/40"
                  />
                  <div className="min-w-0 flex-1">
                    <h4 className="m-0 truncate font-display text-sm font-black text-white">
                      {me?.name ?? 'Skillder Admin'}
                    </h4>
                    <p className="m-0 truncate text-[11px] text-slate-400">
                      {me?.email ?? 'admin@skillder.io'}
                    </p>
                    <div className="mt-1 flex items-center gap-1.5">
                      <Badge className="bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-[9px] font-extrabold uppercase">
                        Super Admin
                      </Badge>
                      <Badge className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[9px]">
                        99.98% SLA
                      </Badge>
                    </div>
                  </div>
                </div>

                {/* Quick Actions Navigation */}
                <div className="flex flex-col gap-1 text-xs font-semibold">
                  <Link
                    to="/app/profile/edit"
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-slate-300 hover:bg-white/10 hover:text-white transition-colors no-underline"
                  >
                    <Settings size={15} className="text-indigo-400" />
                    <span>Edit Profile & Credentials</span>
                  </Link>

                  <Link
                    to="/app/profile"
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-slate-300 hover:bg-white/10 hover:text-white transition-colors no-underline"
                  >
                    <Eye size={15} className="text-violet-400" />
                    <span>View Public Profile</span>
                  </Link>

                  {onTabChange && (
                    <>
                      <button
                        onClick={() => onTabChange('users')}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-slate-300 hover:bg-white/10 hover:text-white transition-colors text-left border-none bg-transparent cursor-pointer"
                      >
                        <Users size={15} className="text-cyan-400" />
                        <span>User Governance Control</span>
                      </button>

                      <button
                        onClick={() => onTabChange('reports')}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-slate-300 hover:bg-white/10 hover:text-white transition-colors text-left border-none bg-transparent cursor-pointer"
                      >
                        <ShieldAlert size={15} className="text-amber-400" />
                        <span>Safety Moderation Queue</span>
                      </button>
                    </>
                  )}
                </div>

                {/* Theme Toggle & Logout Footer */}
                <div className="mt-4 border-t border-white/10 pt-3 flex flex-col gap-2">
                  <button
                    onClick={toggle}
                    className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-bold text-slate-300 hover:bg-white/10 transition-colors cursor-pointer"
                  >
                    <span className="flex items-center gap-2">
                      {theme === 'dark' ? (
                        <Sun size={14} className="text-amber-400" />
                      ) : (
                        <Moon size={14} />
                      )}
                      System Theme
                    </span>
                    <span className="text-[10px] text-slate-400 capitalize">{theme} mode</span>
                  </button>

                  <button
                    disabled={logoutMutation.isPending}
                    onClick={() => logoutMutation.mutate()}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-500/20 bg-red-500/10 py-2.5 text-xs font-bold text-red-400 hover:bg-red-500/20 hover:text-red-300 transition-colors cursor-pointer"
                  >
                    <LogOut size={14} />
                    {logoutMutation.isPending ? 'Logging out…' : 'Log out'}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

/* ------------------------------------------------ HORIZON UI KPI STAT CARDS --- */

const HorizonStatCards = () => {
  const { data: stats, isPending } = useAdminStats();

  if (isPending || !stats) {
    return (
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
        {Array.from({ length: 6 }, (_, i) => (
          <Skeleton key={i} className="h-28 rounded-2xl" />
        ))}
      </div>
    );
  }

  const kpis = [
    {
      title: 'SESSION VALUE',
      value: '$37.5K',
      growth: '+14.2%',
      isUp: true,
      sub: 'Session trade volume',
      icon: Coins,
      bgColor: 'bg-indigo-500/20 text-indigo-400 border-indigo-500/30',
    },
    {
      title: 'TOTAL MEMBERS',
      value: String(stats.users.total),
      growth: '+8.1%',
      isUp: true,
      sub: `${stats.users.premium} Premium pro members`,
      icon: Users,
      bgColor: 'bg-violet-500/20 text-violet-400 border-violet-500/30',
    },
    {
      title: 'SKILL OFFERS',
      value: String(stats.listings.active),
      growth: '+18.4%',
      isUp: true,
      sub: 'Active marketplace listings',
      icon: Zap,
      bgColor: 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30',
    },
    {
      title: 'ACTIVE TRADES',
      value: `${stats.matches}`,
      growth: '+24.5%',
      isUp: true,
      sub: 'Confirmed skill exchanges',
      icon: CalendarCheck,
      bgColor: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
    },
    {
      title: 'SAFETY QUEUE',
      value: String(stats.reportsOpen),
      growth: '-100% SLA',
      isUp: true,
      sub: 'Open moderation flags',
      icon: ShieldAlert,
      bgColor: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
    },
    {
      title: 'SYSTEM UPTIME',
      value: '99.98%',
      growth: 'Optimal',
      isUp: true,
      sub: 'Realtime Socket Feed',
      icon: Activity,
      bgColor: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
      {kpis.map((kpi) => {
        const Icon = kpi.icon;
        return (
          <ParallaxCard key={kpi.title} tiltAmount={6}>
            <Card className="relative overflow-hidden border border-white/10 bg-black/40 p-4 backdrop-blur-xl transition-all hover:border-white/20">
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border ${kpi.bgColor}`}
                >
                  <Icon size={20} />
                </div>
                <div className="min-w-0 flex-1">
                  <span className="text-[10px] font-extrabold tracking-wider text-slate-400 uppercase truncate block">
                    {kpi.title}
                  </span>
                  <div className="mt-0.5 flex items-baseline gap-1.5">
                    <span className="font-display text-xl font-black text-white">
                      <TextScramble text={kpi.value} duration={1} />
                    </span>
                    <span className="text-[10px] font-bold text-emerald-400">{kpi.growth}</span>
                  </div>
                </div>
              </div>
              <p className="m-0 mt-2 text-[10px] text-slate-400 truncate">{kpi.sub}</p>
            </Card>
          </ParallaxCard>
        );
      })}
    </div>
  );
};

/* ------------------------------------------------ HORIZON UI REVENUE & TRAFFIC WIDGETS --- */

const HorizonRevenueChart = () => {
  const [timeframe, setTimeframe] = useState<'weekly' | 'monthly' | 'yearly'>('weekly');

  return (
    <Card className="relative overflow-hidden border border-white/10 bg-black/40 p-6 backdrop-blur-xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div>
          <span className="text-xs font-bold text-indigo-400 uppercase tracking-widest">
            Weekly Activity & Trade Revenue
          </span>
          <h3 className="m-0 mt-1 font-display text-2xl font-black text-white">$37,540.00</h3>
          <p className="m-0 text-xs text-slate-400">
            Total volume exchanged across peer skill sessions.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Segmented
            aria-label="Timeframe selector"
            options={[
              { value: 'weekly', label: 'Weekly' },
              { value: 'monthly', label: 'Monthly' },
              { value: 'yearly', label: 'Yearly' },
            ]}
            value={timeframe}
            onChange={(val) => setTimeframe(val)}
          />
        </div>
      </div>

      {/* Interactive Bar Visualization Meters */}
      <div className="mt-6 grid grid-cols-7 items-end gap-3 h-44 pt-4 border-b border-white/10 pb-3">
        {[
          { day: 'Mon', h: 65, value: '$4.2k' },
          { day: 'Tue', h: 80, value: '$5.8k' },
          { day: 'Wed', h: 45, value: '$3.1k' },
          { day: 'Thu', h: 90, value: '$7.4k' },
          { day: 'Fri', h: 75, value: '$5.2k' },
          { day: 'Sat', h: 98, value: '$8.9k' },
          { day: 'Sun', h: 55, value: '$3.8k' },
        ].map((bar) => (
          <div key={bar.day} className="flex flex-col items-center gap-2 h-full justify-end group">
            <span className="opacity-0 group-hover:opacity-100 text-[10px] font-extrabold text-indigo-300 transition-opacity">
              {bar.value}
            </span>
            <div className="w-full bg-white/5 rounded-t-lg overflow-hidden h-full flex items-end">
              <div
                className="w-full bg-gradient-to-t from-indigo-600 via-violet-500 to-indigo-400 rounded-t-lg transition-all duration-700 group-hover:from-indigo-500 group-hover:to-cyan-400"
                style={{ height: `${bar.h}%` }}
              />
            </div>
            <span className="text-[11px] font-bold text-slate-400">{bar.day}</span>
          </div>
        ))}
      </div>

      <div className="mt-4 flex items-center justify-between text-xs text-slate-400">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-indigo-500" />
          <span>Active Sessions</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-cyan-400" />
          <span>Completed Trades</span>
        </div>
        <span className="text-emerald-400 font-bold">+18.4% vs last week</span>
      </div>
    </Card>
  );
};

const HorizonTrafficGauge = () => (
  <Card className="relative overflow-hidden border border-white/10 bg-black/40 p-6 backdrop-blur-xl flex flex-col justify-between">
    <div>
      <div className="flex items-center justify-between border-b border-white/10 pb-3">
        <h3 className="m-0 font-display text-base font-black text-white">
          Daily Traffic & Conversion
        </h3>
        <Badge className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px]">
          Live Feed
        </Badge>
      </div>

      {/* Donut Progress Meter */}
      <div className="my-6 flex flex-col items-center justify-center">
        <div className="relative flex h-36 w-36 items-center justify-center rounded-full border-8 border-indigo-600/30 border-t-indigo-500 border-r-violet-500 shadow-2xl">
          <div className="text-center">
            <span className="font-display text-2xl font-black text-white">78.4%</span>
            <span className="block text-[10px] font-bold text-slate-400 uppercase">Conversion</span>
          </div>
        </div>
      </div>
    </div>

    <div className="flex flex-col gap-2 border-t border-white/10 pt-4">
      <div className="flex items-center justify-between text-xs">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-indigo-500" />
          <span className="text-slate-300">Skill Listings Explored</span>
        </div>
        <span className="font-bold text-white">55%</span>
      </div>
      <div className="flex items-center justify-between text-xs">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-violet-400" />
          <span className="text-slate-300">Sessions Scheduled</span>
        </div>
        <span className="font-bold text-white">32%</span>
      </div>
      <div className="flex items-center justify-between text-xs">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
          <span className="text-slate-300">Trade Reviews Completed</span>
        </div>
        <span className="font-bold text-white">13%</span>
      </div>
    </div>
  </Card>
);

/* ------------------------------------------------ HORIZON UI USER GOVERNANCE TABLE --- */

const HorizonUserRow = ({ user, meId }: { user: AdminUserRow; meId: string }) => {
  const suspend = useSuspendUser();
  const isSelf = user.id === meId;
  const isAdmin = user.role === 'admin';

  return (
    <tr className="border-t border-white/10 transition-colors hover:bg-white/5">
      <td className="py-3 pr-3">
        <div className="flex items-center gap-3">
          <Avatar name={user.name} initials="US" size={34} ring />
          <div>
            <div className="font-bold text-white text-xs">{user.name}</div>
            <div className="text-[11px] text-slate-400">{user.email}</div>
          </div>
        </div>
      </td>
      <td className="px-3">
        {isAdmin ? (
          <Badge className="bg-violet-500/20 text-violet-300 border border-violet-500/30 text-[10px]">
            Admin
          </Badge>
        ) : user.isPremium ? (
          <Badge className="bg-gradient-to-r from-amber-500 to-yellow-500 text-black font-extrabold text-[10px]">
            Gold
          </Badge>
        ) : (
          <Badge className="bg-white/10 text-slate-300 text-[10px]">Free</Badge>
        )}
      </td>
      <td className="px-3">
        {user.suspended ? (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-red-400">
            <span className="h-1.5 w-1.5 rounded-full bg-red-400" /> Suspended
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-400">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> Active
          </span>
        )}
      </td>
      <td className="hidden px-3 sm:table-cell">
        <div className="w-24">
          <div className="flex justify-between text-[10px] font-bold text-slate-300 mb-1">
            <span>Progress</span>
            <span>85%</span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
            <div className="h-full rounded-full bg-indigo-500" style={{ width: '85%' }} />
          </div>
        </div>
      </td>
      <td className="hidden px-3 text-xs text-slate-300 md:table-cell">
        <span className="inline-flex items-center gap-1 font-bold">
          <Star size={12} className="text-amber-400 fill-amber-400" />
          {user.rating.average.toFixed(1)}
        </span>
      </td>
      <td className="pl-3 text-right">
        {isSelf || isAdmin ? (
          <span className="text-[11px] text-slate-500">Protected</span>
        ) : user.suspended ? (
          <Button
            variant="secondary"
            size="sm"
            className="text-[11px] h-7 px-2.5"
            disabled={suspend.isPending}
            onClick={() => suspend.mutate({ id: user.id, suspended: false })}
          >
            <RotateCcw size={12} className="mr-1" /> Reactivate
          </Button>
        ) : (
          <Button
            variant="ghost"
            size="sm"
            className="text-[11px] h-7 px-2.5 text-red-400 hover:bg-red-500/20"
            disabled={suspend.isPending}
            onClick={() => suspend.mutate({ id: user.id, suspended: true })}
          >
            <Ban size={12} className="mr-1" /> Suspend
          </Button>
        )}
      </td>
    </tr>
  );
};

const HorizonUsersTable = () => {
  const meId = useAuthStore((s) => s.user?.id ?? '');
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const { data, isPending } = useAdminUsers(q, page);

  return (
    <Card className="relative overflow-hidden border border-white/10 bg-black/40 p-6 backdrop-blur-xl">
      <div className="mb-4 flex items-center justify-between border-b border-white/10 pb-4">
        <div>
          <h3 className="m-0 font-display text-base font-black text-white">
            User Governance Control
          </h3>
          <p className="m-0 text-xs text-slate-400">
            Search and manage platform member privileges.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 w-64">
          <Search size={14} className="text-slate-400" />
          <input
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(1);
            }}
            placeholder="Search by name or email..."
            className="border-none bg-transparent text-xs text-white placeholder-slate-400 focus:outline-none w-full"
          />
        </div>
      </div>

      {isPending || !data ? (
        <Skeleton className="h-64 w-full rounded-xl" />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider border-b border-white/10 pb-2">
                <th className="pb-2 pr-3">User Member</th>
                <th className="px-3 pb-2">Plan</th>
                <th className="px-3 pb-2">Status</th>
                <th className="hidden px-3 pb-2 sm:table-cell">Activity</th>
                <th className="hidden px-3 pb-2 md:table-cell">Rating</th>
                <th className="pb-2 pl-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {data.items.map((user) => (
                <HorizonUserRow key={user.id} user={user} meId={meId} />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
};

/* ------------------------------------------------ MARKETPLACE & SAFETY TABLES --- */

const HorizonListingsTable = () => {
  const [page] = useState(1);
  const { data, isPending } = useAdminListings(page);
  const removeListing = useRemoveListing();

  return (
    <Card className="relative overflow-hidden border border-white/10 bg-black/40 p-6 backdrop-blur-xl">
      <div className="mb-4 flex items-center justify-between border-b border-white/10 pb-4">
        <div>
          <h3 className="m-0 font-display text-base font-black text-white">
            Marketplace Content Governance
          </h3>
          <p className="m-0 text-xs text-slate-400">Audit and moderate active peer skill offers.</p>
        </div>

        <Badge className="bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-[10px]">
          {data ? `${data.total} Total Listings` : 'Loading...'}
        </Badge>
      </div>

      {isPending || !data ? (
        <Skeleton className="h-64 w-full rounded-xl" />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider border-b border-white/10 pb-2">
                <th className="pb-2 pr-3">Listing Title</th>
                <th className="px-3 pb-2">Owner / Teacher</th>
                <th className="px-3 pb-2">Category</th>
                <th className="hidden px-3 pb-2 sm:table-cell">Format</th>
                <th className="pb-2 pl-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {data.items.map((listing: AdminListingRow) => (
                <tr
                  key={listing.id}
                  className="border-t border-white/10 transition-colors hover:bg-white/5"
                >
                  <td className="py-3 pr-3 font-bold text-white max-w-[200px] truncate">
                    {listing.title}
                  </td>
                  <td className="px-3">
                    <div className="flex items-center gap-2">
                      <Avatar name={listing.owner.name} initials="TC" size={26} />
                      <span className="text-slate-300">{listing.owner.name}</span>
                    </div>
                  </td>
                  <td className="px-3">
                    <CategoryBadge category={listing.category} />
                  </td>
                  <td className="hidden px-3 sm:table-cell">
                    <FormatBadge format={listing.format} />
                  </td>
                  <td className="pl-3 text-right">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-[11px] h-7 px-2.5 text-red-400 hover:bg-red-500/20"
                      disabled={removeListing.isPending}
                      onClick={() => removeListing.mutate(listing.id)}
                    >
                      <Trash2 size={12} className="mr-1" /> Remove
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
};

const HorizonReportsTable = () => {
  const [status, setStatus] = useState<ReportStatus>('open');
  const [page] = useState(1);
  const { data, isPending } = useAdminReports(status, page);
  const resolve = useResolveReport();

  return (
    <Card className="relative overflow-hidden border border-white/10 bg-black/40 p-6 backdrop-blur-xl">
      <div className="mb-4 flex items-center justify-between border-b border-white/10 pb-4">
        <div>
          <h3 className="m-0 font-display text-base font-black text-white">
            Safety & Moderation Queue
          </h3>
          <p className="m-0 text-xs text-slate-400">Review reported targets and flag violations.</p>
        </div>

        <Segmented
          aria-label="Report status filter"
          options={[
            { value: 'open', label: 'Open Flags' },
            { value: 'resolved', label: 'Resolved' },
            { value: 'dismissed', label: 'Dismissed' },
          ]}
          value={status}
          onChange={(val) => setStatus(val)}
        />
      </div>

      {isPending || !data ? (
        <Skeleton className="h-64 w-full rounded-xl" />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider border-b border-white/10 pb-2">
                <th className="pb-2 pr-3">Target Flagged</th>
                <th className="px-3 pb-2">Reporter</th>
                <th className="px-3 pb-2">Reason</th>
                <th className="hidden px-3 pb-2 sm:table-cell">Date</th>
                <th className="pb-2 pl-3 text-right">Moderation</th>
              </tr>
            </thead>
            <tbody>
              {data.items.map((rep: AdminReportRow) => (
                <tr
                  key={rep.id}
                  className="border-t border-white/10 transition-colors hover:bg-white/5"
                >
                  <td className="py-3 pr-3">
                    <div>
                      <div className="font-bold text-white flex items-center gap-1.5">
                        <Badge className="bg-white/10 text-[9px] uppercase">{rep.targetType}</Badge>
                        {rep.targetLabel}
                      </div>
                      {rep.details && (
                        <div className="text-[10px] text-slate-400 truncate max-w-[200px]">
                          {rep.details}
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="px-3 text-slate-300">{rep.reporter.name}</td>
                  <td className="px-3 text-amber-300 font-medium max-w-[180px] truncate">
                    {rep.reason}
                  </td>
                  <td className="hidden px-3 text-slate-400 sm:table-cell">
                    {fmtDate(rep.createdAt)}
                  </td>
                  <td className="pl-3 text-right">
                    {rep.status !== 'open' ? (
                      <Badge className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px] uppercase">
                        {rep.status}
                      </Badge>
                    ) : (
                      <div className="flex items-center justify-end gap-1.5">
                        <Button
                          variant="secondary"
                          size="sm"
                          className="text-[11px] h-7 px-2.5"
                          disabled={resolve.isPending}
                          onClick={() => resolve.mutate({ id: rep.id, status: 'dismissed' })}
                        >
                          Dismiss
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-[11px] h-7 px-2.5 text-emerald-400 hover:bg-emerald-500/20"
                          disabled={resolve.isPending}
                          onClick={() => resolve.mutate({ id: rep.id, status: 'resolved' })}
                        >
                          Resolve Flag
                        </Button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
};

/* ------------------------------------------------ SYSTEM THEME CONTROL --- */

const HorizonThemeControl = () => {
  const { data: forcedTheme } = useThemeStore((s) => ({ data: s.forcedTheme }));
  const setForcedTheme = useSetForcedTheme();

  return (
    <Card className="relative overflow-hidden border border-white/10 bg-black/40 p-6 backdrop-blur-xl max-w-xl">
      <h3 className="m-0 font-display text-base font-black text-white mb-1">
        App wide theme control
      </h3>
      <p className="m-0 text-xs text-slate-400 mb-6">
        Override or sync system color scheme across all connected platform devices.
      </p>

      <div className="grid grid-cols-3 gap-3">
        {[
          { key: 'dark', label: 'Force Dark', icon: Moon },
          { key: 'light', label: 'Force Light', icon: Sun },
          { key: null, label: 'User Choice', icon: RotateCcw },
        ].map((item) => {
          const Icon = item.icon;
          const isSelected = forcedTheme === item.key;
          return (
            <button
              key={String(item.key)}
              disabled={setForcedTheme.isPending}
              onClick={() => setForcedTheme.mutate(item.key as 'dark' | 'light' | null)}
              className={`flex flex-col items-center gap-2 rounded-xl border p-4 text-xs font-bold transition-all ${
                isSelected
                  ? 'border-indigo-500 bg-indigo-600/30 text-white shadow-lg shadow-indigo-500/20'
                  : 'border-white/10 bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Icon size={20} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>
    </Card>
  );
};

/* ------------------------------------------------ HORIZON UI MINI WIDGETS --- */

const HorizonCalendarWidget = () => (
  <Card className="relative overflow-hidden border border-white/10 bg-black/40 p-5 backdrop-blur-xl">
    <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-4">
      <div className="flex items-center gap-2 font-display text-sm font-bold text-white">
        <CalendarIcon size={16} className="text-indigo-400" />
        July 2026 Audit Schedule
      </div>
      <span className="text-[10px] font-extrabold text-indigo-400 uppercase">Q3 Cycle</span>
    </div>

    <div className="grid grid-cols-7 gap-1 text-center text-xs font-bold text-slate-400">
      <span>Mo</span>
      <span>Tu</span>
      <span>We</span>
      <span>Th</span>
      <span>Fr</span>
      <span>Sa</span>
      <span>Su</span>
    </div>
    <div className="mt-2 grid grid-cols-7 gap-1 text-center text-xs font-medium text-slate-300">
      {Array.from({ length: 31 }, (_, i) => {
        const day = i + 1;
        const isToday = day === 22;
        return (
          <div
            key={day}
            className={`py-1.5 rounded-lg ${
              isToday
                ? 'bg-indigo-600 text-white font-black shadow-lg shadow-indigo-600/30'
                : 'hover:bg-white/5'
            }`}
          >
            {day}
          </div>
        );
      })}
    </div>
  </Card>
);

const HorizonTeamWidget = () => (
  <Card className="relative overflow-hidden border border-white/10 bg-black/40 p-5 backdrop-blur-xl">
    <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-3">
      <h4 className="m-0 font-display text-xs font-extrabold text-white uppercase tracking-wider">
        Active Security Admins
      </h4>
      <Badge className="bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-[9px]">
        3 Online
      </Badge>
    </div>

    <div className="flex flex-col gap-3">
      {[
        {
          name: 'Antigravity Executive',
          role: 'Super Admin',
          avatar: 'AE',
          color: 'bg-indigo-600',
        },
        { name: 'Alex Rivera', role: 'Security Mod', avatar: 'AR', color: 'bg-violet-600' },
        {
          name: 'Elena Rostova',
          role: 'Compliance Officer',
          avatar: 'ER',
          color: 'bg-emerald-600',
        },
      ].map((admin) => (
        <div key={admin.name} className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Avatar
              name={admin.name}
              initials={admin.avatar}
              size={30}
              ring
              className={admin.color}
            />
            <div>
              <div className="text-xs font-bold text-white">{admin.name}</div>
              <div className="text-[10px] text-slate-400">{admin.role}</div>
            </div>
          </div>
          <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
        </div>
      ))}
    </div>
  </Card>
);

/* ------------------------------------------------ MAIN ADMIN PAGE --- */

export function AdminPage() {
  const [activeTab, setActiveTab] = useState<string>('dashboard');

  const tabTitles: Record<string, string> = {
    dashboard: 'Main Default Dashboard',
    users: 'User Governance & Moderation',
    listings: 'Skill Marketplace Control',
    reports: 'Safety & Report Queue',
    analytics: 'Analytics & System SLA',
    theme: 'Platform Theme Governance',
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-canvas text-white flex">
      <AnimatedGradient
        colors={['#6E45F2', '#34D7A8', '#FB5E40', '#8E6BFF']}
        speed={0.04}
        blur="heavy"
      />

      {/* Horizon UI Left Navigation Sidebar */}
      <HorizonSidebar activeTab={activeTab} onTabChange={setActiveTab} />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <HorizonHeader
          activeTabTitle={tabTitles[activeTab] ?? 'Main Dashboard'}
          onTabChange={setActiveTab}
        />

        <main className="flex-1 p-6 space-y-6 overflow-y-auto">
          {/* Horizon KPI Metric Cards */}
          <HorizonStatCards />

          {activeTab === 'dashboard' && (
            <ScrollReveal animation="slide-up">
              <div className="space-y-6">
                {/* Visualizations Grid */}
                <div className="grid gap-6 lg:grid-cols-3">
                  <div className="lg:col-span-2">
                    <HorizonRevenueChart />
                  </div>
                  <div>
                    <HorizonTrafficGauge />
                  </div>
                </div>

                {/* Tables & Mini Widgets */}
                <div className="grid gap-6 lg:grid-cols-3">
                  <div className="lg:col-span-2">
                    <HorizonUsersTable />
                  </div>
                  <div className="space-y-6">
                    <HorizonCalendarWidget />
                    <HorizonTeamWidget />
                  </div>
                </div>
              </div>
            </ScrollReveal>
          )}

          {activeTab === 'users' && (
            <ScrollReveal animation="slide-up">
              <HorizonUsersTable />
            </ScrollReveal>
          )}

          {activeTab === 'listings' && (
            <ScrollReveal animation="slide-up">
              <HorizonListingsTable />
            </ScrollReveal>
          )}

          {activeTab === 'reports' && (
            <ScrollReveal animation="slide-up">
              <HorizonReportsTable />
            </ScrollReveal>
          )}

          {activeTab === 'analytics' && (
            <ScrollReveal animation="slide-up">
              <div className="grid gap-6 lg:grid-cols-2">
                <HorizonRevenueChart />
                <HorizonTrafficGauge />
              </div>
            </ScrollReveal>
          )}

          {activeTab === 'theme' && (
            <ScrollReveal animation="slide-up">
              <HorizonThemeControl />
            </ScrollReveal>
          )}
        </main>
      </div>
    </div>
  );
}
