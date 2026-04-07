'use client';

import { useMemo, useState } from 'react';
import { ChartCard } from '@/components/chart-card';
import { MetricCard } from '@/components/metric-card';
import { UserAvatar } from '@/components/user-avatar';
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
import { DollarSign, TrendingUp } from 'lucide-react';
import { getStoredCustomers, getStoredLeads } from '@/lib/storage';
import type { Customer, Lead } from '@/lib/types';

export default function RevenuePage() {
  const [timePeriod, setTimePeriod] = useState<'weekly' | 'monthly' | 'yearly'>('monthly');

  const customers = useMemo<Customer[]>(() => getStoredCustomers(), []);
  const leads = useMemo<Lead[]>(() => getStoredLeads(), []);

  const chartData = useMemo(
    () =>
      customers.map((c) => ({
        date: new Date(c.createdAt).toLocaleDateString('en-GB'),
        revenue: c.amountPaid ?? 0,
        conversions: c.paymentStatus === 'paid' ? 1 : 0,
      })),
    [customers]
  );

  const totalRevenue = chartData.reduce((sum, item) => sum + item.revenue, 0);
  const avgMonthlyRevenue =
    chartData.length > 0 ? totalRevenue / chartData.length : 0;
  const totalConversions = chartData.reduce((sum, item) => sum + item.conversions, 0);

  return (
    <div className="flex-1 flex flex-col min-h-screen">
      {/* Header */}
      <div className="bg-gradient-to-r from-teal-500/10 to-teal-400/10 dark:from-teal-900/20 dark:to-teal-800/20 border-b border-border">
        <div className="px-6 md:px-8 py-8">
          <h1 className="text-3xl font-bold">Revenue Analytics (GBP)</h1>
          <p className="text-muted-foreground mt-2">Track and analyze your revenue performance in British Pounds</p>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 px-6 md:px-8 py-8 space-y-8">
        {/* Time Period Selector */}
        <div className="flex gap-2">
          {(['weekly', 'monthly', 'yearly'] as const).map((period) => (
            <Button
              key={period}
              variant={timePeriod === period ? 'default' : 'outline'}
                onClick={() => setTimePeriod(period)}
                className={
                  timePeriod === period
                    ? 'bg-gradient-to-r from-teal-500 to-teal-600 text-white'
                    : ''
                }
            >
              {period.charAt(0).toUpperCase() + period.slice(1)}
            </Button>
          ))}
        </div>

        {/* Key Metrics */}
        <section>
          <h2 className="text-xl font-semibold mb-4">Key Metrics</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <MetricCard
              title="Total Revenue"
              value={`£${(totalRevenue / 1000).toFixed(1)}K`}
              icon={<DollarSign className="w-6 h-6" />}
              change={18}
              gradient="primary"
            />
            <MetricCard
              title="Avg Monthly"
              value={`£${(avgMonthlyRevenue / 1000).toFixed(1)}K`}
              icon={<TrendingUp className="w-6 h-6" />}
              change={12}
              gradient="secondary"
            />
            <MetricCard
              title="Total Conversions"
              value={totalConversions}
              icon={<TrendingUp className="w-6 h-6" />}
              change={8}
              gradient="accent"
            />
          </div>
        </section>

        {/* Charts */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Revenue Chart */}
          <ChartCard title="Revenue Trend" description={`${timePeriod.charAt(0).toUpperCase() + timePeriod.slice(1)} revenue`}>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="currentColor" opacity={0.1} />
                <XAxis dataKey="date" stroke="currentColor" opacity={0.5} />
                <YAxis stroke="currentColor" opacity={0.5} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--background))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                  }}
                  formatter={(value) => `£${Number(value).toLocaleString()}`}
                />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="revenue"
                  stroke="rgb(34, 197, 94)"
                  strokeWidth={2}
                  dot={{ fill: 'rgb(34, 197, 94)', r: 5 }}
                  activeDot={{ r: 7 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </ChartCard>

          {/* Conversions Chart */}
          <ChartCard title="Conversions" description={`Conversion rate by ${timePeriod}`}>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData}>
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
                <Bar dataKey="conversions" fill="rgb(59, 130, 246)" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        </section>

        {/* Simple summary based on current data */}
        <section>
          <h2 className="text-xl font-semibold mb-4">Summary</h2>
          <div className="bg-card rounded-lg p-6 border border-border space-y-2 text-sm text-muted-foreground">
            <p>Leads in system: <span className="font-semibold text-foreground">{leads.length}</span></p>
            <p>Customers in system: <span className="font-semibold text-foreground">{customers.length}</span></p>
          </div>
        </section>
      </div>
    </div>
  );
}
