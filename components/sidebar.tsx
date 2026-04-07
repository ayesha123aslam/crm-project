'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  Phone,
  MessageSquare,
  DollarSign,
  Settings,
  Users,
  LogOut,
  Menu,
  X,
  Zap,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { type User } from '@/lib/types';
import { UserAvatar } from './user-avatar';
import { ThemeToggle } from './theme-toggle';

interface SidebarProps {
  user?: User;
}

export function Sidebar({ user }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    // Check if mobile
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const isAdmin = user?.role === 'admin';

  const mainMenuItems = [
    {
      label: 'Dashboard',
      href: isAdmin ? '/dashboard/admin' : '/dashboard/user',
      icon: LayoutDashboard,
    },
    {
      label: 'Leads',
      href: '/leads',
      icon: Phone,
    },
    {
      label: 'Conversations',
      href: '/conversations',
      icon: MessageSquare,
    },
    {
      label: 'Pricing',
      href: '/pricing',
      icon: Zap,
    },
    {
      label: 'Revenue',
      href: '/revenue',
      icon: DollarSign,
    },
  ];

  if (isAdmin) {
    mainMenuItems.push({
      label: 'Users',
      href: '/users',
      icon: Users,
    });
  }

  const handleLogout = () => {
    localStorage.removeItem('currentUser');
    router.push('/auth/login');
  };

  const sidebarContent = (
    <>
      {/* Header */}
      <div className="p-6 border-b border-border">
        <Link href={isAdmin ? '/dashboard/admin' : '/dashboard/user'} className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-teal-500 to-teal-600 flex items-center justify-center text-white font-bold">
            CC
          </div>
          <span className="font-bold text-lg hidden sm:inline">CRM</span>
        </Link>
      </div>

      {/* User Info */}
      {user && (
        <div className="p-6 border-b border-border">
          <div className="flex items-center gap-3">
            <UserAvatar name={user.name} avatar={user.avatar} />
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-sm truncate">{user.name}</p>
              <p className="text-xs text-muted-foreground truncate">{user.email}</p>
            </div>
          </div>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-6 px-3 space-y-2">
        {mainMenuItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href || pathname.startsWith(item.href + '/');

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 px-4 py-3 rounded-lg font-medium text-sm transition-all duration-200',
                'hover:bg-gradient-to-r hover:from-teal-500/10 hover:to-teal-600/10',
                isActive && 'bg-gradient-to-r from-teal-500/20 to-teal-600/20 text-primary'
              )}
              onClick={() => isMobile && setIsOpen(false)}
            >
              <Icon className="w-5 h-5 flex-shrink-0" />
              <span className="hidden sm:inline">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="p-6 border-t border-border space-y-3">
        <ThemeToggle />
        <Link
          href="/profile"
          className={cn(
            'flex items-center gap-3 px-4 py-3 rounded-lg font-medium text-sm transition-all duration-200',
            'hover:bg-gradient-to-r hover:from-teal-500/10 hover:to-teal-600/10',
            pathname === '/profile' && 'bg-gradient-to-r from-teal-500/20 to-teal-600/20 text-primary'
          )}
          onClick={() => isMobile && setIsOpen(false)}
        >
          <Settings className="w-5 h-5" />
          <span className="hidden sm:inline">Profile</span>
        </Link>
        <Button
          variant="ghost"
          size="sm"
          className="w-full justify-start px-4"
          onClick={handleLogout}
        >
          <LogOut className="w-5 h-5 mr-3" />
          <span className="hidden sm:inline">Logout</span>
        </Button>
      </div>
    </>
  );

  if (isMobile) {
    return (
      <>
        <Button
          variant="ghost"
          size="sm"
          className="fixed top-4 left-4 z-40 md:hidden"
          onClick={() => setIsOpen(!isOpen)}
        >
          {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </Button>

        {/* Mobile Sidebar */}
        {isOpen && (
          <div className="fixed inset-0 z-30 md:hidden">
            <div
              className="absolute inset-0 bg-black/50"
              onClick={() => setIsOpen(false)}
            ></div>
            <div className="absolute left-0 top-0 h-screen w-64 bg-background border-r border-border overflow-y-auto">
              {sidebarContent}
            </div>
          </div>
        )}
      </>
    );
  }

  // Desktop Sidebar
  return (
    <aside className="hidden md:flex md:flex-col w-64 border-r border-border h-screen sticky top-0">
      {sidebarContent}
    </aside>
  );
}
