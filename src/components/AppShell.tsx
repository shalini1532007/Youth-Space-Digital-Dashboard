'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  BarChart3,
  BookOpenCheck,
  CalendarDays,
  CheckSquare,
  ClipboardList,
  Compass,
  FileText,
  Home,
  LayoutDashboard,
  Lightbulb,
  LogIn,
  LogOut,
  Megaphone,
  Menu,
  MessageSquareHeart,
  QrCode,
  ShieldCheck,
  Sparkles,
  Users,
  Vote,
  Wrench,
  X,
} from 'lucide-react';
import type { SessionUser } from '@/lib/auth';
import { SIMULATED_BANNER_TEXT } from '@/lib/constants';

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  roles: Array<'public' | 'youth_leader' | 'staff_admin'>;
  group: string;
}

const NAV_ITEMS: NavItem[] = [
  {
    label: 'Home',
    href: '/',
    icon: Home,
    roles: ['public', 'youth_leader', 'staff_admin'],
    group: 'Overview',
  },
  {
    label: 'QR Submission Channel',
    href: '/submit',
    icon: QrCode,
    roles: ['public', 'youth_leader', 'staff_admin'],
    group: '1. Idea & Voice',
  },
  {
    label: 'Ideas and Suggestions',
    href: '/ideas',
    icon: Lightbulb,
    roles: ['public', 'youth_leader', 'staff_admin'],
    group: '1. Idea & Voice',
  },
  {
    label: 'Feedback',
    href: '/feedback',
    icon: MessageSquareHeart,
    roles: ['public', 'youth_leader', 'staff_admin'],
    group: '1. Idea & Voice',
  },
  {
    label: 'Voting',
    href: '/vote',
    icon: Vote,
    roles: ['public', 'youth_leader', 'staff_admin'],
    group: '1. Idea & Voice',
  },
  {
    label: 'Idea-to-Action Tracker',
    href: '/tracker',
    icon: CheckSquare,
    roles: ['public', 'youth_leader', 'staff_admin'],
    group: '2. Idea-to-Action',
  },
  {
    label: 'Activities',
    href: '/activities',
    icon: Sparkles,
    roles: ['public', 'youth_leader', 'staff_admin'],
    group: '3. Space & Rhythm',
  },
  {
    label: 'Events Calendar',
    href: '/events',
    icon: CalendarDays,
    roles: ['public', 'youth_leader', 'staff_admin'],
    group: '3. Space & Rhythm',
  },
  {
    label: 'Clubs and Peer Learning',
    href: '/clubs',
    icon: Users,
    roles: ['public', 'youth_leader', 'staff_admin'],
    group: '3. Space & Rhythm',
  },
  {
    label: 'Space Management',
    href: '/spaces',
    icon: Compass,
    roles: ['public', 'youth_leader', 'staff_admin'],
    group: '3. Space & Rhythm',
  },
  {
    label: 'Space-Change Proposals',
    href: '/proposals',
    icon: Wrench,
    roles: ['public', 'youth_leader', 'staff_admin'],
    group: '3. Space & Rhythm',
  },
  {
    label: 'Shared Responsibilities',
    href: '/responsibilities',
    icon: ClipboardList,
    roles: ['public', 'youth_leader', 'staff_admin'],
    group: '3. Space & Rhythm',
  },
  {
    label: 'Youth Leadership',
    href: '/leadership',
    icon: LayoutDashboard,
    roles: ['youth_leader', 'staff_admin'],
    group: '4. Leadership & Governance',
  },
  {
    label: 'Meetings and Decisions',
    href: '/meetings',
    icon: FileText,
    roles: ['youth_leader', 'staff_admin'],
    group: '4. Leadership & Governance',
  },
  {
    label: 'Youth Space Charter',
    href: '/charter',
    icon: BookOpenCheck,
    roles: ['public', 'youth_leader', 'staff_admin'],
    group: '4. Leadership & Governance',
  },
  {
    label: 'Digital Noticeboard',
    href: '/noticeboard',
    icon: Megaphone,
    roles: ['public', 'youth_leader', 'staff_admin'],
    group: '5. Noticeboard & Stats',
  },
  {
    label: 'Participation Statistics',
    href: '/stats',
    icon: BarChart3,
    roles: ['public', 'youth_leader', 'staff_admin'],
    group: '5. Noticeboard & Stats',
  },
  {
    label: 'Staff Administration',
    href: '/admin',
    icon: ShieldCheck,
    roles: ['staff_admin'],
    group: 'Administration',
  },
  {
    label: 'User Account and Settings',
    href: '/account',
    icon: Users,
    roles: ['youth_leader', 'staff_admin'],
    group: 'Account',
  },
];

