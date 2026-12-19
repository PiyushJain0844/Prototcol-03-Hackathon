import { useEffect, useState } from 'react';
import { CheckCircle2, Circle, Clock, Plus, Trash2 } from 'lucide-react';
import { api } from '@/services/api';
import { PageHeader } from '@/components/BrandElements';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input, Label, Select, Textarea } from '@/components/ui/input';
import { Badge, Dialog, LoadingState } from '@/components/ui/feedback';
import type { RoadmapTask } from '@/types';

const PHASES = ['Phase 1: Foundation', 'Phase 2: Launch', 'Phase 3: Growth'];

export function RoadmapPage() {
  const [tasks, setTasks] = useState<RoadmapTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [phase, setPhase] = useState(PHASES[0]);
  const [weekLabel, setWeekLabel] = useState('Week 4');
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>('medium');

  const loadTasks = async () => {
    try {
      const data = await api.getRoadmap();
      setTasks(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTasks();
  }, []);

  const cycleStatus = async (task: RoadmapTask) => {
    const next: RoadmapTask['status'] =
      task.status === 'todo' ? 'in_progress' : task.status === 'in_progress' ? 'done' : 'todo';
    const updated = await api.updateTask(task.id, { status: next });
    setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
  };

  const handleDelete = async (id: number) => {
    await api.deleteTask(id);
    setTasks((prev) => prev.filter((t) => t.id !== id));
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const created = await api.createTask({
      phase,
      week_label: weekLabel,
      title: title.trim(),
      description: description.trim(),
      priority,
    });
    setTasks((prev) => [...prev, created]);
    setTitle('');
    setDescription('');
    setDialogOpen(false);
  };

  const total = tasks.length;
  const done = tasks.filter((t) => t.status === 'done').length;
  const pct = total ? Math.round((done / total) * 100) : 0;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="90-Day Execution Plan"
        title="Your Step-by-Step Launch Roadmap"
        description="Click any milestone status icon to cycle between To Do, In Progress, and Completed. Every update saves automatically."
        actions={
          <Button onClick={() => setDialogOpen(true)}>
            <Plus className="h-4 w-4" /> Add Milestone
          </Button>
        }
      />

      {/* Overall progress */}
      <Card className="bg-forest-gradient text-ivory border-transparent">
        <CardContent className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-gold">Launch Readiness</p>
            <p className="font-editorial text-2xl sm:text-3xl font-bold mt-1">
              {done} of {total} Milestones Completed ({pct}%)
            </p>
          </div>
          <div className="w-full sm:w-72 h-3 rounded-full bg-white/15 overflow-hidden">
            <div
              className="h-full rounded-full bg-gold transition-all duration-500"
              style={{ width: `${pct}%` }}
            />
          </div>
        </CardContent>
      </Card>

      {loading ? (
        <LoadingState message="Loading your 90-day roadmap..." />
      ) : (
        <div className="space-y-6">
          {PHASES.map((phaseName) => {
            const phaseTasks = tasks.filter((t) => t.phase === phaseName);
            return (
              <div key={phaseName} className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="font-editorial text-xl font-semibold text-forest-800">{phaseName}</h2>
                  <Badge variant="default">
                    {phaseTasks.filter((t) => t.status === 'done').length}/{phaseTasks.length} Done
                  </Badge>
                </div>
                <div className="grid gap-3">
                  {phaseTasks.map((task) => {
                    const StatusIcon =
                      task.status === 'done'
                        ? CheckCircle2
                        : task.status === 'in_progress'
                          ? Clock
                          : Circle;
                    return (
                      <Card
                        key={task.id}
                        className={`transition-all ${
                          task.status === 'done' ? 'bg-sage/30 border-forest-200/70' : 'hover:border-forest-300'
                        }`}
                      >
                        <CardContent className="p-4 sm:p-5 flex items-start gap-4">
                          <button
                            type="button"
                            onClick={() => cycleStatus(task)}
                            aria-label="Toggle milestone status"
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
                              <span className="text-[11px] font-bold uppercase tracking-wider text-forest-700">
                                {task.week_label}
                              </span>
                              <Badge
                                variant={
                                  task.priority === 'high'
                                    ? 'terracotta'
                                    : task.priority === 'medium'
                                      ? 'gold'
                                      : 'default'
                                }
                              >
                                {task.priority}
                              </Badge>
                              <Badge variant={task.status === 'done' ? 'success' : 'outline'}>
                                {task.status.replace('_', ' ')}
                              </Badge>
                            </div>
                            <h3
                              className={`font-bold text-forest-800 ${
                                task.status === 'done' ? 'line-through opacity-75' : ''
                              }`}
                            >
                              {task.title}
                            </h3>
                            {task.description && (
                              <p className="text-sm text-charcoal/70 mt-1 leading-relaxed">
                                {task.description}
                              </p>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => handleDelete(task.id)}
                            aria-label="Delete task"
                            className="rounded-lg p-1.5 text-charcoal/40 hover:text-red-600 hover:bg-red-50 transition-colors"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        title="Add Custom Milestone"
        description="Add a practical task tailored to your launch schedule."
      >
        <form onSubmit={handleAdd} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="t-title">Milestone Title</Label>
            <Input
              id="t-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Print 100 QR thank-you stickers"
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="t-desc">Notes / Action Detail</Label>
            <Textarea
              id="t-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add vendor details, budget cap, or expected outcome..."
            />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="t-phase">Phase</Label>
              <Select id="t-phase" value={phase} onChange={(e) => setPhase(e.target.value)}>
                {PHASES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="t-week">Week</Label>
              <Input id="t-week" value={weekLabel} onChange={(e) => setWeekLabel(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="t-prio">Priority</Label>
              <Select
                id="t-prio"
                value={priority}
                onChange={(e) => setPriority(e.target.value as 'low' | 'medium' | 'high')}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </Select>
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Save Milestone</Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
