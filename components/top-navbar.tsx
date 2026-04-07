'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { ThemeToggle } from '@/components/theme-toggle';
import { UserAvatar } from '@/components/user-avatar';
import { type User } from '@/lib/types';
import {
  LayoutDashboard,
  Users,
  MessageSquare,
  TrendingUp,
  DollarSign,
  Settings,
  LogOut,
  Menu,
  X,
  Building,
} from 'lucide-react';

interface TopNavbarProps {
  user: User;
}

export function TopNavbar({ user }: TopNavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const isAdmin = user.role === 'admin';

  const handleLogout = () => {
    localStorage.removeItem('currentUser');
    router.push('/auth/login');
  };

  const navItems = [
    {
      label: 'Dashboard',
      href: isAdmin ? '/dashboard/admin' : '/dashboard/user',
      icon: LayoutDashboard,
    },
    {
      label: 'Leads',
      href: '/leads',
      icon: Users,
    },
    {
      label: 'Customers',
      href: '/customers',
      icon: Building,
    },
    {
      label: 'Conversations',
      href: '/conversations',
      icon: MessageSquare,
    },
    ...(isAdmin
      ? [
          { label: 'Users', href: '/users', icon: Users },
          { label: 'Revenue', href: '/revenue', icon: TrendingUp },
        ]
      : []),
    {
      label: 'Pricing',
      href: '/pricing',
      icon: DollarSign,
    },
  ];

  return (
    <>
      {/* Top Navigation Bar */}
      <nav className="sticky top-0 z-50 w-full bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link
              href={isAdmin ? '/dashboard/admin' : '/dashboard/user'}
              className="flex items-center gap-2 font-bold text-lg"
            >
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-teal-500 to-teal-600 flex items-center justify-center text-white font-bold text-sm">
                SAL
              </div>
              <span className="hidden sm:inline bg-gradient-to-r from-teal-600 to-cyan-600 bg-clip-text text-transparent font-bold">
                Soft Access
              </span>
            </Link>

            {/* Desktop Menu */}
            <div className="hidden lg:flex items-center gap-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
                return (
                  <Link key={item.href} href={item.href}>
                    <Button
                      variant="ghost"
                      size="sm"
                      className={`gap-2 ${
                        isActive
                          ? 'bg-teal-500/20 text-teal-600 dark:text-teal-400 font-medium'
                          : 'hover:bg-teal-500/10'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      {item.label}
                    </Button>
                  </Link>
                );
              })}
            </div>

            {/* Right side - Theme toggle and user menu */}
            <div className="flex items-center gap-2 sm:gap-4">
              <ThemeToggle />

              {/* User Menu */}
              <div className="flex items-center gap-2 sm:gap-3 pl-2 sm:pl-4 border-l border-slate-200 dark:border-slate-700">
                <div className="hidden sm:block text-right">
                  <p className="text-sm font-medium">{user.name}</p>
                  <p className="text-xs text-muted-foreground capitalize">{user.role}</p>
                </div>
                <UserAvatar name={user.name} avatar={user.avatar} size="sm" />

                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleLogout}
                  className="gap-2 text-red-600 hover:bg-red-500/10"
                >
                  <LogOut className="w-4 h-4" />
                  <span className="hidden sm:inline">Logout</span>
                </Button>
              </div>

              {/* Mobile menu button */}
              <button
                className="lg:hidden p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              >
                {mobileMenuOpen ? (
                  <X className="w-5 h-5" />
                ) : (
                  <Menu className="w-5 h-5" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900">
            <div className="px-4 py-3 space-y-2">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <button className="w-full flex items-center gap-3 px-4 py-2 rounded-lg text-left transition-colors hover:bg-teal-500/10">
                      <Icon className="w-4 h-4" />
                      <span className={isActive ? 'font-semibold text-teal-600 dark:text-teal-400' : ''}>
                        {item.label}
                      </span>
                    </button>
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </nav>
    </>
  );
}
