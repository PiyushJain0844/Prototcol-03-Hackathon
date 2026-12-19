import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  Bookmark,
  BookmarkCheck,
  Calculator,
  CheckCircle2,
  GitCompare,
  Info,
  Layers,
  Lightbulb,
  Package,
  ShieldAlert,
  Sparkles,
  Target,
  TrendingUp,
  Users,
  Wallet,
  Wrench,
  X,
} from 'lucide-react';
import { api } from '@/services/api';
import { useApp } from '@/context/AppContext';
import { PageHeader } from '@/components/BrandElements';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Label, Select } from '@/components/ui/input';
import { Badge, LoadingState } from '@/components/ui/feedback';
import { formatINR } from '@/utils';
import type {
  BusinessPreference,
  ExperienceLevel,
  OpportunityCompareResponse,
  OpportunityItem,
  SkillAnalysisSummary,
} from '@/types';

const QUICK_SKILLS = [
  'Tailoring',
  'Embroidery',
  'Fashion Designing',
  'Cooking',
  'Baking',
  'Mehndi & Beauty',
  'Candles & Crafts',
  'Teaching',
  'Social Media',
  'Canva Design',
  'Gardening',
];

const QUICK_INTERESTS = [
  'Ethnic Wear & Boutique',
  'Healthy Food',
  'Festive Gifting',
  'Wellness & Care',
  'Kids Learning',
  'Digital Services',
];

function scoreTone(score: number) {
  if (score >= 85) return { bar: 'bg-emerald-700', text: 'text-emerald-800', badge: 'success' as const };
  if (score >= 70) return { bar: 'bg-forest-600', text: 'text-forest-800', badge: 'gold' as const };
  if (score >= 55) return { bar: 'bg-amber-600', text: 'text-amber-800', badge: 'terracotta' as const };
  return { bar: 'bg-red-600', text: 'text-red-700', badge: 'outline' as const };
}

