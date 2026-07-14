import { useMutation } from '@tanstack/react-query';
import {
  Flame,
  Heart,
  LayoutDashboard,
  LogOut,
  MessageCircle,
  Shield,
  Sparkles,
} from 'lucide-react';
import { NavLink, useNavigate } from 'react-router';
import { Logo } from '@/components/logo';
import { ThemeToggle } from '@/components/theme-toggle';
import { Button } from '@/components/ui/button';
import { logoutRequest } from '@/features/auth/api';
import { useConversations } from '@/features/chat/api';
import { NotificationBell } from '@/features/notifications/notification-bell';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/stores/auth-store';

const NAV = [
  { to: '/app', label: 'Discover', icon: Flame, end: true },
  { to: '/app/likes', label: 'Likes', icon: Sparkles, end: false },
  { to: '/matches', label: 'Matches', icon: Heart, end: false },
  { to: '/messages', label: 'Messages', icon: MessageCircle, end: false },
  { to: '/app/profile', label: 'Profile', icon: LayoutDashboard, end: false },
];

/** Header for the authenticated app shell (Discover / Matches / Messages / Profile). */
const AppHeader = () => {
  const navigate = useNavigate();
  const isAdmin = useAuthStore((s) => s.user?.role === 'admin');
  const { data: conversations } = useConversations();
  const unread = conversations?.reduce((sum, c) => sum + c.unreadCount, 0) ?? 0;

  // Admins get a moderation link; everyone else never sees it.
  const nav = isAdmin ? [...NAV, { to: '/admin', label: 'Admin', icon: Shield, end: false }] : NAV;

  const logoutMutation = useMutation({
    mutationFn: logoutRequest,
    onSettled: () => void navigate('/', { replace: true }),
  });

  return (
    <header className="nav-blur sticky top-0 z-50 border-b border-border">
      <div className="container-page flex h-14 items-center justify-between gap-4">
        <Logo size={26} />

        <nav className="flex items-center gap-1" aria-label="App">
          {nav.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                cn(
                  'inline-flex items-center gap-1.5 rounded-lg px-3 py-2 font-display text-sm font-semibold no-underline transition-colors',
                  isActive
                    ? 'bg-primary-50 text-primary-700'
                    : 'text-ink-2 hover:bg-surface-2 hover:text-ink',
                )
              }
            >
              <span className="relative">
                <Icon size={15} aria-hidden />
                {to === '/messages' && unread > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-gradient-primary px-1 text-[10px] font-bold text-white">
                    {unread > 9 ? '9+' : unread}
                  </span>
                )}
              </span>
              <span className="hidden sm:inline">{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <NotificationBell />
          <ThemeToggle />
          <Button
            variant="ghost"
            size="sm"
            onClick={() => logoutMutation.mutate()}
            disabled={logoutMutation.isPending}
          >
            <LogOut size={14} aria-hidden />
            <span className="hidden sm:inline">Log out</span>
          </Button>
        </div>
      </div>
    </header>
  );
};

export { AppHeader };