export function AppShell({
  user,
  centreName,
  organizationName,
  children,
}: {
  user: SessionUser | null;
  centreName: string;
  organizationName: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const effectiveRole: 'public' | 'youth_leader' | 'staff_admin' = user
    ? user.role
    : 'public';

  const visibleNav = NAV_ITEMS.filter((item) =>
    item.roles.includes(effectiveRole),
  );

  const groups = Array.from(new Set(visibleNav.map((i) => i.group)));

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      router.push('/');
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col overflow-x-hidden">
      {/* Simulated Environment Transparency Banner */}
      <div className="no-print safe-top bg-amber-50 border-b border-amber-200 px-3 py-1.5 text-center text-[11px] sm:text-xs font-medium text-amber-900">
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block h-2 w-2 shrink-0 rounded-full bg-amber-500" />
          {SIMULATED_BANNER_TEXT} — Sample entries are labeled; new submissions save to the live PostgreSQL database.
        </span>
      </div>

      {/* Top Header */}
      <header className="no-print sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-2.5 sm:gap-3 sm:px-4 sm:py-3">
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <Link href="/" className="flex min-w-0 items-center gap-2 sm:gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-600 text-white font-bold shadow-sm">
                YS
              </div>
              <div className="min-w-0">
                <p className="truncate text-xs font-bold leading-tight text-slate-900 sm:text-base">
                  Youth Space Digital Dashboard
                </p>
                <p className="truncate text-[11px] text-slate-500 hidden sm:block">
                  {centreName} · {organizationName}
                </p>
              </div>
            </Link>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <Link
              href="/submit"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-brand-600 px-2.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-brand-700 sm:px-3 sm:text-sm"
            >
              <QrCode className="h-4 w-4" />
              <span className="hidden xs:inline sm:inline">Share Idea</span>
              <span className="xs:hidden sm:hidden">Idea</span>
            </Link>

            {user ? (
              <div className="flex items-center gap-2">
                <Link
                  href={user.role === 'staff_admin' ? '/admin' : '/leadership'}
                  className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100"
                >
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  <span>
                    {user.role === 'staff_admin' ? 'Staff Admin' : 'Youth Leader'}
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={loggingOut}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50"
                >
                  <LogOut className="h-4 w-4" />
                  <span className="hidden sm:inline">
                    {loggingOut ? 'Signing out...' : 'Sign out'}
                  </span>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-1.5">
                <Link
                  href="/leader-login"
                  className="hidden md:inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100"
                >
                  <LogIn className="h-3.5 w-3.5" />
                  <span>Youth Leader</span>
                </Link>
                <Link
                  href="/staff-login"
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-800 hover:bg-slate-100"
                >
                  <ShieldCheck className="h-3.5 w-3.5 text-brand-600" />
                  <span>Sign In</span>
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Content + Sidebar */}
      <div className="mx-auto flex w-full max-w-7xl flex-1 gap-6 px-4 py-6 pb-24 lg:pb-8">
        {/* Desktop Sidebar */}
        <aside className="no-print hidden w-64 shrink-0 lg:block">
          <nav
            aria-label="Dashboard Navigation"
            className="sticky top-20 space-y-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm max-h-[calc(100vh-6rem)] overflow-y-auto"
          >
            {groups.map((group) => (
              <div key={group}>
                <p className="mb-1.5 px-2.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  {group}
                </p>
                <ul className="space-y-0.5">
                  {visibleNav
                    .filter((item) => item.group === group)
                    .map((item) => {
                      const Icon = item.icon;
                      const active =
                        item.href === '/'
                          ? pathname === '/'
                          : pathname.startsWith(item.href);
                      return (
                        <li key={item.href}>
                          <Link
                            href={item.href}
                            className={`flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors ${
                              active
                                ? 'bg-brand-50 text-brand-700'
                                : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                            }`}
                          >
                            <Icon
                              className={`h-4 w-4 shrink-0 ${
                                active ? 'text-brand-600' : 'text-slate-400'
                              }`}
                            />
                            <span className="truncate">{item.label}</span>
                          </Link>
                        </li>
                      );
                    })}
                </ul>
              </div>
            ))}

            {!user && (
              <div className="border-t border-slate-200 pt-3 space-y-1.5">
                <p className="px-2.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Role Portals
                </p>
                <Link
                  href="/leader-login"
                  className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100"
                >
                  <Users className="h-4 w-4 text-brand-600" />
                  Youth Leader Sign-In
                </Link>
                <Link
                  href="/staff-login"
                  className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100"
                >
                  <ShieldCheck className="h-4 w-4 text-brand-600" />
                  Staff Admin Sign-In
                </Link>
              </div>
            )}
          </nav>
        </aside>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="no-print fixed inset-0 z-50 flex lg:hidden">
            <div
              className="fixed inset-0 bg-slate-900/50"
              onClick={() => setMobileMenuOpen(false)}
            />
            <div className="relative z-10 flex w-80 max-w-[85vw] flex-col bg-white p-4 shadow-xl overflow-y-auto">
              <div className="mb-4 flex items-center justify-between border-b border-slate-200 pb-3">
                <div>
                  <p className="font-bold text-slate-900">Dashboard Menu</p>
                  <p className="text-xs text-slate-500">
                    {user
                      ? `${user.displayName} (${user.role === 'staff_admin' ? 'Staff' : 'Youth Leader'})`
                      : 'Public Youth Access (No login needed)'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close navigation menu"
                  className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="space-y-4">
                {groups.map((group) => (
                  <div key={group}>
                    <p className="mb-1 px-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      {group}
                    </p>
                    <ul className="space-y-1">
                      {visibleNav
                        .filter((item) => item.group === group)
                        .map((item) => {
                          const Icon = item.icon;
                          const active =
                            item.href === '/'
                              ? pathname === '/'
                              : pathname.startsWith(item.href);
                          return (
                            <li key={item.href}>
                              <Link
                                href={item.href}
                                onClick={() => setMobileMenuOpen(false)}
                                className={`flex min-h-[44px] items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium ${
                                  active
                                    ? 'bg-brand-50 text-brand-700'
                                    : 'text-slate-700 hover:bg-slate-100'
                                }`}
                              >
                                <Icon className="h-4 w-4 shrink-0" />
                                <span>{item.label}</span>
                              </Link>
                            </li>
                          );
                        })}
                    </ul>
                  </div>
                ))}

                {!user && (
                  <div className="border-t border-slate-200 pt-3 space-y-2">
                    <Link
                      href="/leader-login"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700"
                    >
                      <Users className="h-4 w-4 text-brand-600" />
                      Youth Leader Sign-In
                    </Link>
                    <Link
                      href="/staff-login"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700"
                    >
                      <ShieldCheck className="h-4 w-4 text-brand-600" />
                      Staff Admin Sign-In
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Page Content */}
        <main className="min-w-0 flex-1">{children}</main>
      </div>

      {/* Smartphone Bottom Quick Navigation */}
      <nav
        aria-label="Mobile Quick Navigation"
        className="no-print safe-bottom fixed bottom-0 left-0 right-0 z-30 border-t border-slate-200 bg-white/95 backdrop-blur lg:hidden"
      >
        <div className="grid grid-cols-5 text-[11px] font-medium text-slate-600">
          <Link
            href="/"
            className={`flex flex-col items-center justify-center py-2 ${
              pathname === '/' ? 'text-brand-600' : ''
            }`}
          >
            <Home className="h-4 w-4 mb-0.5" />
            Home
          </Link>
          <Link
            href="/submit"
            className={`flex flex-col items-center justify-center py-2 ${
              pathname.startsWith('/submit') ? 'text-brand-600' : ''
            }`}
          >
            <QrCode className="h-4 w-4 mb-0.5" />
            Submit
          </Link>
          <Link
            href="/vote"
            className={`flex flex-col items-center justify-center py-2 ${
              pathname.startsWith('/vote') ? 'text-brand-600' : ''
            }`}
          >
            <Vote className="h-4 w-4 mb-0.5" />
            Vote
          </Link>
          <Link
            href="/tracker"
            className={`flex flex-col items-center justify-center py-2 ${
              pathname.startsWith('/tracker') ? 'text-brand-600' : ''
            }`}
          >
            <CheckSquare className="h-4 w-4 mb-0.5" />
            Tracker
          </Link>
          <Link
            href="/noticeboard"
            className={`flex flex-col items-center justify-center py-2 ${
              pathname.startsWith('/noticeboard') ? 'text-brand-600' : ''
            }`}
          >
            <Megaphone className="h-4 w-4 mb-0.5" />
            Board
          </Link>
        </div>
      </nav>
    </div>
  );
}