export function DiscoverPage() {
  const { language, profile } = useApp();
  const navigate = useNavigate();

  // Module 1: Profile Analysis Inputs
  const [selectedSkills, setSelectedSkills] = useState<string[]>(
    profile?.skills?.length ? profile.skills : ['Tailoring', 'Embroidery', 'Fashion Designing']
  );
  const [customSkill, setCustomSkill] = useState('');
  const [selectedInterests, setSelectedInterests] = useState<string[]>(
    profile?.interests?.length ? profile.interests : ['Ethnic Wear & Boutique']
  );
  const [experienceLevel, setExperienceLevel] = useState<ExperienceLevel>('intermediate');
  const [budget, setBudget] = useState<number>(profile?.budget ?? 25000);
  const [location, setLocation] = useState(profile?.location || 'Pune, Maharashtra');
  const [workingHours, setWorkingHours] = useState('15–25 hrs/week');
  const [businessPreference, setBusinessPreference] = useState<BusinessPreference>('home-based');

  // Results & Intelligence state
  const [opportunities, setOpportunities] = useState<OpportunityItem[]>([]);
  const [analysis, setAnalysis] = useState<SkillAnalysisSummary | null>(null);
  const [sourceMeta, setSourceMeta] = useState<{
    mode: 'live-ai' | 'demo-fallback';
    isDemo: boolean;
    note: string;
    disclaimer: string;
  } | null>(null);

  const [loadingInitial, setLoadingInitial] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [filterMode, setFilterMode] = useState<'all' | 'saved'>('all');

  // Detail modal & Comparison state
  const [detailItem, setDetailItem] = useState<OpportunityItem | null>(null);
  const [compareIds, setCompareIds] = useState<number[]>([]);
  const [comparisonResult, setComparisonResult] = useState<OpportunityCompareResponse | null>(null);
  const [comparing, setComparing] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const list = await api.listOpportunities();
        if (!active) return;
        setOpportunities(list);
        if (list.length > 0) {
          setSourceMeta({
            mode: list[0].generation_mode,
            isDemo: list[0].is_demo,
            note: list[0].data_source_note,
            disclaimer: list[0].feasibility.disclaimer,
          });
        }
      } catch {
        if (active) setErrorMsg('Unable to load saved opportunities. Confirm the backend server is running.');
      } finally {
        if (active) setLoadingInitial(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const toggleChip = (list: string[], value: string, setter: (v: string[]) => void) => {
    setter(list.includes(value) ? list.filter((i) => i !== value) : [...list, value]);
  };

  const addCustomSkill = () => {
    const clean = customSkill.trim();
    if (!clean || selectedSkills.includes(clean)) return;
    setSelectedSkills([...selectedSkills, clean]);
    setCustomSkill('');
  };

  const handleGenerate = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setErrorMsg(null);
    setGenerating(true);
    setComparisonResult(null);
    try {
      const res = await api.generateOpportunities({
        skills: selectedSkills,
        experience_level: experienceLevel,
        interests: selectedInterests,
        budget: Math.max(0, Number(budget) || 0),
        location: location.trim(),
        preferred_language: language,
        working_hours: workingHours,
        business_preference: businessPreference,
      });
      setAnalysis(res.profile_analysis);
      setSourceMeta({
        mode: res.generation_mode,
        isDemo: res.is_demo,
        note: res.data_source_note,
        disclaimer: res.disclaimer,
      });
      setOpportunities((prev) => {
        const existingSaved = prev.filter((p) => p.is_saved && !res.opportunities.some((n) => n.id === p.id));
        return [...res.opportunities, ...existingSaved];
      });
      setCompareIds([]);
    } catch {
      setErrorMsg('Failed to generate opportunities. Please verify the backend API is reachable and try again.');
    } finally {
      setGenerating(false);
    }
  };

  const handleToggleSave = async (item: OpportunityItem) => {
    try {
      const updated = await api.toggleSaveOpportunity(item.id, !item.is_saved);
      setOpportunities((prev) => prev.map((o) => (o.id === updated.id ? updated : o)));
      if (detailItem?.id === updated.id) setDetailItem(updated);
    } catch {
      setErrorMsg('Could not update saved state. Please retry.');
    }
  };

  const toggleCompare = (id: number) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 4) return [...prev.slice(1), id];
      return [...prev, id];
    });
  };

  const handleCompare = async () => {
    if (compareIds.length < 2) return;
    setComparing(true);
    setErrorMsg(null);
    try {
      const res = await api.compareOpportunities(compareIds, language);
      setComparisonResult(res);
    } catch {
      setErrorMsg('Unable to compare selected opportunities right now.');
    } finally {
      setComparing(false);
    }
  };

  const openDetail = async (item: OpportunityItem) => {
    setDetailItem(item);
    try {
      const fresh = await api.getOpportunity(item.id);
      setDetailItem(fresh);
    } catch {
      // Keep local snapshot visible cleanly
    }
  };

  const visibleOpportunities = useMemo(
    () => (filterMode === 'saved' ? opportunities.filter((o) => o.is_saved) : opportunities),
    [opportunities, filterMode]
  );

  const savedCount = opportunities.filter((o) => o.is_saved).length;

  return (
    <div className="space-y-6 pb-20">
      <PageHeader
        eyebrow="AI Skill-to-Business Engine"
        title="Opportunity Discovery & Comparison Studio"
        description="Analyze your skills, budget, hours, and setup preference to uncover practical business matches with transparent feasibility scores."
      />

      {/* MODULE 1: User Profile Analysis Form */}
      <Card className="border-forest-200/80 shadow-soft">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-terracotta" /> Skill Profile Analysis
          </CardTitle>
          <CardDescription>
            Combine complementary skills (for example: Tailoring + Embroidery + Fashion Designing) to unlock higher-margin synergies.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleGenerate} className="space-y-5">
            {/* Skills selector */}
            <div className="space-y-2.5">
              <Label>Existing Skills</Label>
              <div className="flex flex-wrap gap-2">
                {QUICK_SKILLS.map((skill) => {
                  const active = selectedSkills.includes(skill);
                  return (
                    <button
                      key={skill}
                      type="button"
                      onClick={() => toggleChip(selectedSkills, skill, setSelectedSkills)}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold border transition-all ${
                        active
                          ? 'bg-forest-600 text-ivory border-forest-600 shadow-sm'
                          : 'bg-white text-forest-800 border-forest-200 hover:bg-sage/60'
                      }`}
                    >
                      {active && <CheckCircle2 className="h-3 w-3" />}
                      {skill}
                    </button>
                  );
                })}
              </div>
              <div className="flex gap-2 max-w-md pt-1">
                <Input
                  value={customSkill}
                  onChange={(e) => setCustomSkill(e.target.value)}
                  placeholder="Add custom skill (e.g., Pottery, Calligraphy)"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addCustomSkill();
                    }
                  }}
                />
                <Button variant="outline" onClick={addCustomSkill}>
                  Add
                </Button>
              </div>
              {selectedSkills.length > 0 && (
                <p className="text-xs text-forest-700 font-medium">
                  Active skills: {selectedSkills.join(' • ')}
                </p>
              )}
            </div>

            {/* Interests */}
            <div className="space-y-2">
              <Label>Interests & Focus Themes</Label>
              <div className="flex flex-wrap gap-2">
                {QUICK_INTERESTS.map((interest) => {
                  const active = selectedInterests.includes(interest);
                  return (
                    <button
                      key={interest}
                      type="button"
                      onClick={() => toggleChip(selectedInterests, interest, setSelectedInterests)}
                      className={`rounded-full px-3 py-1.5 text-xs font-semibold border transition-all ${
                        active
                          ? 'bg-terracotta text-white border-terracotta'
                          : 'bg-white text-charcoal/80 border-forest-200 hover:bg-sage/50'
                      }`}
                    >
                      {interest}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Numeric & Select fields */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              <div className="space-y-1.5">
                <Label htmlFor="opp-exp">Experience Level</Label>
                <Select
                  id="opp-exp"
                  value={experienceLevel}
                  onChange={(e) => setExperienceLevel(e.target.value as ExperienceLevel)}
                >
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="experienced">Experienced</option>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="opp-budget">Available Budget (₹)</Label>
                <Input
                  id="opp-budget"
                  type="number"
                  min={0}
                  value={budget}
                  onChange={(e) => setBudget(Number(e.target.value))}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="opp-loc">Location</Label>
                <Input
                  id="opp-loc"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="City / District"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="opp-hours">Working Hours</Label>
                <Select
                  id="opp-hours"
                  value={workingHours}
                  onChange={(e) => setWorkingHours(e.target.value)}
                >
                  <option value="8–12 hrs/week">8–12 hrs/week</option>
                  <option value="15–25 hrs/week">15–25 hrs/week</option>
                  <option value="30–40 hrs/week">30–40 hrs/week</option>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="opp-pref">Business Setup</Label>
                <Select
                  id="opp-pref"
                  value={businessPreference}
                  onChange={(e) => setBusinessPreference(e.target.value as BusinessPreference)}
                >
                  <option value="home-based">Home-based</option>
                  <option value="physical">Physical shop / studio</option>
                  <option value="hybrid">Hybrid</option>
                  <option value="online">Online / Remote</option>
                </Select>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="flex flex-wrap gap-1.5">
                {[0, 2000, 10000, 25000, 75000].map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => setBudget(amt)}
                    className="rounded-full bg-sage/80 px-2.5 py-1 text-[11px] font-semibold text-forest-800 hover:bg-sage"
                  >
                    {amt === 0 ? '₹0 (Zero-cost)' : `₹${amt.toLocaleString('en-IN')}`}
                  </button>
                ))}
              </div>
              <Button type="submit" size="lg" disabled={generating}>
                {generating ? 'Analyzing Skills & Opportunities...' : 'Discover Opportunities'}
                <Lightbulb className="h-4.5 w-4.5" />
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {errorMsg && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          <AlertTriangle className="h-4.5 w-4.5 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Honest AI / Demo Mode Source Banner */}
      {sourceMeta && (
        <div
          className={`rounded-2xl border px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm ${
            sourceMeta.isDemo
              ? 'bg-gold-light/45 border-gold/60 text-forest-900'
              : 'bg-emerald-50 border-emerald-200 text-emerald-950'
          }`}
        >
          <div className="flex items-start gap-2.5">
            <Info className="h-4.5 w-4.5 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">
                {sourceMeta.isDemo ? 'Demo Mode — Deterministic Sample Data' : 'Live Gemini AI Response'}
              </p>
              <p className="text-xs opacity-85 mt-0.5">{sourceMeta.note}</p>
            </div>
          </div>
          <Badge variant={sourceMeta.isDemo ? 'gold' : 'success'} className="shrink-0 self-start sm:self-center">
            {sourceMeta.isDemo ? 'demo-fallback' : 'live-ai'}
          </Badge>
        </div>
      )}

      {/* MODULE 2: Skill Intelligence Summary */}
      {analysis && (
        <Card className="bg-forest-gradient text-ivory border-transparent">
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <CardTitle className="text-ivory flex items-center gap-2">
                <Layers className="h-5 w-5 text-gold" /> Skill Intelligence Summary
              </CardTitle>
              <Badge variant="gold">{analysis.budget_tier}</Badge>
            </div>
            <CardDescription className="text-ivory/80">
              How your skills connect to high-potential opportunities in {analysis.location}.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {analysis.warnings.length > 0 && (
              <div className="rounded-2xl bg-white/10 border border-gold/30 p-3.5 space-y-1">
                {analysis.warnings.map((w, i) => (
                  <p key={i} className="text-xs text-gold-light flex items-start gap-2">
                    <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
                    <span>{w}</span>
                  </p>
                ))}
              </div>
            )}

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {analysis.detected_clusters.map((cluster) => (
                <div key={cluster.cluster_name} className="rounded-2xl bg-white/10 p-4 space-y-2.5 border border-white/15">
                  <h4 className="font-bold text-gold text-sm">{cluster.cluster_name}</h4>
                  <p className="text-xs text-ivory/80 leading-relaxed">{cluster.synergy_explanation}</p>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {cluster.related_opportunities.map((rel) => (
                      <span
                        key={rel}
                        className="rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-medium text-ivory"
                      >
                        {rel}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Filter & Compare Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1 rounded-full bg-white border border-forest-200 p-1">
          <button
            type="button"
            onClick={() => setFilterMode('all')}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
              filterMode === 'all' ? 'bg-forest-600 text-ivory' : 'text-forest-800 hover:bg-sage/60'
            }`}
          >
            All Opportunities ({opportunities.length})
          </button>
          <button
            type="button"
            onClick={() => setFilterMode('saved')}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
              filterMode === 'saved' ? 'bg-forest-600 text-ivory' : 'text-forest-800 hover:bg-sage/60'
            }`}
          >
            Saved ({savedCount})
          </button>
        </div>

        <Button
          variant={compareIds.length >= 2 ? 'gold' : 'outline'}
          size="sm"
          disabled={compareIds.length < 2 || comparing}
          onClick={handleCompare}
        >
          <GitCompare className="h-4 w-4" />
          {comparing ? 'Comparing...' : `Compare Selected (${compareIds.length}/4)`}
        </Button>
      </div>

      {/* Opportunity Cards Grid */}
      {loadingInitial || generating ? (
        <LoadingState
          message={
            generating
              ? 'Analyzing skill relationships and building transparent feasibility scores...'
              : 'Loading your discovered opportunities...'
          }
        />
      ) : visibleOpportunities.length === 0 ? (
        <Card className="p-10 text-center space-y-3">
          <Lightbulb className="h-10 w-10 text-gold mx-auto" />
          <h3 className="font-editorial text-xl font-semibold text-forest-800">
            {filterMode === 'saved' ? 'No saved opportunities yet' : 'Ready to discover your opportunities'}
          </h3>
          <p className="text-sm text-charcoal/70 max-w-md mx-auto">
            {filterMode === 'saved'
              ? 'Click the bookmark icon on any recommendation card to save it here.'
              : 'Adjust your skills and budget above, then click “Discover Opportunities”.'}
          </p>
        </Card>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {visibleOpportunities.map((item) => {
            const feas = item.feasibility;
            const tone = scoreTone(feas.overall_score);
            const selectedForCompare = compareIds.includes(item.id);

            return (
              <Card
                key={item.id}
                className={`flex flex-col transition-all ${
                  selectedForCompare
                    ? 'ring-2 ring-gold border-gold shadow-elevated'
                    : 'hover:shadow-elevated hover:border-forest-300'
                }`}
              >
                <CardHeader className="pb-3">
                  <div className="flex flex-wrap items-start justify-between gap-2 mb-2">
                    <div className="flex flex-wrap gap-1.5">
                      <Badge variant="default">{item.difficulty_level}</Badge>
                      <Badge variant={tone.badge}>
                        Feasibility {feas.overall_score}/100
                      </Badge>
                      {item.is_demo && <Badge variant="outline">Demo Data</Badge>}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleToggleSave(item)}
                      aria-label={item.is_saved ? 'Remove bookmark' : 'Save opportunity'}
                      className={`rounded-xl p-2 border transition-colors ${
                        item.is_saved
                          ? 'bg-forest-600 text-gold border-forest-600'
                          : 'bg-white text-forest-700 border-forest-200 hover:bg-sage/60'
                      }`}
                    >
                      {item.is_saved ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
                    </button>
                  </div>

                  <CardTitle className="font-editorial text-xl">{item.business_name}</CardTitle>
                  <CardDescription>{item.business_description}</CardDescription>
                </CardHeader>

                <CardContent className="flex-1 flex flex-col justify-between space-y-4">
                  {/* Investment + Compatibility badges */}
                  <div className="grid grid-cols-3 gap-2.5 rounded-2xl bg-ivory p-3.5 border border-forest-100">
                    <div>
                      <p className="text-[10px] font-bold uppercase text-charcoal/55 flex items-center gap-1">
                        <Wallet className="h-3 w-3" /> Investment
                      </p>
                      <p className="text-xs font-bold text-forest-800 mt-1">{item.investment_label}</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase text-charcoal/55">Skill Fit</p>
                      <p className="text-xs font-bold text-emerald-800 mt-1">
                        {item.skill_compatibility.score}% • {item.skill_compatibility.label.split(' ')[0]}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase text-charcoal/55">Budget Fit</p>
                      <p className="text-xs font-bold text-terracotta-dark mt-1">
                        {item.budget_compatibility.score}%
                      </p>
                    </div>
                  </div>

                  {/* Visual Feasibility Indicator */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="text-charcoal/70">Indicative Feasibility ({feas.rating})</span>
                      <span className={tone.text}>{feas.overall_score}/100</span>
                    </div>
                    <div className="h-2.5 w-full rounded-full bg-sage/60 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${tone.bar}`}
                        style={{ width: `${feas.overall_score}%` }}
                      />
                    </div>
                  </div>

                  {/* Module 6: AI Explanation snippet */}
                  <div className="rounded-2xl bg-sage/40 border border-forest-100 p-3.5">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-forest-800 mb-1">
                      Why this business suits you
                    </p>
                    <p className="text-xs text-charcoal/80 leading-relaxed line-clamp-3">
                      {item.why_this_suits_you}
                    </p>
                  </div>

                  {/* Card Actions */}
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <Button className="flex-1" size="sm" onClick={() => openDetail(item)}>
                      View Full Details
                    </Button>
                    <Button
                      variant={selectedForCompare ? 'gold' : 'outline'}
                      size="sm"
                      onClick={() => toggleCompare(item.id)}
                    >
                      <GitCompare className="h-3.5 w-3.5" />
                      {selectedForCompare ? 'Added' : 'Compare'}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Indicative Disclaimer */}
      <div className="rounded-2xl border border-forest-200/70 bg-white/80 p-4 text-xs text-charcoal/70 flex items-start gap-2.5">
        <Info className="h-4 w-4 text-forest-600 shrink-0 mt-0.5" />
        <p>
          <strong>Important note:</strong>{' '}
          {sourceMeta?.disclaimer ||
            'Feasibility scores are indicative assessments based on your provided profile and general assumptions — not a guarantee of business success.'}
        </p>
      </div>

      {/* MODULE 5: Opportunity Comparison Modal */}
      <AnimatePresence>
        {comparisonResult && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setComparisonResult(null)}
              className="fixed inset-0 bg-emeraldDeep/55 backdrop-blur-sm"
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              initial={{ opacity: 0, scale: 0.96, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              className="relative z-10 w-full max-w-6xl max-h-[88vh] overflow-y-auto rounded-3xl bg-ivory p-6 sm:p-8 shadow-elevated border border-forest-100"
            >
              <div className="flex items-start justify-between gap-4 mb-5">
                <div>
                  <Badge variant="gold" className="mb-2">Side-by-Side Comparison</Badge>
                  <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-forest-800">
                    Compare Business Opportunities
                  </h2>
                  <p className="text-sm text-charcoal/75 mt-1">{comparisonResult.summary_note}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setComparisonResult(null)}
                  className="rounded-xl p-2 hover:bg-sage/60"
                  aria-label="Close comparison"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="overflow-x-auto rounded-2xl border border-forest-200 bg-white">
                <table className="w-full text-left text-sm min-w-[680px]">
                  <thead className="bg-emeraldDeep text-ivory">
                    <tr>
                      <th className="p-3.5 text-xs uppercase tracking-wider w-44">Criteria</th>
                      {comparisonResult.opportunities.map((o) => (
                        <th key={o.id} className="p-3.5 font-editorial text-base">
                          {o.business_name}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-forest-100">
                    <tr>
                      <td className="p-3.5 font-bold text-forest-800 bg-ivory/60">Feasibility Score</td>
                      {comparisonResult.opportunities.map((o) => (
                        <td key={o.id} className="p-3.5">
                          <Badge variant={scoreTone(o.feasibility_score).badge}>
                            {o.feasibility_score}/100 • {o.feasibility_rating}
                          </Badge>
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="p-3.5 font-bold text-forest-800 bg-ivory/60">Investment</td>
                      {comparisonResult.opportunities.map((o) => (
                        <td key={o.id} className="p-3.5 font-semibold">{o.investment_label}</td>
                      ))}
                    </tr>
                    <tr>
                      <td className="p-3.5 font-bold text-forest-800 bg-ivory/60">Difficulty</td>
                      {comparisonResult.opportunities.map((o) => (
                        <td key={o.id} className="p-3.5">{o.difficulty_level}</td>
                      ))}
                    </tr>
                    <tr>
                      <td className="p-3.5 font-bold text-forest-800 bg-ivory/60">Required Skills</td>
                      {comparisonResult.opportunities.map((o) => (
                        <td key={o.id} className="p-3.5 text-xs">{o.required_skills.join(', ')}</td>
                      ))}
                    </tr>
                    <tr>
                      <td className="p-3.5 font-bold text-forest-800 bg-ivory/60">Suggested Pricing</td>
                      {comparisonResult.opportunities.map((o) => (
                        <td key={o.id} className="p-3.5 text-xs space-y-1">
                          {o.suggested_starting_prices.map((p) => (
                            <div key={p}>• {p}</div>
                          ))}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="p-3.5 font-bold text-forest-800 bg-ivory/60">Resources</td>
                      {comparisonResult.opportunities.map((o) => (
                        <td key={o.id} className="p-3.5 text-xs space-y-1.5">
                          <p><strong>Equipment:</strong> {o.equipment_requirements.slice(0, 3).join(', ')}</p>
                          <p><strong>Materials:</strong> {o.raw_material_requirements.slice(0, 3).join(', ')}</p>
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="p-3.5 font-bold text-forest-800 bg-ivory/60">Advantages</td>
                      {comparisonResult.opportunities.map((o) => (
                        <td key={o.id} className="p-3.5 text-xs text-emerald-900 space-y-1">
                          {o.advantages.map((a) => (
                            <div key={a}>✓ {a}</div>
                          ))}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="p-3.5 font-bold text-forest-800 bg-ivory/60">Risks / Challenges</td>
                      {comparisonResult.opportunities.map((o) => (
                        <td key={o.id} className="p-3.5 text-xs text-terracotta-dark space-y-1">
                          {o.main_challenges.map((r) => (
                            <div key={r}>• {r}</div>
                          ))}
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>

              <p className="text-xs text-charcoal/65 mt-4">{comparisonResult.disclaimer}</p>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Detailed Opportunity Modal (All 14 Fields + Transparent Feasibility) */}
      <AnimatePresence>
        {detailItem && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDetailItem(null)}
              className="fixed inset-0 bg-emeraldDeep/55 backdrop-blur-sm"
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              initial={{ opacity: 0, scale: 0.96, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              className="relative z-10 w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-3xl bg-ivory p-6 sm:p-8 shadow-elevated border border-forest-100 space-y-6"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap gap-2 mb-2">
                    <Badge variant="default">{detailItem.skill_cluster}</Badge>
                    <Badge variant="gold">{detailItem.difficulty_level}</Badge>
                    <Badge variant={detailItem.is_demo ? 'outline' : 'success'}>
                      {detailItem.is_demo ? 'Demo Mode Data' : 'Live Gemini AI'}
                    </Badge>
                  </div>
                  <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-forest-800">
                    {detailItem.business_name}
                  </h2>
                  <p className="text-sm text-charcoal/75 mt-2 leading-relaxed">
                    {detailItem.business_description}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setDetailItem(null)}
                  className="rounded-xl p-2 hover:bg-sage/60"
                  aria-label="Close details"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* MODULE 6: Why this business suits you */}
              <div className="rounded-2xl bg-forest-gradient p-5 text-ivory">
                <p className="text-xs font-bold uppercase tracking-wider text-gold mb-1.5">
                  Why this business suits you
                </p>
                <p className="text-sm leading-relaxed text-ivory/90">{detailItem.why_this_suits_you}</p>
              </div>

              {/* Key metrics */}
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-2xl bg-white border border-forest-100 p-4">
                  <p className="text-[11px] font-bold uppercase text-charcoal/55">Estimated Investment</p>
                  <p className="font-bold text-forest-800 mt-1">{detailItem.investment_label}</p>
                  <p className="text-xs text-charcoal/65 mt-1">{detailItem.budget_compatibility.explanation}</p>
                </div>
                <div className="rounded-2xl bg-white border border-forest-100 p-4">
                  <p className="text-[11px] font-bold uppercase text-charcoal/55">Skill Compatibility</p>
                  <p className="font-bold text-emerald-800 mt-1">
                    {detailItem.skill_compatibility.score}/100 ({detailItem.skill_compatibility.label})
                  </p>
                  <p className="text-xs text-charcoal/65 mt-1">{detailItem.skill_compatibility.explanation}</p>
                </div>
                <div className="rounded-2xl bg-white border border-forest-100 p-4">
                  <p className="text-[11px] font-bold uppercase text-charcoal/55">Est. Monthly Profit</p>
                  <p className="font-bold text-forest-800 mt-1">
                    ~{formatINR(detailItem.estimated_monthly_profit)}/mo
                  </p>
                  <p className="text-xs text-charcoal/65 mt-1">Indicative at steady local demand</p>
                </div>
              </div>

              {/* Target Customers & Required Skills */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl bg-white border border-forest-100 p-4 space-y-2">
                  <p className="text-xs font-bold uppercase text-forest-700 flex items-center gap-1.5">
                    <Target className="h-4 w-4" /> Target Customers
                  </p>
                  <p className="text-sm text-charcoal/80">{detailItem.target_customers}</p>
                </div>
                <div className="rounded-2xl bg-white border border-forest-100 p-4 space-y-2">
                  <p className="text-xs font-bold uppercase text-forest-700 flex items-center gap-1.5">
                    <Users className="h-4 w-4" /> Required Skills
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {detailItem.required_skills.map((s) => (
                      <Badge key={s} variant="default">{s}</Badge>
                    ))}
                  </div>
                </div>
              </div>

              {/* Equipment, Raw Materials & Pricing */}
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-2xl bg-white border border-forest-100 p-4">
                  <p className="text-xs font-bold uppercase text-forest-700 flex items-center gap-1.5 mb-2">
                    <Wrench className="h-4 w-4" /> Equipment
                  </p>
                  <ul className="space-y-1 text-xs text-charcoal/80">
                    {detailItem.equipment_requirements.map((e) => (
                      <li key={e}>• {e}</li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-2xl bg-white border border-forest-100 p-4">
                  <p className="text-xs font-bold uppercase text-forest-700 flex items-center gap-1.5 mb-2">
                    <Package className="h-4 w-4" /> Raw Materials
                  </p>
                  <ul className="space-y-1 text-xs text-charcoal/80">
                    {detailItem.raw_material_requirements.map((m) => (
                      <li key={m}>• {m}</li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-2xl bg-white border border-forest-100 p-4">
                  <p className="text-xs font-bold uppercase text-forest-700 flex items-center gap-1.5 mb-2">
                    <TrendingUp className="h-4 w-4" /> Suggested Pricing
                  </p>
                  <ul className="space-y-1 text-xs text-charcoal/80">
                    {detailItem.suggested_starting_prices.map((p) => (
                      <li key={p}>• {p}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Channels, Advantages & Challenges */}
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-2xl bg-sage/35 p-4">
                  <p className="text-xs font-bold uppercase text-forest-800 mb-2">Acquisition Channels</p>
                  <ul className="space-y-1 text-xs text-forest-900">
                    {detailItem.potential_customer_acquisition_channels.map((c) => (
                      <li key={c}>• {c}</li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-2xl bg-emerald-50 p-4">
                  <p className="text-xs font-bold uppercase text-emerald-900 mb-2">Key Advantages</p>
                  <ul className="space-y-1 text-xs text-emerald-900">
                    {detailItem.advantages.map((a) => (
                      <li key={a}>✓ {a}</li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-2xl bg-terracotta-light/35 p-4">
                  <p className="text-xs font-bold uppercase text-terracotta-dark mb-2">Main Challenges</p>
                  <ul className="space-y-1 text-xs text-terracotta-dark">
                    {detailItem.main_challenges.map((ch) => (
                      <li key={ch}>• {ch}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* MODULE 4: Transparent Feasibility Breakdown */}
              <div className="rounded-2xl bg-white border border-forest-100 p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="font-bold text-forest-800">
                    Transparent Feasibility Breakdown
                  </h4>
                  <Badge variant={scoreTone(detailItem.feasibility.overall_score).badge}>
                    {detailItem.feasibility.overall_score}/100 • {detailItem.feasibility.rating}
                  </Badge>
                </div>
                <div className="space-y-3">
                  {detailItem.feasibility.breakdown.map((f) => {
                    const t = scoreTone(f.score);
                    return (
                      <div key={f.factor} className="space-y-1">
                        <div className="flex justify-between text-xs font-semibold">
                          <span>
                            {f.factor}{' '}
                            <span className="text-charcoal/50">({f.weight_pct}% weight)</span>
                          </span>
                          <span className={t.text}>{f.score}/100</span>
                        </div>
                        <div className="h-2 rounded-full bg-sage/60 overflow-hidden">
                          <div className={`h-full rounded-full ${t.bar}`} style={{ width: `${f.score}%` }} />
                        </div>
                        <p className="text-[11px] text-charcoal/60">{f.note}</p>
                      </div>
                    );
                  })}
                </div>
                <p className="text-[11px] text-charcoal/65 pt-2 border-t border-forest-50">
                  {detailItem.feasibility.disclaimer}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
                <Button variant="outline" onClick={() => handleToggleSave(detailItem)}>
                  {detailItem.is_saved ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
                  {detailItem.is_saved ? 'Saved' : 'Save Opportunity'}
                </Button>
                <Button
                  onClick={() => {
                    setDetailItem(null);
                    navigate('/business-simulator', {
                      state: {
                        idea: {
                          title: detailItem.business_name,
                          min_investment: Math.max(5000, detailItem.min_investment),
                        },
                      },
                    });
                  }}
                >
                  <Calculator className="h-4 w-4" /> Simulate Financials
                </Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
