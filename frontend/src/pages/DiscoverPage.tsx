import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  Lightbulb,
  Sparkles,
  TrendingUp,
  Wallet,
  Calculator,
} from 'lucide-react';
import { api } from '@/services/api';
import { useApp } from '@/context/AppContext';
import { PageHeader } from '@/components/BrandElements';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Label, Select } from '@/components/ui/input';
import { Badge, LoadingState } from '@/components/ui/feedback';
import { formatINR } from '@/utils';
import type { BusinessIdea } from '@/types';

export function DiscoverPage() {
  const { language, profile, refreshProfile } = useApp();
  const navigate = useNavigate();

  const [ideas, setIdeas] = useState<BusinessIdea[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  const [skillsInput, setSkillsInput] = useState(
    profile?.skills?.join(', ') || 'Home cooking, healthy snacks, baking'
  );
  const [interestsInput, setInterestsInput] = useState(
    profile?.interests?.join(', ') || 'Wellness, gifting, community retail'
  );
  const [budget, setBudget] = useState<number>(profile?.budget || 25000);
  const [location, setLocation] = useState(profile?.location || 'Pune, Maharashtra');
  const [workMode, setWorkMode] = useState('home-based');

  useEffect(() => {
    (async () => {
      try {
        const data = await api.listIdeas();
        setIdeas(data);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setGenerating(true);
    try {
      const generated = await api.discoverIdeas({
        skills: skillsInput.split(',').map((s) => s.trim()).filter(Boolean),
        interests: interestsInput.split(',').map((s) => s.trim()).filter(Boolean),
        budget: Number(budget) || 25000,
        location,
        language,
        work_mode: workMode,
      });
      setIdeas((prev) => [...generated, ...prev.filter((p) => !generated.some((g) => g.id === p.id))]);
    } finally {
      setGenerating(false);
    }
  };

  const handleSelect = async (idea: BusinessIdea) => {
    await api.selectIdea(idea.id);
    setIdeas((prev) => prev.map((i) => ({ ...i, is_selected: i.id === idea.id })));
    await refreshProfile();
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="AI Business Discovery"
        title="Discover ideas built around your real strengths"
        description="Enter your skills, interests, and comfortable budget to generate practical, high-margin startup ideas in your preferred language."
      />

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-terracotta" /> Match Your Profile
          </CardTitle>
          <CardDescription>Results adapt to English, Hindi, or Marathi based on the top language switcher.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleGenerate} className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
            <div className="space-y-1.5 lg:col-span-2">
              <Label htmlFor="skills">Your Skills (comma separated)</Label>
              <Input
                id="skills"
                value={skillsInput}
                onChange={(e) => setSkillsInput(e.target.value)}
                placeholder="Tailoring, embroidery, cooking..."
              />
            </div>
            <div className="space-y-1.5 lg:col-span-2">
              <Label htmlFor="interests">Interests</Label>
              <Input
                id="interests"
                value={interestsInput}
                onChange={(e) => setInterestsInput(e.target.value)}
                placeholder="Sustainable fashion, healthy food..."
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="budget">Budget (₹)</Label>
              <Input
                id="budget"
                type="number"
                value={budget}
                onChange={(e) => setBudget(Number(e.target.value))}
              />
            </div>
            <div className="space-y-1.5 lg:col-span-2">
              <Label htmlFor="location">Location</Label>
              <Input
                id="location"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
            </div>
            <div className="space-y-1.5 lg:col-span-2">
              <Label htmlFor="mode">Work Mode</Label>
              <Select id="mode" value={workMode} onChange={(e) => setWorkMode(e.target.value)}>
                <option value="home-based">Home-based Studio</option>
                <option value="hybrid">Hybrid (Home + Local Pop-ups)</option>
                <option value="online">Online / Digital Service</option>
              </Select>
            </div>
            <div className="flex items-end">
              <Button type="submit" disabled={generating} className="w-full h-11">
                {generating ? 'Generating...' : 'Generate Ideas'}
                <Lightbulb className="h-4 w-4" />
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {loading ? (
        <LoadingState message="Loading curated business ideas..." />
      ) : ideas.length === 0 ? (
        <Card className="p-10 text-center space-y-3">
          <Lightbulb className="h-10 w-10 text-gold mx-auto" />
          <h3 className="font-editorial text-xl font-semibold text-forest-800">No ideas generated yet</h3>
          <p className="text-sm text-charcoal/70 max-w-md mx-auto">
            Click “Generate Ideas” above to discover tailored business opportunities matched to your budget.
          </p>
        </Card>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {ideas.map((idea) => (
            <Card
              key={idea.id}
              className={`flex flex-col transition-all ${
                idea.is_selected ? 'ring-2 ring-forest-600 border-forest-600 shadow-elevated' : 'hover:shadow-elevated'
              }`}
            >
              <CardHeader>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <Badge variant="default">{idea.category}</Badge>
                  <div className="flex items-center gap-2">
                    <Badge variant="gold">{idea.skill_match}% Match</Badge>
                    {idea.is_selected && (
                      <Badge variant="forest">
                        <CheckCircle2 className="h-3 w-3" /> Selected
                      </Badge>
                    )}
                  </div>
                </div>
                <CardTitle className="font-editorial text-xl">{idea.title}</CardTitle>
                <CardDescription>{idea.summary}</CardDescription>
              </CardHeader>

              <CardContent className="flex-1 flex flex-col justify-between space-y-5">
                <div className="grid grid-cols-3 gap-2.5 rounded-2xl bg-ivory p-3.5 border border-forest-100">
                  <div>
                    <p className="text-[10px] font-bold uppercase text-charcoal/55 flex items-center gap-1">
                      <Wallet className="h-3 w-3" /> Start Cost
                    </p>
                    <p className="text-xs sm:text-sm font-bold text-forest-800 mt-1">
                      {formatINR(idea.min_investment)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase text-charcoal/55 flex items-center gap-1">
                      <TrendingUp className="h-3 w-3" /> Est. Profit
                    </p>
                    <p className="text-xs sm:text-sm font-bold text-emerald-800 mt-1">
                      {formatINR(idea.estimated_monthly_profit)}/mo
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase text-charcoal/55 flex items-center gap-1">
                      <Clock className="h-3 w-3" /> Payback
                    </p>
                    <p className="text-xs sm:text-sm font-bold text-terracotta-dark mt-1">
                      ~{idea.break_even_months} months
                    </p>
                  </div>
                </div>

                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-forest-700 mb-2">
                    First 3 Practical Steps
                  </p>
                  <ul className="space-y-1.5 text-sm text-charcoal/80">
                    {idea.first_steps.map((step, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="h-5 w-5 rounded-full bg-sage text-forest-800 text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                          {i + 1}
                        </span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {idea.revenue_channels.map((ch) => (
                    <span
                      key={ch}
                      className="rounded-lg bg-sage/60 px-2.5 py-1 text-[11px] font-semibold text-forest-800"
                    >
                      {ch}
                    </span>
                  ))}
                </div>

                <div className="flex gap-2.5 pt-2">
                  <Button
                    variant={idea.is_selected ? 'subtle' : 'default'}
                    className="flex-1"
                    onClick={() => handleSelect(idea)}
                  >
                    {idea.is_selected ? 'Active Venture' : 'Choose This Idea'}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => navigate('/business-simulator', { state: { idea } })}
                  >
                    <Calculator className="h-4 w-4" /> Simulate
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
