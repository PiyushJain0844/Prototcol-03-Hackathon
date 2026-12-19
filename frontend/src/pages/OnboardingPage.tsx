import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowRight, CheckCircle2, Sparkles, MapPin, Wallet, Globe2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input, Label, Select } from '@/components/ui/input';
import { Badge } from '@/components/ui/feedback';
import { api } from '@/services/api';
import { useApp } from '@/context/AppContext';
import type { LanguageCode } from '@/types';

const onboardingSchema = z.object({
  name: z.string().min(2, 'Please enter your full name'),
  location: z.string().min(2, 'Please enter your city or district'),
  budget: z.coerce.number().min(1000, 'Enter an approximate budget of at least ₹1,000'),
  preferred_language: z.enum(['en', 'hi', 'mr']),
  work_mode: z.string(),
  weekly_hours: z.string(),
  customer_focus: z.string(),
});

type OnboardingFormValues = z.infer<typeof onboardingSchema>;

const SKILL_SUGGESTIONS = [
  'Home Cooking & Baking',
  'Tailoring & Embroidery',
  'Beauty & Skincare',
  'Arts, Crafts & Candles',
  'Teaching & Coaching',
  'Social Media & Design',
  'Accounting & Admin',
  'Organic Farming / Spices',
];

const INTEREST_SUGGESTIONS = [
  'Healthy Food & Tiffin',
  'Festive Gifting',
  'Sustainable Fashion',
  'Wellness & Self-Care',
  'Education for Kids',
  'Digital Services',
  'Event Decor',
  'Community Retail',
];

