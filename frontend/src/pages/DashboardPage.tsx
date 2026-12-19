import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowRight,
  Calculator,
  CheckCircle2,
  Compass,
  Landmark,
  Lightbulb,
  Megaphone,
  MessageSquareHeart,
  Palette,
  ShoppingBag,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { api } from '@/services/api';
import { useApp } from '@/context/AppContext';
import { PageHeader, StatCard } from '@/components/BrandElements';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge, LoadingState } from '@/components/ui/feedback';
import { formatCompactINR, formatINR } from '@/utils';
import type { DashboardData } from '@/types';

export function DashboardPage() {
  const { profile } = useApp();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await api.getDashboard();
        if (active) setData(res);
      } catch {
        if (active) setError('Unable to load dashboard metrics. Please ensure the backend API is running.');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  if (loading) return <LoadingState message="Preparing your founder dashboard..." />;
  if (error || !data) {
    return (
      <Card className="p-8 text-center">
        <p className="text-red-700 font-semibold">{error || 'Dashboard unavailable'}</p>
        <Link to="/onboarding" className="inline-block mt-4">
          <Button>Complete Onboarding</Button>
        </Link>
      </Card>
    );
  }

  const name = data.profile?.name || profile?.name || 'Founder';
  const activeTitle =
    data.selected_idea?.title ||
    data.profile?.active_business_title ||
    'Ready to choose your signature venture';

  const quickActions = [
    { to: '/discover', label: 'Discover Ideas', icon: Lightbulb, desc: 'Match skills to profit' },
    { to: '/business-simulator', label: 'Simulate Profit', icon: Calculator, desc: 'Test break-even math' },
    { to: '/brand-studio', label: 'Brand Studio', icon: Palette, desc: 'Name, palette & story' },
    { to: '/marketing-studio', label: 'Marketing Copy', icon: Megaphone, desc: 'WhatsApp & Instagram' },
    { to: '/mentor', label: 'Sakhi AI Mentor', icon: MessageSquareHeart, desc: 'Ask in EN / HI / MR' },
    { to: '/schemes', label: 'Govt. Schemes', icon: Landmark, desc: 'Mudra & PMEGP loans' },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Founder Command Center"
        title={`Namaste, ${name}`}
        description="Track your startup readiness, simulated margins, launch roadmap, and monthly sales momentum from one calm workspace."
        actions={
          <>
            <Link to="/discover">
              <Button variant="outline">
                <Compass className="h-4 w-4" /> Discover Ideas
              </Button>
            </Link>
            <Link to="/business-simulator">
              <Button>
                <Sparkles className="h-4 w-4" /> Run Simulator
              </Button>
            </Link>
          </>
        }
      />

      {/* Active Business Hero Banner */}
      <div className="rounded-3xl bg-forest-gradient p-6 sm:p-8 text-ivory shadow-elevated relative overflow-hidden">
        <div className="absolute -right-12 -top-12 h-52 w-52 rounded-full bg-gold/15 blur-2xl" />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <Badge variant="gold">Active Venture Focus</Badge>
            <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-ivory">
              {activeTitle}
            </h2>
            <p className="text-sm text-ivory/80 leading-relaxed">
              {data.selected_idea
                ? data.selected_idea.summary
                : 'Complete onboarding or pick an AI-matched idea in Idea Discovery to unlock tailored milestones and simulations.'}
            </p>
          </div>
          <div className="flex flex-col sm:flex-row lg:flex-col gap-2.5 shrink-0">
            <Link to="/roadmap">
              <Button variant="gold" className="w-full">
                View 90-Day Roadmap <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <div className="rounded-2xl bg-white/10 px-4 py-2.5 text-center">
              <p className="text-[11px] uppercase tracking-wider text-gold-light">Roadmap Progress</p>
              <p className="font-bold text-lg text-ivory">{data.roadmap_summary.progress_pct}% Complete</p>
            </div>
          </div>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Cumulative Revenue"
          value={formatCompactINR(data.financial_summary.total_revenue)}
          hint={`Latest month: ${formatINR(data.financial_summary.latest_month_revenue)}`}
          icon={<TrendingUp className="h-5 w-5" />}
          accent="forest"
        />
        <StatCard
          label="Net Profit Tracked"
          value={formatCompactINR(data.financial_summary.total_profit)}
          hint="Across tracked months"
          icon={<Sparkles className="h-5 w-5" />}
          accent="gold"
        />
        <StatCard
          label="Total Orders"
          value={data.financial_summary.total_orders}
          hint={`${data.ideas_count} saved business ideas`}
          icon={<ShoppingBag className="h-5 w-5" />}
          accent="terracotta"
        />
        <StatCard
          label="Tasks Completed"
          value={`${data.roadmap_summary.done}/${data.roadmap_summary.total}`}
          hint={`${data.roadmap_summary.in_progress} currently in progress`}
          icon={<CheckCircle2 className="h-5 w-5" />}
          accent="sage"
        />
      </div>

      {/* Chart + Next Milestones */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader className="flex flex-row items-center justify-between gap-4">
            <div>
              <CardTitle>Revenue & Expense Trajectory</CardTitle>
              <CardDescription>Live figures synced from your Growth Tracker</CardDescription>
            </div>
            <Link to="/growth">
              <Button variant="ghost" size="sm">
                Update <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent className="h-[290px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.growth_series} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#164B35" stopOpacity={0.32} />
                    <stop offset="95%" stopColor="#164B35" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="expGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#C77B58" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#C77B58" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#dce9dc" />
                <XAxis dataKey="month_label" tick={{ fill: '#252C27', fontSize: 12 }} />
                <YAxis tickFormatter={(v) => `₹${Math.round(v / 1000)}k`} tick={{ fill: '#252C27', fontSize: 12 }} />
                <Tooltip
                  formatter={(value: number) => formatINR(value)}
                  contentStyle={{
                    borderRadius: '14px',
                    border: '1px solid #dce9dc',
                    backgroundColor: '#fff9ef',
                  }}
                />
                <Area type="monotone" dataKey="revenue" name="Revenue" stroke="#164B35" strokeWidth={2.5} fill="url(#revGrad)" />
                <Area type="monotone" dataKey="expenses" name="Expenses" stroke="#C77B58" strokeWidth={2} fill="url(#expGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader className="flex flex-row items-center justify-between gap-2">
            <div>
              <CardTitle>Next Priority Steps</CardTitle>
              <CardDescription>Upcoming milestones from your launch plan</CardDescription>
            </div>
            <Link to="/roadmap">
              <Button variant="ghost" size="sm">All</Button>
            </Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {data.next_tasks.length === 0 ? (
              <p className="text-sm text-charcoal/70 py-8 text-center">
                All tasks completed! Add a new growth milestone in Roadmap.
              </p>
            ) : (
              data.next_tasks.map((task) => (
                <div
                  key={task.id}
                  className="rounded-2xl border border-forest-100 bg-ivory/70 p-3.5 hover:border-forest-300 transition-colors"
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-forest-700">
                      {task.week_label}
                    </span>
                    <Badge variant={task.status === 'in_progress' ? 'gold' : 'default'}>
                      {task.status === 'in_progress' ? 'In Progress' : 'Up Next'}
                    </Badge>
                  </div>
                  <p className="text-sm font-semibold text-forest-800">{task.title}</p>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      {/* Quick Studio Grid */}
      <div>
        <h3 className="font-editorial text-xl font-semibold text-forest-800 mb-4">Quick Studio Launchpad</h3>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {quickActions.map(({ to, label, icon: Icon, desc }) => (
            <Link key={to} to={to} className="surface-card-hover p-4 flex items-center gap-4 group">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sage/80 text-forest-800 group-hover:bg-forest-600 group-hover:text-gold transition-colors shrink-0">
                <Icon className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <p className="font-bold text-forest-800 text-sm">{label}</p>
                <p className="text-xs text-charcoal/65 mt-0.5">{desc}</p>
              </div>
              <ArrowRight className="h-4 w-4 text-forest-600 ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
