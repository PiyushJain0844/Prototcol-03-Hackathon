import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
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
  Plus,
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
import type { DashboardData, MentorContext, OpportunityItem } from '@/types';

function getGreeting(): string {
  const hr = new Date().getHours();
  if (hr < 12) return 'Good morning';
  if (hr < 17) return 'Good afternoon';
  return 'Good evening';
}

export function DashboardPage() {
  const { profile, language } = useApp();
  const [data, setData] = useState<DashboardData | null>(null);
  const [topOpps, setTopOpps] = useState<OpportunityItem[]>([]);
  const [mentorCtx, setMentorCtx] = useState<MentorContext | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [res, opps, ctx] = await Promise.all([
          api.getDashboard(),
          api.listOpportunities().catch(() => []),
          api.getMentorContext(language).catch(() => null),
        ]);
        if (!active) return;
        setData(res);
        setTopOpps(opps.slice(0, 3));
        setMentorCtx(ctx);
      } catch {
        if (active) setError('Unable to load dashboard metrics. Please ensure the backend API is running.');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [language]);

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
    data.active_business_title ||
    data.selected_idea?.title ||
    data.profile?.active_business_title ||
    topOpps[0]?.business_name ||
    'Ready to choose your signature venture';

  const hasActual = Boolean(data.financial_summary.has_actual_records);

  const quickActions = [
    { to: '/discover', label: 'Discover Ideas', icon: Lightbulb, desc: 'Match skills to profit' },
    { to: '/business-simulator', label: 'Simulate Profit', icon: Calculator, desc: 'Test break-even math' },
    { to: '/brand-studio', label: 'Brand Studio', icon: Palette, desc: 'Name, palette & logos' },
    { to: '/marketing-studio', label: 'Marketing Copy', icon: Megaphone, desc: 'WhatsApp & Instagram' },
    { to: '/mentor', label: 'Sakhi AI Mentor', icon: MessageSquareHeart, desc: 'Voice & EN / HI / MR' },
    { to: '/schemes', label: 'Govt. Schemes', icon: Landmark, desc: 'Official portals' },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Founder Command Center"
        title={`${getGreeting()}, ${name}`}
        description="Your real saved progress across opportunities, financial models, launch tasks, actual sales records, and Sakhi AI guidance."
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

      {/* Active Venture + Animated Business Progress Banner */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="rounded-3xl bg-forest-gradient p-6 sm:p-8 text-ivory shadow-elevated relative overflow-hidden"
      >
        <div className="absolute -right-12 -top-12 h-56 w-56 rounded-full bg-gold/15 blur-2xl pointer-events-none" />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <Badge variant="gold">Current Business Focus</Badge>
            <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-ivory">
              {activeTitle}
            </h2>
            <p className="text-sm text-ivory/80 leading-relaxed">
              {data.selected_idea?.summary ||
                topOpps[0]?.business_description ||
                'Complete onboarding or discover your top business opportunity to unlock a tailored 30-day launch plan.'}
            </p>
            <div className="pt-1 space-y-1.5 max-w-md">
              <div className="flex justify-between text-xs font-semibold text-gold-light">
                <span>Launch Roadmap Progress</span>
                <span>{data.roadmap_summary.progress_pct}% Complete</span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-white/15 overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${data.roadmap_summary.progress_pct}%` }}
                  transition={{ duration: 0.9, ease: 'easeOut' }}
                  className="h-full rounded-full bg-gold"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col gap-2.5 shrink-0">
            <Link to="/roadmap">
              <Button variant="gold" className="w-full">
                Continue 30-Day Plan <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link to="/mentor">
              <Button
                variant="outline"
                className="w-full bg-white/10 text-ivory border-white/25 hover:bg-white/20"
              >
                <MessageSquareHeart className="h-4 w-4" /> Ask Sakhi AI
              </Button>
            </Link>
          </div>
        </div>
      </motion.div>

      {/* Real Saved Workspace Metrics (No fabricated revenue/orders!) */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            label: 'Business Ideas Discovered',
            value: data.ideas_count,
            hint: `${data.brands_count} brand kit(s) created`,
            icon: <Lightbulb className="h-5 w-5" />,
            accent: 'forest' as const,
          },
          {
            label: 'Financial Models Created',
            value: data.simulations_count,
            hint: `${data.campaigns_count} marketing draft(s)`,
            icon: <Calculator className="h-5 w-5" />,
            accent: 'gold' as const,
          },
          {
            label: 'Launch Roadmap Progress',
            value: `${data.roadmap_summary.progress_pct}%`,
            hint: `${data.roadmap_summary.in_progress} currently in progress`,
            icon: <TrendingUp className="h-5 w-5" />,
            accent: 'terracotta' as const,
          },
          {
            label: 'Tasks Completed',
            value: `${data.roadmap_summary.done}/${data.roadmap_summary.total}`,
            hint: 'Saved in your database',
            icon: <CheckCircle2 className="h-5 w-5" />,
            accent: 'sage' as const,
          },
        ].map((card, i) => (
          <motion.div
            key={card.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: i * 0.06 }}
          >
            <StatCard {...card} />
          </motion.div>
        ))}
      </div>

      {/* Actual Financial Overview (Shows Empty State when no real records exist!) */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <CardTitle>Actual Financial Overview</CardTitle>
                <Badge variant={hasActual ? 'success' : 'outline'}>
                  {hasActual ? 'Actual Records' : 'No Records Yet'}
                </Badge>
              </div>
              <CardDescription>
                Displays revenue, expenses, and net profit strictly from orders and expenses you record.
              </CardDescription>
            </div>
            <Link to="/growth">
              <Button variant="ghost" size="sm">
                Growth Tracker <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent className="space-y-4">
            {hasActual ? (
              <>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="rounded-xl bg-ivory border border-forest-100 p-3">
                    <p className="text-[10px] font-bold uppercase text-charcoal/55">Revenue</p>
                    <p className="font-bold text-forest-800 text-base mt-0.5">
                      {formatCompactINR(data.financial_summary.total_revenue)}
                    </p>
                  </div>
                  <div className="rounded-xl bg-ivory border border-forest-100 p-3">
                    <p className="text-[10px] font-bold uppercase text-charcoal/55">Expenses</p>
                    <p className="font-bold text-terracotta-dark text-base mt-0.5">
                      {formatCompactINR(data.financial_summary.total_expenses)}
                    </p>
                  </div>
                  <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3">
                    <p className="text-[10px] font-bold uppercase text-emerald-900">Net Profit</p>
                    <p className="font-bold text-emerald-900 text-base mt-0.5">
                      {formatCompactINR(data.financial_summary.total_profit)}
                    </p>
                  </div>
                  <div className="rounded-xl bg-sage/45 border border-forest-100 p-3">
                    <p className="text-[10px] font-bold uppercase text-forest-800">Orders</p>
                    <p className="font-bold text-forest-800 text-base mt-0.5">
                      {data.financial_summary.total_orders}
                    </p>
                  </div>
                </div>
                <div className="h-[240px]">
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
                        contentStyle={{ borderRadius: '14px', border: '1px solid #dce9dc', backgroundColor: '#fff9ef' }}
                      />
                      <Area type="monotone" dataKey="revenue" name="Revenue" stroke="#164B35" strokeWidth={2.5} fill="url(#revGrad)" />
                      <Area type="monotone" dataKey="expenses" name="Expenses" stroke="#C77B58" strokeWidth={2} fill="url(#expGrad)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </>
            ) : (
              <div className="rounded-2xl border border-dashed border-forest-200 bg-ivory/65 p-8 text-center space-y-3">
                <ShoppingBag className="h-9 w-9 text-gold mx-auto" />
                <h4 className="font-editorial text-xl font-semibold text-forest-800">
                  No real sales or expenses logged yet
                </h4>
                <p className="text-sm text-charcoal/70 max-w-md mx-auto">
                  We never show sample revenue as your actual performance. Record your first real order or expense in Growth Tracker, or test hypothetical projections in Business Simulator.
                </p>
                <div className="flex flex-wrap justify-center gap-2.5 pt-1">
                  <Link to="/growth">
                    <Button size="sm">
                      <Plus className="h-4 w-4" /> Record First Order
                    </Button>
                  </Link>
                  <Link to="/business-simulator">
                    <Button size="sm" variant="outline">
                      Open Simulator
                    </Button>
                  </Link>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader className="flex flex-row items-center justify-between gap-2">
            <div>
              <CardTitle>Upcoming Roadmap Tasks</CardTitle>
              <CardDescription>Your next practical milestones</CardDescription>
            </div>
            <Link to="/roadmap">
              <Button variant="ghost" size="sm">View All</Button>
            </Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {data.next_tasks.length === 0 ? (
              <p className="text-sm text-charcoal/70 py-8 text-center">
                All tasks completed! Generate a new 30-day plan in Roadmap.
              </p>
            ) : (
              data.next_tasks.map((task) => (
                <Link
                  key={task.id}
                  to="/roadmap"
                  className="block rounded-2xl border border-forest-100 bg-ivory/75 p-3.5 hover:border-forest-300 transition-colors"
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
                </Link>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recommended Opportunities */}
      {topOpps.length > 0 && (
        <section aria-labelledby="recommended-opps-heading" className="space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <h3 id="recommended-opps-heading" className="font-editorial text-xl font-semibold text-forest-800">
              Recommended Opportunities
            </h3>
            <Link to="/discover">
              <Button variant="ghost" size="sm">
                Compare All <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {topOpps.map((opp) => (
              <Link key={opp.id} to="/discover" className="surface-card-hover p-5 flex flex-col justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-1.5 mb-2">
                    <Badge variant="default">{opp.difficulty_level}</Badge>
                    <Badge variant="gold">Feasibility {opp.feasibility.overall_score}/100</Badge>
                  </div>
                  <h4 className="font-editorial text-lg font-bold text-forest-800 leading-snug">
                    {opp.business_name}
                  </h4>
                  <p className="text-xs text-charcoal/70 mt-1.5 line-clamp-2">{opp.business_description}</p>
                </div>
                <div className="flex items-center justify-between text-xs pt-2 border-t border-forest-50">
                  <span className="font-semibold text-forest-700">{opp.investment_label}</span>
                  <span className="font-bold text-terracotta-dark inline-flex items-center gap-1">
                    Explore <ArrowRight className="h-3 w-3" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* AI Mentor Suggestions Card */}
      <Card className="bg-sage/45 border-forest-200/80">
        <CardContent className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="flex items-start gap-4 max-w-2xl">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-forest-600 text-gold shrink-0 shadow-soft">
              <MessageSquareHeart className="h-6 w-6" />
            </span>
            <div className="space-y-2">
              <h3 className="font-editorial text-xl font-semibold text-forest-800">
                Sakhi AI Mentor Suggestions
              </h3>
              <p className="text-sm text-charcoal/75">
                {mentorCtx?.pending_marketing_tasks
                  ? `You have ${mentorCtx.pending_marketing_tasks} marketing/branding task(s) pending. Ask Sakhi AI for a quick step-by-step start.`
                  : 'Get practical guidance tailored to your skills, budget, simulator assumptions, and roadmap progress.'}
              </p>
              {mentorCtx?.suggested_questions && mentorCtx.suggested_questions.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {mentorCtx.suggested_questions.slice(0, 2).map((q) => (
                    <Link
                      key={q}
                      to="/mentor"
                      className="rounded-full bg-white/85 border border-forest-200 px-3 py-1 text-[11px] font-semibold text-forest-800 hover:bg-white transition-colors"
                    >
                      “{q}”
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
          <Link to="/mentor" className="shrink-0">
            <Button size="lg">
              Open Sakhi AI Mentor <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </CardContent>
      </Card>

      {/* Quick Studio Launchpad */}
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