export function OnboardingPage() {
  const navigate = useNavigate();
  const { language, setLanguage, profile, setProfile } = useApp();

  const [selectedSkills, setSelectedSkills] = useState<string[]>(
    profile?.skills?.length ? profile.skills : ['Home Cooking & Baking']
  );
  const [selectedInterests, setSelectedInterests] = useState<string[]>(
    profile?.interests?.length ? profile.interests : ['Healthy Food & Tiffin']
  );
  const [customSkill, setCustomSkill] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<OnboardingFormValues>({
    resolver: zodResolver(onboardingSchema),
    defaultValues: {
      name: profile?.name || '',
      location: profile?.location || 'Pune, Maharashtra',
      budget: profile?.budget || 25000,
      preferred_language: profile?.preferred_language || language,
      work_mode: String(profile?.business_preferences?.work_mode || 'home-based'),
      weekly_hours: String(profile?.business_preferences?.weekly_hours || '15–25 hrs/week'),
      customer_focus: String(profile?.business_preferences?.customer_focus || 'Local community & WhatsApp'),
    },
  });

  const watchedLang = watch('preferred_language');

  const toggleItem = (list: string[], item: string, setter: (v: string[]) => void) => {
    if (list.includes(item)) setter(list.filter((i) => i !== item));
    else setter([...list, item]);
  };

  const addCustomSkill = () => {
    const clean = customSkill.trim();
    if (!clean || selectedSkills.includes(clean)) return;
    setSelectedSkills([...selectedSkills, clean]);
    setCustomSkill('');
  };

  const onSubmit = async (values: OnboardingFormValues) => {
    if (selectedSkills.length === 0) {
      setErrorMsg('Please select or add at least one skill.');
      return;
    }
    setErrorMsg(null);
    setSubmitting(true);
    try {
      const saved = await api.saveProfile({
        name: values.name,
        location: values.location,
        budget: values.budget,
        preferred_language: values.preferred_language,
        skills: selectedSkills,
        interests: selectedInterests.length ? selectedInterests : ['Community Retail'],
        business_preferences: {
          work_mode: values.work_mode,
          weekly_hours: values.weekly_hours,
          customer_focus: values.customer_focus,
        },
      });
      setProfile(saved);
      setLanguage(values.preferred_language);

      // Kick off tailored ideas so the dashboard & discover pages are instantly rich
      await api.discoverIdeas({
        skills: saved.skills,
        interests: saved.interests,
        budget: saved.budget,
        location: saved.location,
        language: saved.preferred_language,
        work_mode: values.work_mode,
      });

      navigate('/dashboard');
    } catch {
      setErrorMsg('Could not save your profile right now. Please confirm the backend server is running.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-hero-gradient min-h-[calc(100vh-5rem)] py-10 sm:py-14 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl">
        <div className="text-center mb-10">
          <span className="section-eyebrow mb-3">
            <Sparkles className="h-3.5 w-3.5 text-terracotta" /> Founder Profile Setup
          </span>
          <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-forest-800">
            Let’s personalize UdyamSakhi for your journey
          </h1>
          <p className="mt-2.5 text-charcoal/70 max-w-xl mx-auto text-sm sm:text-base">
            Share your strengths, starting budget, and preferred language. We’ll instantly tailor
            business ideas, financial estimates, and your 90-day roadmap.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Step 1: Basics */}
          <Card className="glass-panel">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Globe2 className="h-5 w-5 text-forest-600" /> 1. About You & Language
              </CardTitle>
              <CardDescription>Choose the language you are most comfortable reading and planning in.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="name">Your Name</Label>
                  <Input id="name" placeholder="e.g., Priya Deshmukh" {...register('name')} />
                  {errors.name && <p className="text-xs text-red-600">{errors.name.message}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="location" className="flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-forest-600" /> City / District
                  </Label>
                  <Input id="location" placeholder="e.g., Pune, Maharashtra" {...register('location')} />
                  {errors.location && <p className="text-xs text-red-600">{errors.location.message}</p>}
                </div>
              </div>

              <div className="space-y-2.5">
                <Label>Preferred Language</Label>
                <div className="grid grid-cols-3 gap-3">
                  {(
                    [
                      { code: 'en', label: 'English', sub: 'English' },
                      { code: 'hi', label: 'हिंदी', sub: 'Hindi' },
                      { code: 'mr', label: 'मराठी', sub: 'Marathi' },
                    ] as { code: LanguageCode; label: string; sub: string }[]
                  ).map((opt) => {
                    const active = watchedLang === opt.code;
                    return (
                      <button
                        key={opt.code}
                        type="button"
                        onClick={() => {
                          setValue('preferred_language', opt.code);
                          setLanguage(opt.code);
                        }}
                        className={`rounded-2xl border-2 px-3 py-3 text-center transition-all ${
                          active
                            ? 'border-forest-600 bg-sage/60 text-forest-900 shadow-sm'
                            : 'border-forest-100 bg-white hover:border-forest-300'
                        }`}
                      >
                        <p className="font-bold text-base">{opt.label}</p>
                        <p className="text-[11px] text-charcoal/60">{opt.sub}</p>
                      </button>
                    );
                  })}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Step 2: Skills & Interests */}
          <Card className="glass-panel">
            <CardHeader>
              <CardTitle>2. Your Skills & Interests</CardTitle>
              <CardDescription>Select as many as apply — everyday talents make the strongest businesses.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2.5">
                <Label>Existing Skills</Label>
                <div className="flex flex-wrap gap-2">
                  {SKILL_SUGGESTIONS.map((skill) => {
                    const active = selectedSkills.includes(skill);
                    return (
                      <button
                        key={skill}
                        type="button"
                        onClick={() => toggleItem(selectedSkills, skill, setSelectedSkills)}
                        className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold border transition-all ${
                          active
                            ? 'bg-forest-600 text-ivory border-forest-600 shadow-sm'
                            : 'bg-white text-forest-800 border-forest-200 hover:bg-sage/50'
                        }`}
                      >
                        {active && <CheckCircle2 className="h-3.5 w-3.5" />}
                        {skill}
                      </button>
                    );
                  })}
                </div>
                <div className="flex gap-2 pt-2 max-w-md">
                  <Input
                    value={customSkill}
                    onChange={(e) => setCustomSkill(e.target.value)}
                    placeholder="Add another skill (e.g., Mehndi, Pottery)"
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
              </div>

              <div className="space-y-2.5">
                <Label>Business Interests</Label>
                <div className="flex flex-wrap gap-2">
                  {INTEREST_SUGGESTIONS.map((interest) => {
                    const active = selectedInterests.includes(interest);
                    return (
                      <button
                        key={interest}
                        type="button"
                        onClick={() => toggleItem(selectedInterests, interest, setSelectedInterests)}
                        className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold border transition-all ${
                          active
                            ? 'bg-terracotta text-white border-terracotta shadow-sm'
                            : 'bg-white text-forest-800 border-forest-200 hover:bg-sage/50'
                        }`}
                      >
                        {active && <CheckCircle2 className="h-3.5 w-3.5" />}
                        {interest}
                      </button>
                    );
                  })}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Step 3: Budget & Preferences */}
          <Card className="glass-panel">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Wallet className="h-5 w-5 text-forest-600" /> 3. Starting Budget & Preferences
              </CardTitle>
              <CardDescription>We’ll recommend ideas that respect your time, comfort zone, and capital.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="budget">Approximate Budget (₹)</Label>
                <Input id="budget" type="number" step="1000" {...register('budget')} />
                {errors.budget && <p className="text-xs text-red-600">{errors.budget.message}</p>}
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {[10000, 25000, 50000, 100000].map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => setValue('budget', amt)}
                      className="rounded-full bg-sage/80 px-2.5 py-1 text-[11px] font-semibold text-forest-800 hover:bg-sage"
                    >
                      ₹{amt.toLocaleString('en-IN')}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="work_mode">Preferred Work Style</Label>
                <Select id="work_mode" {...register('work_mode')}>
                  <option value="home-based">Home-based / Kitchen Studio</option>
                  <option value="hybrid">Hybrid (Home + Pop-ups / Delivery)</option>
                  <option value="online">Online / Digital Service</option>
                  <option value="local-shop">Local Shop / Boutique</option>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="weekly_hours">Time Available Weekly</Label>
                <Select id="weekly_hours" {...register('weekly_hours')}>
                  <option value="8–15 hrs/week">8–15 hrs/week (Part-time)</option>
                  <option value="15–25 hrs/week">15–25 hrs/week (Balanced)</option>
                  <option value="30+ hrs/week">30+ hrs/week (Full focus)</option>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="customer_focus">Primary Customer Channel</Label>
                <Select id="customer_focus" {...register('customer_focus')}>
                  <option value="Local community & WhatsApp">Local community & WhatsApp</option>
                  <option value="Instagram & Online orders">Instagram & Online orders</option>
                  <option value="Corporate & Festive gifting">Corporate & Festive gifting</option>
                  <option value="B2B local shops">B2B local shops</option>
                </Select>
              </div>
            </CardContent>
          </Card>

          {errorMsg && (
            <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
              {errorMsg}
            </div>
          )}

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
            <div className="flex items-center gap-2 text-xs text-charcoal/70">
              <Badge variant="default">Secure local storage</Badge>
              <span>You can update preferences anytime in Settings.</span>
            </div>
            <Button type="submit" size="lg" disabled={submitting} className="w-full sm:w-auto shadow-elevated">
              {submitting ? 'Personalizing Your Workspace...' : 'Save & Generate Ideas'}
              <ArrowRight className="h-4.5 w-4.5" />
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
