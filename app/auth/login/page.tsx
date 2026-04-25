'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema, type LoginSchema } from '@/lib/validators';
import { supabase } from '@/lib/supabaseClient';
import { getDeletedUserEmails, getStoredUsers } from '@/lib/storage';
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

export default function LoginPage() {
  const DEMO_ADMIN_EMAIL = 'sarah@callcenter.com';
  const router = useRouter();
  const [error, setError] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const form = useForm<LoginSchema>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit = async (data: LoginSchema) => {
    setError('');
    setIsLoading(true);

    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      const normalizedEmail = data.email.toLowerCase();
      const deletedEmails = getDeletedUserEmails().map((e) => e.toLowerCase());

      if (deletedEmails.includes(normalizedEmail)) {
        setError('This user has been removed. Please contact your administrator.');
        setIsLoading(false);
        return;
      }

      // Local stored users (created via signup)
      const localUsers = getStoredUsers();
      const localUser = localUsers.find(u => u.email.toLowerCase() === normalizedEmail);

      let user = localUser ?? null;

      // Try Supabase if not found locally
      if (!user) {
        try {
          const { data: dbUser, error: dbError } = await supabase
            .from('crm_users')
            .select('*')
            .eq('email', normalizedEmail)
            .maybeSingle();

          if (!dbError && dbUser) {
            user = {
              id: dbUser.id,
              name: dbUser.name,
              email: dbUser.email,
              role: dbUser.role,
              avatar: dbUser.role === 'admin' ? '👩‍💼' : '👨‍💼',
              phone: dbUser.phone ?? undefined,
              department: dbUser.department ?? undefined,
              joinDate: dbUser.join_date ?? undefined,
            };
          } else if (dbError) {
            console.warn('Supabase login lookup failed, falling back to demo users/local only.', dbError);
          }
        } catch (supabaseLoginError) {
          console.warn('Supabase login lookup threw, falling back to demo users/local only.', supabaseLoginError);
        }
      }

      if (!user) {
        // Keep one fallback demo admin account so admin access is always possible.
        if (normalizedEmail === DEMO_ADMIN_EMAIL) {
          user = {
            id: 'demo-admin-sarah',
            name: 'Sarah Johnson',
            email: DEMO_ADMIN_EMAIL,
            role: 'admin' as const,
            avatar: '👩‍💼',
            phone: '+44-7911-123456',
            department: 'Management',
            joinDate: '2023-01-15',
          };
        }
      }

      if (!user) {
        setError('Invalid email or password');
        setIsLoading(false);
        return;
      }

      localStorage.setItem('currentUser', JSON.stringify(user));

      if (user.role === 'admin') {
        router.push('/dashboard/admin');
      } else {
        router.push('/dashboard/user');
      }
    } catch (err) {
      setError('Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full min-h-screen flex bg-white dark:bg-slate-950">
      {/* Left side - Gradient Teal background with content */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-slate-950 via-teal-900 to-teal-800 flex-col justify-between px-12 py-12 relative overflow-hidden">
        {/* Corner accents */}
        <div className="absolute top-8 left-8 w-20 h-20 border-l-2 border-t-2 border-cyan-400/40 rounded-tl-xl"></div>
        <div className="absolute bottom-8 right-8 w-20 h-20 border-r-2 border-b-2 border-cyan-400/40 rounded-br-xl"></div>

        {/* Spacer for top */}
        <div></div>

        {/* Main content - Center */}
        <div className="relative z-10 flex flex-col items-center justify-center space-y-8">
          {/* Logo */}
          <Image
            src="/images/soft-access-logo.png"
            alt="Soft Access Limited"
            width={280}
            height={280}
            className="object-contain drop-shadow-2xl"
            priority
          />

          {/* Company Name */}
          <h1 className="text-5xl font-bold text-white text-center tracking-wide">
            SOFT ACCESS LIMITED
          </h1>

          {/* Features */}
          <div className="space-y-5 w-full max-w-lg">
            <div className="flex items-center gap-4 text-white/90">
              <div className="w-3 h-3 rounded-full bg-cyan-400 flex-shrink-0"></div>
              <span className="text-lg">Unlimited Contacts & Lead Management</span>
            </div>
            <div className="flex items-center gap-4 text-white/90">
              <div className="w-3 h-3 rounded-full bg-cyan-400 flex-shrink-0"></div>
              <span className="text-lg">Advanced Analytics & Reporting</span>
            </div>
            <div className="flex items-center gap-4 text-white/90">
              <div className="w-3 h-3 rounded-full bg-cyan-400 flex-shrink-0"></div>
              <span className="text-lg">24/7 Customer Support</span>
            </div>
          </div>

          {/* Service tags */}
          <div className="flex gap-3 flex-wrap justify-center mt-4">
            <span className="px-6 py-2 border border-cyan-400/50 rounded-full text-base font-medium text-cyan-300 hover:bg-cyan-400/10 transition-colors">
              Call Centers
            </span>
            <span className="px-6 py-2 border border-cyan-400/50 rounded-full text-base font-medium text-cyan-300 hover:bg-cyan-400/10 transition-colors">
              Web Design
            </span>
            <span className="px-6 py-2 border border-cyan-400/50 rounded-full text-base font-medium text-cyan-300 hover:bg-cyan-400/10 transition-colors">
              Marketing
            </span>
          </div>
        </div>

        {/* Bottom contact info */}
        <div className="relative z-10 space-y-4 mt-4">
          <div className="flex items-center gap-3 text-white/85">
            <svg className="w-5 h-5 text-cyan-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
            </svg>
            <span className="text-base">+44 7446 968920</span>
          </div>
          <div className="flex items-center gap-3 text-white/85">
            <svg className="w-5 h-5 text-cyan-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
            <span className="text-base">taswarnaqvi@gmail.com</span>
          </div>
          <div className="flex items-center gap-3 text-white/85">
            <svg className="w-5 h-5 text-cyan-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <span className="text-base">Bench Work</span>
          </div>
        </div>
      </div>

      {/* Right side - White card with form */}
      <div className="w-full lg:w-1/2 flex flex-col justify-center px-6 sm:px-12 lg:px-16 py-8 sm:py-12 bg-white dark:bg-slate-950">
        <div className="max-w-md mx-auto w-full">
          {/* Mobile Logo */}
          <div className="lg:hidden mb-8 flex items-center justify-center">
            <div className="relative w-40 h-40">
              <Image
                src="/images/soft-access-logo.png"
                alt="Soft Access Limited"
                fill
                className="object-contain"
                priority
              />
            </div>
          </div>

          {/* Header */}
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">Welcome Back</h2>
            <p className="text-slate-600 dark:text-slate-400">Sign in to your CRM account</p>
          </div>

          {/* Error Alert */}
          {error && (
            <Alert variant="destructive" className="mb-6">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {/* Login Form */}
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-slate-700 dark:text-slate-300 font-medium">Email Address</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="ayesha@gmail.co.uk"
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
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <div className="flex items-center justify-between">
                      <FormLabel className="text-slate-700 dark:text-slate-300 font-medium">Password</FormLabel>
                      <Link
                        href="#"
                        className="text-xs text-teal-600 dark:text-teal-400 hover:underline"
                      >
                        Forgot password?
                      </Link>
                    </div>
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

              <Button
                type="submit"
                disabled={isLoading}
                className="w-full h-11 bg-gradient-to-r from-teal-500 to-teal-600 hover:from-teal-600 hover:to-teal-700 text-white font-semibold rounded-lg text-base transition-all duration-300 mt-6"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Signing in...
                  </>
                ) : (
                  <>Sign In →</>
                )}
              </Button>
            </form>
          </Form>

          {/* Credentials info */}
          <div className="mt-8 p-5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg">
            <p className="font-semibold text-slate-900 dark:text-white text-sm mb-3">Account Access:</p>
            <div className="text-sm space-y-2 text-slate-700 dark:text-slate-400">
              <p>Use an account created by your administrator.</p>
            </div>
          </div>

          {/* Footer */}
          <p className="text-center text-sm text-slate-600 dark:text-slate-400 mt-8">
            Don’t have an account?{' '}
            <Link href="#" className="text-teal-600 dark:text-teal-400 hover:underline font-semibold">
              Contact your administrator
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
