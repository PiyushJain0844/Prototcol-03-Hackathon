import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  Clock,
  Info,
  Palette,
  Sparkles,
} from 'lucide-react';
import { api } from '@/services/api';
import { useApp } from '@/context/AppContext';
import { PageHeader } from '@/components/BrandElements';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Label, Select } from '@/components/ui/input';
import { Badge, LoadingState } from '@/components/ui/feedback';
import type { LaunchPlan, LaunchTask } from '@/types';

const SIX_PHASES = [
  'Days 1–5: Business planning',
  'Days 6–10: Resource preparation',
  'Days 11–15: Product/service development',
  'Days 16–20: Branding and online presence',
  'Days 21–25: Customer outreach and marketing',
  'Days 26–30: Feedback and improvement',
];

export function RoadmapPage() {
  const { language, profile } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const passed = location.state as {
    business_name?: string;
    business_category?: string;
    target_audience?: string;
    budget?: number;
  } | null;

  const [businessName, setBusinessName] = useState(
    passed?.business_name || profile?.active_business_title || 'Custom Bridal & Festive Blouse Studio'
  );
  const [businessCategory, setBusinessCategory] = useState(
    passed?.business_category || 'Tailoring & Fashion Boutique'
  );
  const [targetAudience, setTargetAudience] = useState(
    passed?.target_audience || 'Brides, working women & apartment families'
  );
  const [budget, setBudget] = useState(passed?.budget || profile?.budget || 25000);

  const [plans, setPlans] = useState<LaunchPlan[]>([]);
  const [activePlan, setActivePlan] = useState<LaunchPlan | null>(null);
  const [filter, setFilter] = useState<'all' | 'pending' | 'in_progress' | 'done'>('all');
  const [expandedTaskId, setExpandedTaskId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const list = await api.listLaunchPlans();
        if (!active) return;
        setPlans(list);
        if (list.length > 0) setActivePlan(list[0]);
      } catch {
        if (active) setErrorMsg('Could not load saved launch plans.');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setGenerating(true);
    setErrorMsg(null);
    try {
      const plan = await api.generateLaunchPlan({
        business_name: businessName,
        business_category: businessCategory,
        target_audience: targetAudience,
        budget: Number(budget) || 0,
        language,
      });
      setActivePlan(plan);
      setPlans((prev) => [plan, ...prev]);
      setFilter('all');
    } catch {
      setErrorMsg('Failed to generate 30-day launch plan. Please check the backend server.');
    } finally {
      setGenerating(false);
    }
  };

  const updateTaskStatus = async (task: LaunchTask, nextStatus: LaunchTask['status']) => {
    if (!activePlan) return;
    try {
      const updated = await api.updateLaunchTask(task.id, { status: nextStatus });
      const refreshed = await api.getLaunchPlan(activePlan.id);
      setActivePlan(refreshed);
      setPlans((prev) => prev.map((p) => (p.id === refreshed.id ? refreshed : p)));
      if (updated.status === 'done') setExpandedTaskId(null);
    } catch {
      setErrorMsg('Could not save task status update.');
    }
  };

  const cycleStatus = (task: LaunchTask) => {
    const next: LaunchTask['status'] =
      task.status === 'todo' ? 'in_progress' : task.status === 'in_progress' ? 'done' : 'todo';
    updateTaskStatus(task, next);
  };

  const filteredTasks = useMemo(() => {
    if (!activePlan) return [];
    if (filter === 'pending') return activePlan.tasks.filter((t) => t.status === 'todo');
    if (filter === 'in_progress') return activePlan.tasks.filter((t) => t.status === 'in_progress');
    if (filter === 'done') return activePlan.tasks.filter((t) => t.status === 'done');
    return activePlan.tasks;
  }, [activePlan, filter]);

  return (
    <div className="space-y-6 pb-16">
      <PageHeader
        eyebrow="30-Day Execution Plan"
        title="Personalized Business Launch Roadmap"
        description="Turn your chosen venture into a clear, 6-phase 30-day action timeline. Progress saves automatically to the database."
        actions={
          <Button
            variant="gold"
            onClick={() =>
              navigate('/brand-studio', {
                state: {
                  business_category: activePlan?.business_category || businessCategory,
                  business_description: activePlan?.business_name || businessName,
                  target_audience: activePlan?.target_audience || targetAudience,
                },
              })
            }
          >
            <Palette className="h-4 w-4" /> Build Brand Identity <ArrowRight className="h-4 w-4" />
          </Button>
        }
      />

      {/* Generator Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-terracotta" /> Generate a 30-Day Launch Plan
          </CardTitle>
          <CardDescription>
            Creates 12 actionable tasks across all 6 launch phases tailored to your selected business.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleGenerate} className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
            <div className="space-y-1.5 lg:col-span-2">
              <Label htmlFor="rm-name">Selected Business Name / Idea</Label>
              <Input
                id="rm-name"
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="rm-cat">Category</Label>
              <Select
                id="rm-cat"
                value={businessCategory}
                onChange={(e) => setBusinessCategory(e.target.value)}
              >
                <option value="Tailoring & Fashion Boutique">Tailoring & Fashion Boutique</option>
                <option value="Homemade Food & Tiffin">Homemade Food & Tiffin</option>
                <option value="Beauty, Mehndi & Wellness">Beauty, Mehndi & Wellness</option>
                <option value="Handicrafts & Candles">Handicrafts & Candles</option>
                <option value="Teaching & Workshops">Teaching & Workshops</option>
                <option value="Digital & Social Services">Digital & Social Services</option>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="rm-budget">Budget (₹)</Label>
              <Input
                id="rm-budget"
                type="number"
                min={0}
                value={budget}
                onChange={(e) => setBudget(Number(e.target.value))}
              />
            </div>
            <div className="flex items-end">
              <Button type="submit" disabled={generating} className="w-full h-11">
                {generating ? 'Generating...' : 'Generate Plan'}
                <CalendarDays className="h-4 w-4" />
              </Button>
            </div>
            <div className="space-y-1.5 md:col-span-2 lg:col-span-5">
              <Label htmlFor="rm-aud">Target Audience</Label>
              <Input
                id="rm-aud"
                value={targetAudience}
                onChange={(e) => setTargetAudience(e.target.value)}
              />
            </div>
          </form>
        </CardContent>
      </Card>

      {errorMsg && (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
          {errorMsg}
        </div>
      )}

      {loading ? (
        <LoadingState message="Loading your 30-day roadmap..." />
      ) : !activePlan ? (
        <Card className="p-12 text-center space-y-3">
          <CalendarDays className="h-10 w-10 text-gold mx-auto" />
          <h3 className="font-editorial text-xl font-semibold text-forest-800">
            Generate your first 30-day roadmap
          </h3>
          <p className="text-sm text-charcoal/70 max-w-md mx-auto">
            Click “Generate Plan” above to create a 6-phase launch schedule for your business.
          </p>
        </Card>
      ) : (
        <div className="space-y-6">
          {/* Active Plan Progress Header */}
          <div className="rounded-3xl bg-forest-gradient p-6 sm:p-7 text-ivory shadow-elevated space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <Badge variant="gold">{activePlan.business_category}</Badge>
                  <Badge variant={activePlan.is_demo ? 'outline' : 'success'} className={activePlan.is_demo ? 'bg-white/10 text-ivory border-white/25' : ''}>
                    {activePlan.is_demo ? 'Demo Template' : 'Live Gemini AI'}
                  </Badge>
                </div>
                <h2 className="font-editorial text-2xl sm:text-3xl font-semibold">
                  {activePlan.business_name}
                </h2>
                <p className="text-xs text-ivory/75 mt-1 flex items-center gap-1.5">
                  <Info className="h-3.5 w-3.5" /> {activePlan.data_source_note}
                </p>
              </div>
              <div className="text-left sm:text-right shrink-0">
                <p className="text-xs uppercase tracking-wider text-gold font-bold">Overall Completion</p>
                <p className="font-editorial text-4xl font-bold">{activePlan.completion_pct}%</p>
                <p className="text-xs text-ivory/80">
                  {activePlan.completed_tasks} completed • {activePlan.pending_tasks} pending
                </p>
              </div>
            </div>
            <div className="h-3 rounded-full bg-white/15 overflow-hidden">
              <div
                className="h-full rounded-full bg-gold transition-all duration-500"
                style={{ width: `${activePlan.completion_pct}%` }}
              />
            </div>
          </div>

          {/* Filter & Saved Plans switcher */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex flex-wrap gap-1 rounded-full bg-white p-1 border border-forest-200">
              {(
                [
                  { k: 'all', l: `All (${activePlan.total_tasks})` },
                  { k: 'pending', l: `Pending (${activePlan.tasks.filter((t) => t.status === 'todo').length})` },
                  { k: 'in_progress', l: `In Progress (${activePlan.tasks.filter((t) => t.status === 'in_progress').length})` },
                  { k: 'done', l: `Completed (${activePlan.completed_tasks})` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.k}
                  type="button"
                  onClick={() => setFilter(tab.k)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                    filter === tab.k ? 'bg-forest-600 text-ivory' : 'text-forest-800 hover:bg-sage/60'
                  }`}
                >
                  {tab.l}
                </button>
              ))}
            </div>

            {plans.length > 1 && (
              <Select
                className="w-64 h-9 text-xs"
                value={activePlan.id}
                onChange={(e) => {
                  const found = plans.find((p) => p.id === Number(e.target.value));
                  if (found) setActivePlan(found);
                }}
              >
                {plans.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.business_name} ({p.completion_pct}%)
                  </option>
                ))}
              </Select>
            )}
          </div>

          {/* 6-Phase Elegant Timeline */}
          <div className="space-y-6">
            {SIX_PHASES.map((phaseName, idx) => {
              const allPhaseTasks = activePlan.tasks.filter((t) => t.phase === phaseName || t.phase_index === idx + 1);
              const visiblePhaseTasks = filteredTasks.filter((t) => t.phase === phaseName || t.phase_index === idx + 1);
              if (visiblePhaseTasks.length === 0) return null;
              const phaseDone = allPhaseTasks.filter((t) => t.status === 'done').length;
              const phasePct = allPhaseTasks.length ? Math.round((phaseDone / allPhaseTasks.length) * 100) : 0;

              return (
                <div key={phaseName} className="relative pl-6 sm:pl-9 border-l-2 border-forest-200 space-y-3">
                  <span className="absolute -left-[11px] top-1 flex h-5 w-5 items-center justify-center rounded-full bg-forest-600 text-gold text-[10px] font-bold shadow-sm">
                    {idx + 1}
                  </span>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-editorial text-xl font-semibold text-forest-800">{phaseName}</h3>
                    <div className="flex items-center gap-2">
                      <div className="w-24 h-2 rounded-full bg-sage overflow-hidden hidden sm:block">
                        <div className="h-full bg-forest-600 transition-all" style={{ width: `${phasePct}%` }} />
                      </div>
                      <Badge variant={phasePct === 100 ? 'success' : 'default'}>
                        {phaseDone}/{allPhaseTasks.length} Done
                      </Badge>
                    </div>
                  </div>

                  <div className="grid gap-3">
                    {visiblePhaseTasks.map((task) => {
                      const expanded = expandedTaskId === task.id;
                      const StatusIcon =
                        task.status === 'done' ? CheckCircle2 : task.status === 'in_progress' ? Clock : Circle;
                      return (
                        <Card
                          key={task.id}
                          className={`transition-all ${
                            task.status === 'done' ? 'bg-sage/30 border-forest-200/70' : 'hover:border-forest-300'
                          }`}
                        >
                          <CardContent className="p-4 sm:p-5 space-y-3">
                            <div className="flex items-start gap-3.5">
                              <button
                                type="button"
                                onClick={() => cycleStatus(task)}
                                aria-label="Cycle task status"
                                className="mt-0.5 shrink-0 transition-transform hover:scale-110"
                              >
                                <StatusIcon
                                  className={`h-6 w-6 ${
                                    task.status === 'done'
                                      ? 'text-emerald-700'
                                      : task.status === 'in_progress'
                                        ? 'text-amber-600'
                                        : 'text-forest-300'
                                  }`}
                                />
                              </button>
                              <div className="flex-1 min-w-0">
                                <div className="flex flex-wrap items-center gap-2 mb-1">
                                  <Badge variant="gold">{task.deadline}</Badge>
                                  <Badge variant={task.priority === 'high' ? 'terracotta' : 'default'}>
                                    {task.priority}
                                  </Badge>
                                  <Badge variant={task.status === 'done' ? 'success' : 'outline'}>
                                    {task.status.replace('_', ' ')}
                                  </Badge>
                                </div>
                                <h4 className={`font-bold text-forest-800 ${task.status === 'done' ? 'line-through opacity-75' : ''}`}>
                                  {task.task_title}
                                </h4>
                                <p className="text-sm text-charcoal/70 mt-1">{task.description}</p>
                              </div>
                              <div className="flex items-center gap-1 shrink-0">
                                {task.status !== 'done' && (
                                  <Button
                                    size="sm"
                                    variant="subtle"
                                    onClick={() => updateTaskStatus(task, 'done')}
                                  >
                                    Complete
                                  </Button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => setExpandedTaskId(expanded ? null : task.id)}
                                  className="rounded-lg p-1.5 hover:bg-sage/60 text-forest-700"
                                  aria-label="Toggle practical instructions"
                                >
                                  {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                                </button>
                              </div>
                            </div>

                            {expanded && (
                              <div className="ml-9 rounded-2xl bg-ivory border border-forest-100 p-3.5 text-xs text-charcoal/85 space-y-2">
                                <p className="font-bold uppercase tracking-wider text-forest-800">
                                  Practical Instructions
                                </p>
                                <p className="leading-relaxed">{task.practical_instructions || task.description}</p>
                                <div className="flex flex-wrap gap-2 pt-1">
                                  {(['todo', 'in_progress', 'done'] as const).map((st) => (
                                    <button
                                      key={st}
                                      type="button"
                                      onClick={() => updateTaskStatus(task, st)}
                                      className={`rounded-full px-3 py-1 text-[11px] font-semibold border transition-colors ${
                                        task.status === st
                                          ? 'bg-forest-600 text-ivory border-forest-600'
                                          : 'bg-white text-forest-800 border-forest-200 hover:bg-sage/50'
                                      }`}
                                    >
                                      Mark {st.replace('_', ' ')}
                                    </button>
                                  ))}
                                </div>
                              </div>
                            )}
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
