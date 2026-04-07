'use client';

import { useEffect, useMemo, useState } from 'react';
import { MetricCard } from '@/components/metric-card';
import { ChartCard } from '@/components/chart-card';
import { DashboardHeader } from '@/components/dashboard-header';
import { UserAvatar } from '@/components/user-avatar';
import { type User } from '@/lib/types';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import {
  TrendingUp,
  DollarSign,
  Phone,
  CheckCircle2,
} from 'lucide-react';
import { getStoredLeads, getStoredCustomers, getStoredConversations } from '@/lib/storage';
import type { Lead, Customer, Conversation } from '@/lib/types';

export default function UserDashboard() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>([]);

  useEffect(() => {
    const user = localStorage.getItem('currentUser');
    if (user) {
      setCurrentUser(JSON.parse(user));
    }
    setLeads(getStoredLeads());
    setCustomers(getStoredCustomers());
    setConversations(getStoredConversations());
  }, []);

  const stats = useMemo(() => {
    const myLeadsAll = leads.filter((l) => {
      if (!currentUser) return true;
      return !l.assignedAgent || l.assignedAgent === currentUser.name;
    });

    const myLeadsNew = myLeadsAll.filter((l) => l.status === 'new');
    const myDealsClosed = myLeadsAll.filter((l) => l.status === 'converted');

    const myCustomers = customers.filter((c) => {
      if (!currentUser) return true;
      return !c.ownerId || c.ownerId === currentUser.id || c.ownerName === currentUser.name;
    });

    const myRevenue = myCustomers.reduce(
      (sum, c) => sum + (c.amountPaid ?? 0),
      0
    );

    const revenueData = myCustomers.map((c) => ({
      date: new Date(c.createdAt).toLocaleDateString('en-GB'),
      revenue: c.amountPaid ?? 0,
    }));

    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    const thisWeekNewLeads = myLeadsNew.filter((l) => new Date(l.createdAt) >= weekAgo).length;
    const thisWeekDealsClosed = myDealsClosed.filter((l) => new Date(l.createdAt) >= weekAgo).length;
    const thisWeekConversations = conversations.filter((c) => {
      if (!currentUser) return true;
      return c.agentId === currentUser.id && new Date(c.timestamp) >= weekAgo;
    }).length;

    // Ranking by total closed deals (converted leads) across all agents
    const byAgent = new Map<string, number>();
    for (const l of leads) {
      if (l.status !== 'converted') continue;
      if (!l.assignedAgent) continue;
      byAgent.set(l.assignedAgent, (byAgent.get(l.assignedAgent) ?? 0) + 1);
    }
    const leaderboard = [...byAgent.entries()]
      .map(([name, closedDeals]) => ({ name, closedDeals }))
      .sort((a, b) => b.closedDeals - a.closedDeals || a.name.localeCompare(b.name));
    const myClosed = currentUser ? (byAgent.get(currentUser.name) ?? 0) : 0;
    const myRank = currentUser
      ? Math.max(1, leaderboard.findIndex((x) => x.name === currentUser.name) + 1 || (leaderboard.length ? leaderboard.length + 1 : 1))
      : 1;

    return {
      myLeads: myLeadsNew.length,
      myCustomers: myCustomers.length,
      myRevenue,
      myDealsClosed: myDealsClosed.length,
      revenueData,
      thisWeekNewLeads,
      thisWeekDealsClosed,
      thisWeekConversations,
      myRank,
      myClosedDeals: myClosed,
    };
  }, [leads, customers, conversations, currentUser]);

  if (!currentUser) {
    return null;
  }

  return (
    <div className="flex-1 flex flex-col min-h-screen">
      <div className="bg-gradient-to-r from-teal-500/10 to-cyan-600/10 dark:from-teal-900/20 dark:to-cyan-900/20 border-b border-slate-200 dark:border-slate-800">
        <div className="px-6 md:px-8 py-8">
          <div className="flex items-center gap-4">
            <UserAvatar name={currentUser.name} avatar={currentUser.avatar} size="lg" />
            <div>
              <h1 className="text-3xl font-bold">Welcome, {currentUser.name}!</h1>
              <p className="text-slate-600 dark:text-slate-400 mt-2">Soft Access Limited - Your personal performance dashboard</p>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 px-6 md:px-8 py-8 space-y-8">
        {/* Performance Cards */}
        <section>
          <h2 className="text-xl font-semibold mb-4">My Performance</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <MetricCard
              title="My Leads"
              value={stats.myLeads}
              icon={<Phone className="w-6 h-6" />}
              change={12}
              gradient="secondary"
            />
            <MetricCard
              title="My Customers"
              value={stats.myCustomers}
              icon={<TrendingUp className="w-6 h-6" />}
              change={25}
              gradient="primary"
            />
            <MetricCard
              title="My Revenue"
              value={`£${(stats.myRevenue / 1000).toFixed(1)}K`}
              icon={<DollarSign className="w-6 h-6" />}
              change={18}
              gradient="accent"
            />
            <MetricCard
              title="Deals Closed"
              value={stats.myDealsClosed}
              icon={<CheckCircle2 className="w-6 h-6" />}
              change={8}
              gradient="secondary"
            />
          </div>
        </section>

        {/* Revenue Chart */}
        <section>
          <ChartCard title="My Revenue Trend" description="Your monthly revenue performance">
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={stats.revenueData}>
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
                  <stop offset="95%" stopColor="rgb(6, 182, 212)" stopOpacity={0.1} />
                </linearGradient>
              </defs>
            </svg>
          </ChartCard>
        </section>

        {/* Quick Stats */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-card rounded-lg p-6 border border-border hover:shadow-lg transition-shadow hover:scale-105">
            <h3 className="font-semibold mb-3">This Week</h3>
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">New Leads</span>
                <span className="font-bold">{stats.thisWeekNewLeads}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Conversations</span>
                <span className="font-bold">{stats.thisWeekConversations}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Revenue</span>
                <span className="font-bold">£{stats.myRevenue.toLocaleString()}</span>
              </div>
            </div>
          </div>

          <div className="bg-card rounded-lg p-6 border border-border hover:shadow-lg transition-shadow hover:scale-105">
            <h3 className="font-semibold mb-3">Team Rank</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm">Your Rank</span>
                <span className="text-2xl font-bold">#{stats.myRank}</span>
              </div>
              <p className="text-xs text-muted-foreground">
                Closed deals: {stats.myClosedDeals}
              </p>
            </div>
          </div>
        </section>

        {/* Recent Activity */}
        <section>
          <h2 className="text-xl font-semibold mb-4">Recommended Actions</h2>
          <div className="bg-card rounded-lg border border-border overflow-hidden">
            <div className="p-6 space-y-4">
              <div className="flex items-start gap-4 pb-4 border-b border-border">
                <div className="w-2 h-2 rounded-full bg-blue-500 mt-2 flex-shrink-0"></div>
                <div>
                  <p className="font-medium">Follow up with Digital Dynamics</p>
                  <p className="text-sm text-muted-foreground">Lead has been in qualified status for 3 days</p>
                </div>
              </div>
              <div className="flex items-start gap-4 pb-4 border-b border-border">
                <div className="w-2 h-2 rounded-full bg-green-500 mt-2 flex-shrink-0"></div>
                <div>
                  <p className="font-medium">Prepare proposal for Tech Startup Inc</p>
                  <p className="text-sm text-muted-foreground">Move to proposal stage after client meeting</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-2 h-2 rounded-full bg-purple-500 mt-2 flex-shrink-0"></div>
                <div>
                  <p className="font-medium">Schedule call with Enterprise Solutions</p>
                  <p className="text-sm text-muted-foreground">Contact status: contacted, awaiting response</p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
