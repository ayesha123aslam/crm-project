'use client';

import Link from 'next/link';
import { UserAvatar } from '@/components/user-avatar';
import { UserDetailsModal } from '@/components/modals/user-details-modal';
import { DashboardHeader } from '@/components/dashboard-header';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Search, Filter, Plus, Phone, Calendar } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';
import { getDeletedUserEmails, getStoredUsers, setDeletedUserEmails, setStoredUsers } from '@/lib/storage';
import type { User } from '@/lib/types';
import { mockUsers } from '@/lib/mock-data';

const roleColors = {
  admin: 'bg-purple-100 dark:bg-purple-900/30 text-purple-800 dark:text-purple-200',
  user: 'bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-200',
};
const DEMO_ADMIN_EMAIL = 'sarah@callcenter.com';
const MOCK_EMAILS = new Set(
  mockUsers
    .map((u) => u.email.toLowerCase())
    .filter((email) => email !== DEMO_ADMIN_EMAIL)
);

export default function UsersPage() {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [users, setUsers] = useState<User[]>([]);

  useEffect(() => {
    const load = async () => {
      const currentUserJson = typeof window !== 'undefined' ? localStorage.getItem('currentUser') : null;
      const currentUser = currentUserJson ? JSON.parse(currentUserJson) : null;
      if (!currentUser || currentUser.role !== 'admin') {
        router.push('/dashboard/user');
        return;
      }

      const deletedEmails = new Set(getDeletedUserEmails().map((e) => e.toLowerCase()));
      const storedUsers = getStoredUsers();
      const localUsers = storedUsers.filter((u) => !deletedEmails.has(u.email.toLowerCase()));

      // Keep local-created users in sync to Supabase without deleting anything automatically.
      const { data: existingUserRows, error: existingUsersError } = await supabase
        .from('crm_users')
        .select('email');

      if (!existingUsersError) {
        const existingEmails = new Set(
          (existingUserRows ?? []).map((row: any) => String(row.email).toLowerCase())
        );

        const usersToInsert = localUsers
          .filter((u) => !MOCK_EMAILS.has(u.email.toLowerCase()))
          .filter((u) => !existingEmails.has(u.email.toLowerCase()))
          .map((u) => ({
            name: u.name,
            email: u.email,
            role: u.role,
            department: u.department ?? null,
            phone: u.phone ?? null,
            join_date: u.joinDate ?? null,
          }));

        if (usersToInsert.length > 0) {
          const { error: syncError } = await supabase.from('crm_users').insert(usersToInsert);
          if (syncError) {
            console.warn('Supabase user sync failed, continuing with existing data.', syncError);
          }
        }
      } else {
        console.warn('Supabase existing users fetch failed, skipping local sync.', existingUsersError);
      }

      // Start with locally stored users
      setUsers(localUsers.filter((u) => !MOCK_EMAILS.has(u.email.toLowerCase())));

      // Try to refresh from Supabase; if it fails, we keep local users
      try {
        const { data, error } = await supabase
          .from('crm_users')
          .select('*')
          .order('join_date', { ascending: false });

        if (!error && data) {
          const mapped: User[] = data.map((u: any) => ({
            id: u.id,
            name: u.name,
            email: u.email,
            role: u.role,
            avatar: u.role === 'admin' ? '👩‍💼' : '👨‍💼',
            phone: u.phone ?? undefined,
            department: u.department ?? undefined,
            joinDate: u.join_date ?? undefined,
          })).filter(
            (u) =>
              !deletedEmails.has(u.email.toLowerCase()) &&
              !MOCK_EMAILS.has(u.email.toLowerCase())
          );

          // Safe merge so local users are never lost if Supabase returns empty/partial.
          const byEmail = new Map<string, User>();
          localUsers
            .filter((u) => !MOCK_EMAILS.has(u.email.toLowerCase()))
            .forEach((u) => byEmail.set(u.email.toLowerCase(), u));
          mapped.forEach((u) => {
            const key = u.email.toLowerCase();
            byEmail.set(key, { ...byEmail.get(key), ...u });
          });
          const mergedUsers = [...byEmail.values()];
          setUsers(mergedUsers);
          setStoredUsers(mergedUsers);
        } else if (error) {
          console.warn('Supabase load users failed, showing local users instead.', error);
        }
      } catch (supabaseLoadError) {
        console.warn('Supabase load users threw, showing local users instead.', supabaseLoadError);
      }
    };

    load();
  }, [router]);

  const filteredUsers = users.filter((user) => {
    const matchesSearch =
      user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = roleFilter === 'all' || user.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  const handleViewDetails = (user: User) => {
    setSelectedUser(user);
    setIsModalOpen(true);
  };

  const handleDeleteUser = (userId: string) => {
    const toDelete = users.find((u) => u.id === userId);
    if (!toDelete) return;
    const deletedEmail = toDelete.email.toLowerCase();

    const deletedEmails = getDeletedUserEmails().map((e) => e.toLowerCase());
    if (!deletedEmails.includes(deletedEmail)) {
      setDeletedUserEmails([...deletedEmails, deletedEmail]);
    }

    setUsers((prev) => {
      const next = prev.filter((u) => u.id !== userId);
      setStoredUsers(next);
      return next;
    });

    // Best-effort delete in Supabase; ignore errors so UI stays clean
    supabase
      .from('crm_users')
      .delete()
      .eq('id', userId)
      .then(({ error }) => {
        if (error) {
          console.warn('Supabase delete user failed, user removed locally only.', error);
        }
      })
      .catch((supabaseDeleteError) => {
        console.warn('Supabase delete user threw, user removed locally only.', supabaseDeleteError);
      });
  };

  return (
    <div className="flex-1 flex flex-col min-h-screen">
      <DashboardHeader
        title="User Management"
        subtitle="Manage team members, assign roles, and track performance"
      >
        <Link href="/auth/signup">
          <Button className="bg-gradient-to-r from-teal-500 to-teal-600 hover:from-teal-600 hover:to-teal-700 text-white h-11 whitespace-nowrap">
            <Plus className="w-4 h-4 mr-2" />
            Add New User
          </Button>
        </Link>
      </DashboardHeader>

      {/* Content */}
      <div className="flex-1 px-6 md:px-8 py-8">
        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search users..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={roleFilter} onValueChange={setRoleFilter}>
            <SelectTrigger className="w-full sm:w-40">
              <Filter className="w-4 h-4 mr-2" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Roles</SelectItem>
              <SelectItem value="admin">Admin</SelectItem>
              <SelectItem value="user">Team Member</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Users Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredUsers.map((user) => (
            <Card
              key={user.id}
              className="p-6 hover:shadow-xl hover:scale-[1.02] transition-all duration-300 cursor-pointer border-border hover:border-teal-400/70 bg-card/95"
              onClick={() => handleViewDetails(user)}
            >
              <div className="space-y-4">
                {/* Header */}
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3 flex-1">
                    <UserAvatar name={user.name} avatar={user.avatar} size="lg" />
                    <div className="min-w-0 flex-1">
                      <h3 className="font-semibold">{user.name}</h3>
                      <p className="text-sm text-muted-foreground truncate">{user.email}</p>
                    </div>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${
                      roleColors[user.role as keyof typeof roleColors]
                    }`}
                  >
                    {user.role === 'admin' ? 'Admin' : 'Member'}
                  </span>
                </div>

                {/* Details */}
                <div className="space-y-2 text-sm border-t border-border pt-4">
                  {user.phone && (
                    <div className="flex items-center gap-2">
                      <Phone className="w-4 h-4 text-muted-foreground" />
                      <span>{user.phone}</span>
                    </div>
                  )}
                  {user.department && (
                    <div className="flex items-center gap-2">
                      <span className="text-muted-foreground">Department:</span>
                      <span>{user.department}</span>
                    </div>
                  )}
                  {user.joinDate && (
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-muted-foreground" />
                      <span>Joined {new Date(user.joinDate).toLocaleDateString()}</span>
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="grid grid-cols-2 gap-2 pt-4 border-t border-border">
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleViewDetails(user);
                    }}
                    className="hover:bg-teal-50 dark:hover:bg-teal-950 border-teal-200 dark:border-teal-800"
                  >
                    View Details
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteUser(user.id);
                    }}
                    className="hover:bg-red-50 dark:hover:bg-red-950"
                  >
                    Remove
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>

        {filteredUsers.length === 0 && (
          <div className="text-center py-14 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/30">
            <p className="text-muted-foreground font-medium">No users found.</p>
            <p className="text-xs text-muted-foreground mt-1">Try adjusting your filters or add a new user.</p>
          </div>
        )}
      </div>

      <UserDetailsModal
        user={selectedUser}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onDelete={handleDeleteUser}
      />
    </div>
  );
}
