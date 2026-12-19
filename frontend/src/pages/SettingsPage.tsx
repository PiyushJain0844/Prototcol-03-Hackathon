import { useState } from 'react';
import { CheckCircle2, Save, Server, ShieldCheck } from 'lucide-react';
import { api } from '@/services/api';
import { useApp } from '@/context/AppContext';
import { PageHeader } from '@/components/BrandElements';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Label, Select } from '@/components/ui/input';
import { Badge } from '@/components/ui/feedback';
import type { LanguageCode } from '@/types';

export function SettingsPage() {
  const { profile, setProfile, language, setLanguage, backendHealth } = useApp();

  const [name, setName] = useState(profile?.name || '');
  const [location, setLocation] = useState(profile?.location || 'Pune, Maharashtra');
  const [budget, setBudget] = useState(profile?.budget || 25000);
  const [skills, setSkills] = useState(profile?.skills?.join(', ') || '');
  const [interests, setInterests] = useState(profile?.interests?.join(', ') || '');
  const [prefLang, setPrefLang] = useState<LanguageCode>(profile?.preferred_language || language);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await api.saveProfile({
        name: name.trim() || 'UdyamSakhi Founder',
        location: location.trim() || 'Pune, Maharashtra',
        budget: Number(budget) || 25000,
        skills: skills.split(',').map((s) => s.trim()).filter(Boolean),
        interests: interests.split(',').map((s) => s.trim()).filter(Boolean),
        preferred_language: prefLang,
        business_preferences: profile?.business_preferences || { work_mode: 'home-based' },
        active_business_title: profile?.active_business_title,
      });
      setProfile(updated);
      setLanguage(prefLang);
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 2500);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <PageHeader
        eyebrow="Workspace Preferences"
        title="Settings & Founder Profile"
        description="Manage your profile details, default language, budget range, and check live backend & AI connection status."
      />

      <Card>
        <CardHeader>
          <CardTitle>Founder Details</CardTitle>
          <CardDescription>Changes persist in SQLite and shape all AI recommendations.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="s-name">Name</Label>
                <Input id="s-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="s-loc">City / District</Label>
                <Input id="s-loc" value={location} onChange={(e) => setLocation(e.target.value)} />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="s-budget">Approximate Budget (₹)</Label>
                <Input id="s-budget" type="number" value={budget} onChange={(e) => setBudget(Number(e.target.value))} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="s-lang">Preferred Language</Label>
                <Select
                  id="s-lang"
                  value={prefLang}
                  onChange={(e) => setPrefLang(e.target.value as LanguageCode)}
                >
                  <option value="en">English</option>
                  <option value="hi">हिंदी (Hindi)</option>
                  <option value="mr">मराठी (Marathi)</option>
                </Select>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="s-skills">Skills (comma separated)</Label>
              <Input id="s-skills" value={skills} onChange={(e) => setSkills(e.target.value)} placeholder="Cooking, tailoring, digital marketing" />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="s-interests">Interests (comma separated)</Label>
              <Input id="s-interests" value={interests} onChange={(e) => setInterests(e.target.value)} placeholder="Wellness, gifting, fashion" />
            </div>

            <div className="flex items-center justify-between pt-2">
              <div className="text-sm font-semibold text-emerald-700 flex items-center gap-1.5">
                {savedNotice && (
                  <>
                    <CheckCircle2 className="h-4 w-4" /> Saved successfully
                  </>
                )}
              </div>
              <Button type="submit" disabled={saving}>
                <Save className="h-4 w-4" />
                {saving ? 'Saving...' : 'Save Preferences'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Server className="h-5 w-5 text-forest-600" /> System Status & AI Layer
          </CardTitle>
          <CardDescription>API keys remain strictly server-side inside `.env`.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl bg-ivory p-4 border border-forest-100">
            <p className="text-xs font-bold uppercase text-charcoal/55">Backend API</p>
            <p className="font-bold text-forest-800 mt-1">
              {backendHealth ? 'Connected (Healthy)' : 'Offline / Connecting'}
            </p>
          </div>
          <div className="rounded-2xl bg-ivory p-4 border border-forest-100">
            <p className="text-xs font-bold uppercase text-charcoal/55">Database</p>
            <p className="font-bold text-forest-800 mt-1">{backendHealth?.database || 'SQLite'}</p>
          </div>
          <div className="rounded-2xl bg-ivory p-4 border border-forest-100">
            <p className="text-xs font-bold uppercase text-charcoal/55">AI Engine Mode</p>
            <div className="mt-1">
              <Badge variant={backendHealth?.ai_mode === 'gemini-live' ? 'success' : 'gold'}>
                <ShieldCheck className="h-3 w-3" />
                {backendHealth?.ai_mode === 'gemini-live'
                  ? `Gemini (${backendHealth.gemini_model})`
                  : 'Curated Multilingual Fallback'}
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
