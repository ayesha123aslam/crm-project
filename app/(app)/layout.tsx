'use client';

import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { TopNavbar } from '@/components/top-navbar';
import { type User } from '@/lib/types';
import { migrateLocalDataToSupabase } from '@/lib/supabase-migration';

export default function AppLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<User | undefined>();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem('currentUser');
    if (!storedUser) {
      router.push('/auth/login');
      return;
    }

    try {
      const userData = JSON.parse(storedUser);
      setUser(userData);
      // Run one-time background migration so existing local data appears in Supabase tables.
      void migrateLocalDataToSupabase();
    } catch (err) {
      router.push('/auth/login');
    } finally {
      setIsLoading(false);
    }
  }, [router]);

  useEffect(() => {
    if (!user) return;
    if (user.role === 'admin') return;

    const isAdminOnlyRoute =
      pathname.startsWith('/users') ||
      pathname.startsWith('/revenue') ||
      pathname.startsWith('/dashboard/admin');

    if (isAdminOnlyRoute) {
      router.push('/dashboard/user');
    }
  }, [user, pathname, router]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="w-12 h-12 rounded-full border-4 border-muted border-t-primary animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="flex flex-col h-screen bg-background">
      <TopNavbar user={user} />
      <main className="flex-1 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}
