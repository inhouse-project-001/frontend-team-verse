import { useRef } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { ChevronDown, Home, LogOut, Menu, Network, Search, Shield, User, Users, X } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Avatar } from '@/components/ui/Avatar';
import { Logo } from '@/components/common/Logo';
import { NAV_ITEMS } from '@/constants/nav';
import { ROUTES } from '@/constants/routes';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useLogoutMutation } from '@/features/auth/services/authApi';
import { NotificationsMenu } from '@/features/notifications/components/NotificationsMenu';
import { useDisclosure } from '@/hooks/useDisclosure';
import { useDismiss } from '@/hooks/useClickOutside';
import { cn } from '@/utils/cn';

const ICONS: Record<string, LucideIcon> = { shield: Shield, home: Home, network: Network, users: Users, user: User };

function UserMenu() {
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();
  const { isOpen, close, toggle } = useDisclosure();
  const ref = useRef<HTMLDivElement>(null);
  useDismiss(ref, isOpen, close);
  const [logout, { isLoading }] = useLogoutMutation();
  if (!user) return null;
  const item =
    'flex w-full items-center gap-2.5 rounded-md px-3 py-2.5 text-left text-body text-ink-secondary transition hover:bg-surface-3 hover:text-ink';
  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={toggle}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        className="flex items-center gap-2.5 rounded-full border border-line bg-surface-2 py-1.5 pl-1.5 pr-3 transition hover:border-line-strong"
      >
        <Avatar name={user.name} src={user.avatarUrl} size="sm" seed={user.id} />
        <span className="hidden text-left leading-tight sm:block">
          <span className="block text-small font-semibold text-ink">{user.name}</span>
          <span className="block text-small capitalize text-ink-muted">{user.role}</span>
        </span>
        <ChevronDown className="h-4 w-4 text-ink-secondary" />
      </button>
      {isOpen && (
        <div role="menu" className="absolute right-0 z-40 mt-2 w-60 animate-pop-in rounded-lg border border-line bg-surface-2 p-2 shadow-card">
          <div className="border-b border-line px-3 pb-2.5 pt-1.5">
            <p className="text-body font-semibold text-ink">{user.name}</p>
            <p className="truncate text-small text-ink-muted">{user.email}</p>
          </div>
          <Link role="menuitem" to={ROUTES.profile} onClick={close} className={cn(item, 'mt-1')}>
            <User className="h-4 w-4" /> My profile
          </Link>
          {isAdmin && (
            <Link role="menuitem" to={ROUTES.admin} onClick={close} className={item}>
              <Shield className="h-4 w-4" /> Admin console
            </Link>
          )}
          <button
            role="menuitem"
            type="button"
            disabled={isLoading}
            onClick={async () => {
              close();
              await logout();
              navigate(ROUTES.login, { replace: true });
            }}
            className={cn(item, 'text-status-rejected hover:text-status-rejected')}
          >
            <LogOut className="h-4 w-4" /> Sign out
          </button>
        </div>
      )}
    </div>
  );
}

export function NavBar() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const mobile = useDisclosure();
  const items = NAV_ITEMS.filter((i) => user && i.roles.includes(user.role));
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-surface/90 backdrop-blur-xl">
      <div className="mx-auto flex h-[76px] max-w-[1200px] items-center justify-between gap-4 px-4 sm:px-6 xl:px-0">
        <Link to={ROUTES.home} aria-label="TeamHub home">
          <Logo />
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-1.5 lg:flex">
          {items.map((i) => {
            const Icon = ICONS[i.icon];
            return (
              <NavLink
                key={i.to}
                to={i.to}
                end={i.end}
                className={({ isActive }) =>
                  cn(
                    'relative flex items-center gap-2 rounded-md border px-4 py-2.5 text-body font-semibold transition',
                    isActive
                      ? 'border-accent-blue/55 bg-accent-blue/15 text-ink shadow-glow-blue'
                      : 'border-transparent text-ink-secondary hover:bg-surface-2 hover:text-ink',
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon className={cn('h-[18px] w-[18px]', isActive && 'text-accent-cyan')} aria-hidden />
                    {i.label}
                    {isActive && (
                      <span
                        aria-hidden
                        className="absolute -bottom-[19px] left-1/2 h-[3px] w-7 -translate-x-1/2 rounded bg-gradient-to-r from-accent-cyan to-accent-purple"
                      />
                    )}
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            aria-label="Search people"
            onClick={() => navigate(ROUTES.hierarchy, { state: { focusSearch: true } })}
            className="flex h-10 w-10 items-center justify-center rounded-md border border-line bg-surface-2 text-ink-secondary transition hover:text-ink"
          >
            <Search className="h-[18px] w-[18px]" />
          </button>
          <NotificationsMenu />
          <UserMenu />
          <button
            type="button"
            aria-label={mobile.isOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobile.isOpen}
            onClick={mobile.toggle}
            className="flex h-10 w-10 items-center justify-center rounded-md border border-line bg-surface-2 text-ink-secondary lg:hidden"
          >
            {mobile.isOpen ? <X className="h-[18px] w-[18px]" /> : <Menu className="h-[18px] w-[18px]" />}
          </button>
        </div>
      </div>

      {mobile.isOpen && (
        <nav aria-label="Mobile" className="border-t border-line bg-surface px-4 pb-4 pt-2 lg:hidden">
          {items.map((i) => {
            const Icon = ICONS[i.icon];
            return (
              <NavLink
                key={i.to}
                to={i.to}
                end={i.end}
                onClick={mobile.close}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 rounded-md px-4 py-3 text-body font-semibold',
                    isActive ? 'bg-accent-blue/15 text-ink' : 'text-ink-secondary hover:bg-surface-2',
                  )
                }
              >
                <Icon className="h-[18px] w-[18px]" aria-hidden />
                {i.label}
              </NavLink>
            );
          })}
        </nav>
      )}
    </header>
  );
}
