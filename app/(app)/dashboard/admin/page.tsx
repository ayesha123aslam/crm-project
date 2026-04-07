'use client';

import Link from 'next/link';
import { MetricCard } from '@/components/metric-card';
import { ChartCard } from '@/components/chart-card';
import { DashboardHeader } from '@/components/dashboard-header';
import { Button } from '@/components/ui/button';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import {
  Users,
  TrendingUp,
  DollarSign,
  Target,
  Zap,
  UserPlus,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { getStoredUsers, getStoredLeads, getStoredCustomers } from '@/lib/storage';
import type { Lead, Customer } from '@/lib/types';

export default function AdminDashboard() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [userCount, setUserCount] = useState<number>(0);

  useEffect(() => {
    const storedLeads = getStoredLeads();
    const storedCustomers = getStoredCustomers();
    const storedUsers = getStoredUsers();
    setLeads(storedLeads);
    setCustomers(storedCustomers);
    setUserCount(storedUsers.length);
  }, []);

  const metrics = useMemo(() => {
    // Only "new" leads are counted as leads in the dashboard
    const totalLeads = leads.filter((l) => l.status === 'new').length;
    const totalCustomers = customers.length;
    const dealsClosed = leads.filter((l) => l.status === 'converted').length;
    const totalRevenue = customers.reduce(
      (sum, c) => sum + (c.amountPaid ?? 0),
      0
    );
    const newLeadsToday = leads.filter((l) => {
      const today = new Date().toISOString().split('T')[0];
      return l.status === 'new' && l.createdAt.startsWith(today);
    }).length;

    return {
      totalUsers: userCount,
      totalLeads,
      convertedClients: dealsClosed,
      totalCustomers,
      totalRevenue,
      newLeadsToday,
    };
  }, [leads, customers, userCount]);

  const revenueData = useMemo(
    () =>
      customers.map((c) => ({
        date: new Date(c.createdAt).toLocaleDateString('en-GB'),
        revenue: c.amountPaid ?? 0,
      })),
    [customers]
  );

  const leadsData = useMemo(
    () => [
      {
        label: 'Leads',
        leads: leads.filter((l) => l.status === 'new').length,
        converted: leads.filter((l) => l.status === 'converted').length,
      },
    ],
    [leads]
  );

  const leaderboard = useMemo(() => {
    const byAgent = new Map<string, number>();
    for (const l of leads) {
      if (l.status !== 'converted') continue;
      if (!l.assignedAgent) continue;
      byAgent.set(l.assignedAgent, (byAgent.get(l.assignedAgent) ?? 0) + 1);
    }

    return [...byAgent.entries()]
      .map(([name, closedDeals]) => ({ name, closedDeals }))
      .sort((a, b) => b.closedDeals - a.closedDeals || a.name.localeCompare(b.name));
  }, [leads]);

  const topAgent = leaderboard[0];
  const conversionRate = useMemo(() => {
    const total = leads.length;
    if (total === 0) return 0;
    return (leads.filter((l) => l.status === 'converted').length / total) * 100;
  }, [leads]);

  return (
    <div className="flex-1 flex flex-col min-h-screen">
      <DashboardHeader
        title="Admin Dashboard"
        subtitle="Soft Access Limited - Complete performance overview & analytics"
      >
        <Link href="/auth/signup">
          <Button className="bg-gradient-to-r from-teal-500 to-teal-600 hover:from-teal-600 hover:to-teal-700 text-white h-11 whitespace-nowrap">
            <UserPlus className="w-4 h-4 mr-2" />
            Add New User
          </Button>
        </Link>
      </DashboardHeader>

      {/* Content */}
      <div className="flex-1 px-6 md:px-8 py-8 space-y-8">
        {/* Overview Cards */}
        <section>
          <h2 className="text-xl font-semibold mb-4">Overview</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <MetricCard
              title="Total Users"
              value={metrics.totalUsers}
              icon={<Users className="w-6 h-6" />}
              change={12}
              gradient="primary"
            />
            <MetricCard
              title="Total Leads"
              value={metrics.totalLeads}
              icon={<Target className="w-6 h-6" />}
              change={8}
              gradient="secondary"
            />
            <MetricCard
              title="Converted"
              value={metrics.convertedClients}
              icon={<TrendingUp className="w-6 h-6" />}
              change={15}
              gradient="accent"
            />
            <MetricCard
              title="Total Revenue"
              value={`£${(metrics.totalRevenue / 1000).toFixed(1)}K`}
              icon={<DollarSign className="w-6 h-6" />}
              change={23}
              gradient="primary"
            />
            <MetricCard
              title="New Leads"
              value={metrics.newLeadsToday}
              icon={<Zap className="w-6 h-6" />}
              change={5}
              gradient="secondary"
            />
          </div>
        </section>

        {/* Charts */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Revenue Chart */}
          <ChartCard title="Revenue Trend" description="Monthly revenue performance">
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" stroke="currentColor" opacity={0.1} />
                <XAxis dataKey="date" stroke="currentColor" opacity={0.5} />
                <YAxis stroke="currentColor" opacity={0.5} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--background))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                  }}
                />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="revenue"
                  stroke="url(#colorRevenue)"
                  strokeWidth={2}
                  dot={{ fill: 'rgb(20, 184, 166)', r: 5 }}
                  activeDot={{ r: 7 }}
                />
              </LineChart>
            </ResponsiveContainer>
            <svg width="0" height="0">
              <defs>
                <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="rgb(20, 184, 166)" stopOpacity={1} />
                  <stop offset="95%" stopColor="rgb(20, 184, 166)" stopOpacity={0.1} />
                </linearGradient>
              </defs>
            </svg>
          </ChartCard>

          {/* Leads Chart */}
          <ChartCard title="Leads vs Conversions" description="Monthly leads and conversion rates">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={leadsData}>
                <CartesianGrid strokeDasharray="3 3" stroke="currentColor" opacity={0.1} />
                <XAxis dataKey="label" stroke="currentColor" opacity={0.5} />
                <YAxis stroke="currentColor" opacity={0.5} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--background))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                  }}
                />
                <Legend />
                <Bar dataKey="leads" fill="rgb(20, 184, 166)" radius={[8, 8, 0, 0]} />
                <Bar dataKey="converted" fill="rgb(6, 182, 212)" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        </section>

        {/* Quick Stats */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-card rounded-lg p-6 border border-border hover:shadow-lg transition-shadow">
            <h3 className="font-semibold mb-3">Top Performing Agent</h3>
            <p className="text-2xl font-bold">{topAgent?.name ?? '—'}</p>
            <p className="text-sm text-muted-foreground">
              {topAgent ? `${topAgent.closedDeals} closed deals` : 'No closed deals yet'}
            </p>
          </div>

          <div className="bg-card rounded-lg p-6 border border-border hover:shadow-lg transition-shadow">
            <h3 className="font-semibold mb-3">This Month’s Target</h3>
            <p className="text-2xl font-bold">85%</p>
            <div className="w-full bg-muted rounded-full h-2 mt-3">
              <div className="bg-gradient-to-r from-teal-500 to-teal-600 h-2 rounded-full w-[85%]"></div>
            </div>
            <p className="text-sm text-muted-foreground mt-2">
              Total revenue so far: £{metrics.totalRevenue.toLocaleString()}
            </p>
          </div>

          <div className="bg-card rounded-lg p-6 border border-border hover:shadow-lg transition-shadow">
            <h3 className="font-semibold mb-3">Conversion Rate</h3>
            <p className="text-2xl font-bold">{conversionRate.toFixed(1)}%</p>
            <p className="text-sm text-muted-foreground">
              {leads.filter((l) => l.status === 'converted').length} closed deals from {leads.length} leads
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
