'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { supabase } from '@/lib/supabaseClient';
import { getDeletedUserEmails, getStoredUsers, setDeletedUserEmails, setStoredUsers } from '@/lib/storage';
import type { User } from '@/lib/types';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { AlertCircle, Loader2, Eye, EyeOff } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

const signupSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  confirmPassword: z.string(),
  department: z.string().min(1, 'Department is required'),
  role: z.enum(['admin', 'user']),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

type SignupSchema = z.infer<typeof signupSchema>;

export default function SignupPage() {
  const router = useRouter();
  const [error, setError] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Check if user is admin
  const currentUserJson = typeof window !== 'undefined' ? localStorage.getItem('currentUser') : null;
  const currentUser = currentUserJson ? JSON.parse(currentUserJson) : null;
  const isAdmin = currentUser?.role === 'admin';

  const form = useForm<SignupSchema>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
      department: '',
      role: 'user',
    },
  });

  const onSubmit = async (data: SignupSchema) => {
    setError('');

    if (!isAdmin) {
      setError('Only administrators can create new users');
      return;
    }

    setIsLoading(true);

    try {
      await new Promise(resolve => setTimeout(resolve, 500));

      // Local fallback users (for when Supabase is unavailable)
      const localUsers = getStoredUsers();
      if (localUsers.some(u => u.email === data.email)) {
        setError('Email already registered');
        return;
      }

      // Try to check existing user in Supabase (best-effort, do not block on error)
      try {
        const { data: existing, error: existingError } = await supabase
          .from('crm_users')
          .select('id')
          .eq('email', data.email)
          .maybeSingle();

        if (existingError) {
          console.warn('Supabase check existing user failed, falling back to local only.', existingError);
        } else if (existing) {
          setError('Email already registered');
          return;
        }
      } catch (supabaseCheckError) {
        console.warn('Supabase check existing user threw, falling back to local only.', supabaseCheckError);
      }

      // Build user object
      const newUser: User = {
        id: crypto.randomUUID(),
        name: data.name,
        email: data.email,
        role: data.role as 'admin' | 'user',
        avatar: data.role === 'admin' ? '👩‍💼' : '👨‍💼',
        phone: '+44-7911-000000',
        department: data.department,
        joinDate: new Date().toISOString().split('T')[0],
      };

      // Try to create user in Supabase (non-fatal if it fails)
      try {
        const { error: insertError } = await supabase.from('crm_users').insert({
          id: newUser.id,
          name: newUser.name,
          email: newUser.email,
          role: newUser.role,
          department: newUser.department,
          phone: newUser.phone,
          join_date: newUser.joinDate,
        });

        if (insertError) {
          console.warn('Supabase insert user failed, keeping user only in local storage.', insertError);
        }
      } catch (supabaseInsertError) {
        console.warn('Supabase insert user threw, keeping user only in local storage.', supabaseInsertError);
      }

      // Always persist locally so the app continues to work even without Supabase
      const allUsers = [...localUsers, newUser];
      setStoredUsers(allUsers);

      // If admin recreates a previously removed user, allow login again.
      const normalizedEmail = newUser.email.toLowerCase();
      const deletedEmails = getDeletedUserEmails().map((e) => e.toLowerCase());
      if (deletedEmails.includes(normalizedEmail)) {
        setDeletedUserEmails(deletedEmails.filter((e) => e !== normalizedEmail));
      }

      // Show success message
      setTimeout(() => {
        alert(`User "${data.name}" (${data.email}) created successfully as ${data.role}!`);
        router.push('/dashboard/admin');
      }, 500);
    } catch (err) {
      setError('Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  if (!isAdmin) {
    return (
      <div className="w-full min-h-screen flex items-center justify-center bg-slate-950">
        <div className="bg-white dark:bg-slate-900 p-8 rounded-lg text-center max-w-md">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Access Denied</h1>
          <p className="text-slate-600 dark:text-slate-400 mb-6">Only administrators can create new users.</p>
          <Link href="/auth/login">
            <Button className="w-full bg-gradient-to-r from-teal-500 to-teal-600">
              Back to Login
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen flex bg-slate-950">
      {/* Left side - Teal background */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-slate-900 via-teal-900 to-slate-900 flex-col justify-center items-center px-12 relative overflow-hidden">
        <div className="absolute top-20 left-10 w-40 h-40 bg-teal-500/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-20 right-10 w-40 h-40 bg-teal-500/10 rounded-full blur-3xl"></div>

        <div className="relative z-10 text-center max-w-md">
          <div className="mb-8 flex justify-center">
            <div className="w-24 h-24 bg-gradient-to-br from-teal-400 to-teal-600 rounded-full flex items-center justify-center text-white shadow-lg">
              <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 12H9m6 0a6 6 0 11-12 0 6 6 0 0112 0z" />
              </svg>
            </div>
          </div>

          <h1 className="text-4xl font-bold text-white mb-4">Create New Team Member</h1>
          <p className="text-teal-100 text-lg mb-4">Admin access required. Add new agents and staff to your call center team.</p>
          <p className="text-teal-300 text-sm">Only administrators can create new user accounts.</p>
        </div>
      </div>

      {/* Right side - Form */}
      <div className="w-full lg:w-1/2 flex flex-col justify-center px-6 sm:px-12 lg:px-16 py-12 bg-white dark:bg-slate-950 overflow-y-auto">
        <div className="max-w-md mx-auto w-full">
          {/* Header */}
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">New User Account</h2>
            <p className="text-slate-600 dark:text-slate-400">Create a new team member account</p>
          </div>

          {/* Error Alert */}
          {error && (
            <Alert variant="destructive" className="mb-6">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {/* Signup Form */}
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-slate-700 dark:text-slate-300 font-medium">Full Name</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="John Doe"
                        disabled={isLoading}
                        className="dark:bg-slate-800"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-slate-700 dark:text-slate-300 font-medium">Email Address</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="john@callcenter.com"
                        type="email"
                        disabled={isLoading}
                        className="dark:bg-slate-800"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="department"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-slate-700 dark:text-slate-300 font-medium">Department</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Sales / Support / Marketing"
                        disabled={isLoading}
                        className="dark:bg-slate-800"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="role"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-slate-700 dark:text-slate-300 font-medium">Role</FormLabel>
                    <FormControl>
                      <select
                        disabled={isLoading}
                        className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-md dark:bg-slate-800 dark:text-white"
                        {...field}
                      >
                        <option value="user">User (Agent)</option>
                        <option value="admin">Admin</option>
                      </select>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-slate-700 dark:text-slate-300 font-medium">Password</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Input
                          placeholder="••••••••"
                          type={showPassword ? 'text' : 'password'}
                          disabled={isLoading}
                          className="dark:bg-slate-800 pr-10"
                          {...field}
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
                        >
                          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="confirmPassword"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-slate-700 dark:text-slate-300 font-medium">Confirm Password</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Input
                          placeholder="••••••••"
                          type={showConfirmPassword ? 'text' : 'password'}
                          disabled={isLoading}
                          className="dark:bg-slate-800 pr-10"
                          {...field}
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
                        >
                          {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button
                type="submit"
                disabled={isLoading}
                className="w-full h-11 bg-gradient-to-r from-teal-500 to-teal-600 hover:from-teal-600 hover:to-teal-700 text-white font-semibold rounded-lg text-base transition-all duration-300 mt-6"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Creating...
                  </>
                ) : (
                  'Create User'
                )}
              </Button>
            </form>
          </Form>

          {/* Footer */}
          <p className="text-center text-sm text-slate-600 dark:text-slate-400 mt-8">
            <Link href="/dashboard/admin" className="text-teal-600 dark:text-teal-400 hover:underline font-semibold">
              Back to Dashboard
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
