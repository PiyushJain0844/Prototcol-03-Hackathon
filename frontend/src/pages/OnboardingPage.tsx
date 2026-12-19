import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Globe2,
  MapPin,
  Sparkles,
  Wallet,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Label, Select } from '@/components/ui/input';
import { Badge } from '@/components/ui/feedback';
import { api } from '@/services/api';
import { useApp } from '@/context/AppContext';
import type { LanguageCode } from '@/types';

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

const STEPS = [
  { num: 1, title: 'About You', subtitle: 'Name, city & language' },
  { num: 2, title: 'Skills & Interests', subtitle: 'Talents & business type' },
  { num: 3, title: 'Budget & Preferences', subtitle: 'Capital & schedule' },
];

export function OnboardingPage() {
  const navigate = useNavigate();
  const { language, setLanguage, profile, setProfile } = useApp();

  const [step, setStep] = useState<1 | 2 | 3>(1);

  // Step 1
  const [name, setName] = useState(profile?.name || '');
  const [location, setLocation] = useState(profile?.location || '');
  const [prefLang, setPrefLang] = useState<LanguageCode>(profile?.preferred_language || language);
  const [businessStatus, setBusinessStatus] = useState(
    String(profile?.business_preferences?.business_status || 'Just exploring ideas')
  );

  // Step 2
  const [selectedSkills, setSelectedSkills] = useState<string[]>(
    profile?.skills?.length ? profile.skills : []
  );
  const [customSkill, setCustomSkill] = useState('');
  const [selectedInterests, setSelectedInterests] = useState<string[]>(
    profile?.interests?.length ? profile.interests : []
  );
  const [businessType, setBusinessType] = useState<'Online' | 'Offline' | 'Both'>(
    (profile?.business_preferences?.business_type as 'Online' | 'Offline' | 'Both') || 'Both'
  );

  // Step 3
  const [budget, setBudget] = useState<number>(profile?.budget ?? 15000);
  const [workMode, setWorkMode] = useState(
    String(profile?.business_preferences?.work_mode || 'home-based')
  );
  const [weeklyHours, setWeeklyHours] = useState(
    String(profile?.business_preferences?.weekly_hours || '15–25 hrs/week')
  );
  const [customerFocus, setCustomerFocus] = useState(
    String(profile?.business_preferences?.customer_focus || 'Local community & WhatsApp')
  );

  const [submitting, setSubmitting] = useState(false);
  const [stepError, setStepError] = useState<string | null>(null);

  const toggleItem = (list: string[], item: string, setter: (v: string[]) => void) => {
    setter(list.includes(item) ? list.filter((i) => i !== item) : [...list, item]);
    setStepError(null);
  };

  const addCustomSkill = () => {
    const clean = customSkill.trim();
    if (!clean || selectedSkills.includes(clean)) return;
    setSelectedSkills([...selectedSkills, clean]);
    setCustomSkill('');
    setStepError(null);
  };

  const validateAndNext = () => {
    setStepError(null);
    if (step === 1) {
      if (name.trim().length < 2) {
        setStepError('Please enter your name (at least 2 characters).');
        return;
      }
      if (location.trim().length < 2) {
        setStepError('Please enter your city or district so recommendations stay locally relevant.');
        return;
      }
      setStep(2);
    } else if (step === 2) {
      if (selectedSkills.length === 0) {
        setStepError('Please select or add at least one skill to personalize your ideas.');
        return;
      }
      setStep(3);
    }
  };

  const handleFinish = async (e: React.FormEvent) => {
    e.preventDefault();
    setStepError(null);
    if (Number.isNaN(Number(budget)) || Number(budget) < 0) {
      setStepError('Please enter a valid starting budget (₹0 or higher).');
      return;
    }

    setSubmitting(true);
    try {
      const saved = await api.saveProfile({
        name: name.trim(),
        location: location.trim(),
        budget: Number(budget) || 0,
        preferred_language: prefLang,
        skills: selectedSkills,
        interests: selectedInterests.length ? selectedInterests : ['Community Retail'],
        business_preferences: {
          business_status: businessStatus,
          business_type: businessType,
          work_mode: workMode,
          weekly_hours: weeklyHours,
          customer_focus: customerFocus,
        },
      });
      setProfile(saved);
      setLanguage(prefLang);

      // Generate personalized opportunities immediately from onboarding answers
      const mappedPref =
        businessType === 'Online'
          ? 'online'
          : businessType === 'Offline'
            ? workMode === 'local-shop'
              ? 'physical'
              : 'home-based'
            : 'hybrid';

      await api.generateOpportunities({
        skills: saved.skills,
        experience_level:
          businessStatus === 'Already running a small business'
            ? 'experienced'
            : businessStatus === 'Planning my launch'
              ? 'intermediate'
              : 'beginner',
        interests: saved.interests,
        budget: saved.budget,
        location: saved.location,
        preferred_language: prefLang,
        working_hours: weeklyHours,
        business_preference: mappedPref,
      });

      navigate('/dashboard');
    } catch {
      setStepError('Could not save your profile right now. Please confirm the backend API is running and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const progressPct = Math.round((step / 3) * 100);

  return (
    <div className="bg-hero-gradient min-h-[calc(100vh-5rem)] py-10 sm:py-14 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl">
        <div className="text-center mb-8">
          <span className="section-eyebrow mb-3">
            <Sparkles className="h-3.5 w-3.5 text-terracotta" /> 3-Step Founder Setup
          </span>
          <h1 className="font-editorial text-3xl sm:text-4xl font-bold text-forest-800">
            Let’s personalize UdyamSakhi for your journey
          </h1>
          <p className="mt-2 text-charcoal/70 max-w-xl mx-auto text-sm sm:text-base">
            Your answers are preserved across steps and used to tailor your opportunities, roadmap, and AI mentor guidance.
          </p>
        </div>

        {/* Visual 3-Step Progress Bar */}
        <div className="mb-7 space-y-3">
          <div className="grid grid-cols-3 gap-2 sm:gap-4">
            {STEPS.map((s) => {
              const done = step > s.num;
              const active = step === s.num;
              return (
                <button
                  key={s.num}
                  type="button"
                  onClick={() => {
                    if (s.num < step) setStep(s.num as 1 | 2 | 3);
                  }}
                  className={`text-left rounded-2xl border p-3 transition-all ${
                    active
                      ? 'border-forest-600 bg-white shadow-soft'
                      : done
                        ? 'border-emerald-200 bg-sage/55 cursor-pointer'
                        : 'border-forest-100 bg-white/60 opacity-75 cursor-default'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold shrink-0 ${
                        done
                          ? 'bg-emerald-700 text-white'
                          : active
                            ? 'bg-forest-600 text-gold'
                            : 'bg-sage text-forest-800'
                      }`}
                    >
                      {done ? <CheckCircle2 className="h-3.5 w-3.5" /> : s.num}
                    </span>
                    <span className="text-xs sm:text-sm font-bold text-forest-800 truncate">{s.title}</span>
                  </div>
                  <p className="hidden sm:block text-[11px] text-charcoal/60 mt-1 pl-8">{s.subtitle}</p>
                </button>
              );
            })}
          </div>
          <div className="h-2 rounded-full bg-sage/75 overflow-hidden">
            <motion.div
              className="h-full rounded-full bg-forest-600"
              initial={false}
              animate={{ width: `${progressPct}%` }}
              transition={{ duration: 0.35, ease: 'easeOut' }}
            />
          </div>
        </div>

        <form onSubmit={handleFinish}>
          <AnimatePresence mode="wait">
            {/* STEP 1: About You */}
            {step === 1 && (
              <motion.div
                key="step-1"
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -16 }}
                transition={{ duration: 0.22 }}
              >
                <Card className="glass-panel">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Globe2 className="h-5 w-5 text-forest-600" /> Step 1: About You
                    </CardTitle>
                    <CardDescription>Tell us your name, location, preferred language, and where you are today.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-5">
                    <div className="grid gap-5 sm:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="ob-name">Your Name</Label>
                        <Input
                          id="ob-name"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="e.g., Ananya Kulkarni"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="ob-location" className="flex items-center gap-1.5">
                          <MapPin className="h-3.5 w-3.5 text-forest-600" /> City / District
                        </Label>
                        <Input
                          id="ob-location"
                          value={location}
                          onChange={(e) => setLocation(e.target.value)}
                          placeholder="e.g., Pune, Maharashtra"
                        />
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
                        ).map((opt) => (
                          <button
                            key={opt.code}
                            type="button"
                            onClick={() => {
                              setPrefLang(opt.code);
                              setLanguage(opt.code);
                            }}
                            className={`rounded-2xl border-2 px-3 py-3 text-center transition-all ${
                              prefLang === opt.code
                                ? 'border-forest-600 bg-sage/60 text-forest-900 shadow-sm'
                                : 'border-forest-100 bg-white hover:border-forest-300'
                            }`}
                          >
                            <p className="font-bold text-base">{opt.label}</p>
                            <p className="text-[11px] text-charcoal/60">{opt.sub}</p>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="ob-status">Current Business Status</Label>
                      <Select
                        id="ob-status"
                        value={businessStatus}
                        onChange={(e) => setBusinessStatus(e.target.value)}
                      >
                        <option value="Just exploring ideas">Just exploring ideas</option>
                        <option value="Planning my launch">Planning my launch</option>
                        <option value="Already running a small business">Already running a small business</option>
                      </Select>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {/* STEP 2: Skills & Interests */}
            {step === 2 && (
              <motion.div
                key="step-2"
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -16 }}
                transition={{ duration: 0.22 }}
              >
                <Card className="glass-panel">
                  <CardHeader>
                    <CardTitle>Step 2: Skills & Interests</CardTitle>
                    <CardDescription>Select existing skills, add any unique talents, and pick your preferred business format.</CardDescription>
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
                          placeholder="Additional skill (e.g., Mehndi, Pottery)"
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

                    <div className="space-y-2.5">
                      <Label>Preferred Business Type</Label>
                      <div className="grid grid-cols-3 gap-3">
                        {(['Online', 'Offline', 'Both'] as const).map((typeOpt) => (
                          <button
                            key={typeOpt}
                            type="button"
                            onClick={() => setBusinessType(typeOpt)}
                            className={`rounded-2xl border-2 py-3 text-sm font-bold transition-all ${
                              businessType === typeOpt
                                ? 'border-forest-600 bg-sage/60 text-forest-900'
                                : 'border-forest-100 bg-white text-charcoal/80 hover:border-forest-300'
                            }`}
                          >
                            {typeOpt}
                          </button>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {/* STEP 3: Budget & Preferences */}
            {step === 3 && (
              <motion.div
                key="step-3"
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -16 }}
                transition={{ duration: 0.22 }}
              >
                <Card className="glass-panel">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Wallet className="h-5 w-5 text-forest-600" /> Step 3: Budget & Preferences
                    </CardTitle>
                    <CardDescription>Helps us match ideas to your available capital, schedule, and customer style.</CardDescription>
                  </CardHeader>
                  <CardContent className="grid gap-5 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="ob-budget">Available Startup Budget (₹)</Label>
                      <Input
                        id="ob-budget"
                        type="number"
                        min={0}
                        step="500"
                        value={budget}
                        onChange={(e) => setBudget(Number(e.target.value))}
                      />
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {[0, 5000, 15000, 25000, 50000].map((amt) => (
                          <button
                            key={amt}
                            type="button"
                            onClick={() => setBudget(amt)}
                            className="rounded-full bg-sage/80 px-2.5 py-1 text-[11px] font-semibold text-forest-800 hover:bg-sage"
                          >
                            {amt === 0 ? '₹0 (Skill-only)' : `₹${amt.toLocaleString('en-IN')}`}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="ob-workmode">Preferred Working Style</Label>
                      <Select id="ob-workmode" value={workMode} onChange={(e) => setWorkMode(e.target.value)}>
                        <option value="home-based">Home-based / Kitchen Studio</option>
                        <option value="hybrid">Hybrid (Home + Pop-ups / Delivery)</option>
                        <option value="online">Remote / Digital Service</option>
                        <option value="local-shop">Local Shop / Boutique</option>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="ob-hours">Available Time per Week</Label>
                      <Select id="ob-hours" value={weeklyHours} onChange={(e) => setWeeklyHours(e.target.value)}>
                        <option value="8–15 hrs/week">8–15 hrs/week (Part-time)</option>
                        <option value="15–25 hrs/week">15–25 hrs/week (Balanced)</option>
                        <option value="30+ hrs/week">30+ hrs/week (Full focus)</option>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="ob-channel">Preferred Customer Channel</Label>
                      <Select id="ob-channel" value={customerFocus} onChange={(e) => setCustomerFocus(e.target.value)}>
                        <option value="Local community & WhatsApp">Local community & WhatsApp</option>
                        <option value="Instagram & Online orders">Instagram & Online orders</option>
                        <option value="Corporate & Festive gifting">Corporate & Festive gifting</option>
                        <option value="B2B local shops">B2B local shops</option>
                      </Select>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </AnimatePresence>

          {stepError && (
            <div className="mt-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
              {stepError}
            </div>
          )}

          <div className="mt-6 flex flex-col-reverse sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              {step > 1 ? (
                <Button variant="outline" onClick={() => setStep((s) => (s - 1) as 1 | 2)}>
                  <ArrowLeft className="h-4 w-4" /> Back
                </Button>
              ) : (
                <Badge variant="default">Step {step} of 3 • Saved locally</Badge>
              )}
            </div>

            {step < 3 ? (
              <Button size="lg" onClick={validateAndNext} className="w-full sm:w-auto">
                Continue <ArrowRight className="h-4.5 w-4.5" />
              </Button>
            ) : (
              <Button type="submit" size="lg" disabled={submitting} className="w-full sm:w-auto shadow-elevated">
                {submitting ? 'Personalizing Your Workspace...' : 'Save & Generate Opportunities'}
                <ArrowRight className="h-4.5 w-4.5" />
              </Button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
