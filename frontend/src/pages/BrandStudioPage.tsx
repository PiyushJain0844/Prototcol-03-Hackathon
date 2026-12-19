import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  Copy,
  Info,
  Megaphone,
  Package,
  Palette,
  PenTool,
  Sparkles,
} from 'lucide-react';
import { api } from '@/services/api';
import { useApp } from '@/context/AppContext';
import { PageHeader } from '@/components/BrandElements';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Label, Select, Textarea } from '@/components/ui/input';
import { Badge } from '@/components/ui/feedback';
import type { BrandAsset } from '@/types';

export function BrandStudioPage() {
  const { language, profile } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const passed = location.state as {
    business_category?: string;
    business_description?: string;
    target_audience?: string;
  } | null;

  const [category, setCategory] = useState(
    passed?.business_category || 'Tailoring & Fashion Boutique'
  );
  const [description, setDescription] = useState(
    passed?.business_description ||
      profile?.active_business_title ||
      'Custom bridal blouses, hand embroidery accents, and festive ethnic wear tailored at home.'
  );
  const [audience, setAudience] = useState(
    passed?.target_audience || 'Brides, working women & apartment families'
  );
  const [personality, setPersonality] = useState('Warm & Trustworthy');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [current, setCurrent] = useState<BrandAsset | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const list = await api.listBrands().catch(() => []);
      if (list.length > 0) setCurrent(list[0]);
    })();
  }, []);

  const copyText = (key: string, text: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1600);
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await api.generateBrand({
        business_category: category,
        business_description: description,
        business_concept: category,
        target_audience: audience,
        brand_personality: personality,
        preferred_language: language,
      });
      setCurrent(res);
    } catch {
      setErrorMsg('Failed to generate brand identity kit. Please confirm the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  const selectedBrandName = current?.names?.[0]?.name || 'Sakhi Studio';

  return (
    <div className="space-y-6 pb-16">
      <PageHeader
        eyebrow="AI Brand Identity Studio"
        title="Build a cohesive, trustworthy brand identity"
        description="Generate memorable business names, taglines, descriptions, color palettes, detailed text logo concepts, and a copy-ready brand introduction."
        actions={
          current && (
            <Button
              variant="gold"
              onClick={() =>
                navigate('/marketing-studio', {
                  state: {
                    brand_name: selectedBrandName,
                    business_category: current.business_category || category,
                    product_service: description,
                    audience,
                  },
                })
              }
            >
              <Megaphone className="h-4 w-4" /> Create Marketing Copy <ArrowRight className="h-4 w-4" />
            </Button>
          )
        }
      />

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Palette className="h-5 w-5 text-terracotta" /> Brand Brief
          </CardTitle>
          <CardDescription>Uses separate Gemini prompt templates for Naming and Brand Identity.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleGenerate} className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-1.5 lg:col-span-2">
              <Label htmlFor="bs-cat">Business Category</Label>
              <Input id="bs-cat" value={category} onChange={(e) => setCategory(e.target.value)} required />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="bs-pers">Brand Personality</Label>
              <Select id="bs-pers" value={personality} onChange={(e) => setPersonality(e.target.value)}>
                <option value="Warm & Trustworthy">Warm & Trustworthy</option>
                <option value="Premium & Artisanal">Premium & Artisanal</option>
                <option value="Modern & Youthful">Modern & Youthful</option>
                <option value="Organic & Calm">Organic & Calm</option>
                <option value="Bold & Contemporary">Bold & Contemporary</option>
              </Select>
            </div>
            <div className="flex items-end">
              <Button type="submit" disabled={loading} className="w-full h-11">
                {loading ? 'Crafting Identity...' : 'Generate Brand Kit'}
                <Sparkles className="h-4 w-4" />
              </Button>
            </div>
            <div className="space-y-1.5 lg:col-span-2">
              <Label htmlFor="bs-desc">Business Description</Label>
              <Textarea
                id="bs-desc"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="min-h-[76px]"
              />
            </div>
            <div className="space-y-1.5 lg:col-span-2">
              <Label htmlFor="bs-aud">Target Audience</Label>
              <Textarea
                id="bs-aud"
                value={audience}
                onChange={(e) => setAudience(e.target.value)}
                className="min-h-[76px]"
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

      {current ? (
        <div className="space-y-6">
          <div className="rounded-2xl border border-gold/50 bg-gold-light/40 px-4 py-3 text-xs text-forest-900 flex items-center justify-between gap-3">
            <span className="flex items-center gap-2">
              <Info className="h-4 w-4 shrink-0" />
              {current.data_source_note || 'Generated brand identity kit with detailed text logo concepts.'}
            </span>
            <Badge variant={current.is_demo ? 'gold' : 'success'}>
              {current.is_demo ? 'Demo Mode' : 'Live Gemini AI'}
            </Badge>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            {/* 1. Business Names */}
            <Card className="lg:col-span-7">
              <CardHeader>
                <CardTitle>1. Business Name Suggestions</CardTitle>
                <CardDescription>Click the copy button to save your favorite name.</CardDescription>
              </CardHeader>
              <CardContent className="grid gap-3.5 sm:grid-cols-2">
                {current.names.map((item, i) => {
                  const key = `name-${i}`;
                  return (
                    <div
                      key={key}
                      className="rounded-2xl border border-forest-100 bg-ivory/75 p-4 flex flex-col justify-between gap-3 hover:border-forest-400 transition-colors"
                    >
                      <div>
                        <Badge variant="gold" className="mb-2">{item.vibe}</Badge>
                        <h4 className="font-editorial text-xl font-bold text-forest-800">{item.name}</h4>
                        <p className="text-xs text-charcoal/70 mt-1 leading-relaxed">{item.meaning}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => copyText(key, item.name)}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-forest-700 hover:text-forest-900"
                      >
                        {copiedKey === key ? <Check className="h-3.5 w-3.5 text-emerald-700" /> : <Copy className="h-3.5 w-3.5" />}
                        {copiedKey === key ? 'Copied!' : 'Copy name'}
                      </button>
                    </div>
                  );
                })}
              </CardContent>
            </Card>

            {/* 4. Brand Color Palette */}
            <Card className="lg:col-span-5">
              <CardHeader>
                <CardTitle>2. Color Combinations</CardTitle>
                <CardDescription>Click any swatch to copy its hex code.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {current.color_palette.map((c) => (
                  <button
                    key={c.hex}
                    type="button"
                    onClick={() => copyText(c.hex, c.hex)}
                    className="w-full flex items-center gap-3.5 rounded-2xl border border-forest-100 p-2.5 hover:border-forest-300 transition-colors text-left"
                  >
                    <span
                      className="h-11 w-11 rounded-xl border border-black/10 shrink-0"
                      style={{ backgroundColor: c.hex }}
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-sm text-forest-800">{c.name}</p>
                      <p className="text-xs text-charcoal/65 truncate">{c.usage}</p>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-mono font-semibold text-forest-700 pr-1">
                      {copiedKey === c.hex ? <Check className="h-3.5 w-3.5 text-emerald-700" /> : <Copy className="h-3.5 w-3.5" />}
                      {c.hex}
                    </span>
                  </button>
                ))}
              </CardContent>
            </Card>

            {/* 2 & 3. Taglines & Descriptions */}
            <Card className="lg:col-span-6 bg-forest-gradient text-ivory border-transparent">
              <CardHeader className="flex flex-row items-center justify-between gap-2">
                <CardTitle className="text-ivory">3. Taglines & Brand Descriptions</CardTitle>
                <button
                  type="button"
                  onClick={() => copyText('tags', current.taglines.join('\n'))}
                  className="text-xs font-semibold text-gold hover:text-ivory inline-flex items-center gap-1"
                >
                  {copiedKey === 'tags' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  Copy
                </button>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-1.5">
                  {current.taglines.map((tag, i) => (
                    <p key={i} className="font-editorial text-lg text-gold italic">
                      “{tag}”
                    </p>
                  ))}
                </div>
                <div className="space-y-2 pt-3 border-t border-white/15">
                  {(current.brand_descriptions || [current.mission]).map((d, i) => (
                    <p key={i} className="text-sm text-ivory/85 leading-relaxed">
                      {d}
                    </p>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* 6. Brand Introduction Pitch */}
            <Card className="lg:col-span-6">
              <CardHeader className="flex flex-row items-center justify-between gap-2">
                <div>
                  <CardTitle>4. Copy-Ready Brand Introduction</CardTitle>
                  <CardDescription>Use for WhatsApp Business bio, About Us, or customer intros.</CardDescription>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => copyText('intro', current.brand_introduction || current.mission)}
                >
                  {copiedKey === 'intro' ? <Check className="h-3.5 w-3.5 text-emerald-700" /> : <Copy className="h-3.5 w-3.5" />}
                  {copiedKey === 'intro' ? 'Copied' : 'Copy'}
                </Button>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="rounded-2xl bg-ivory p-4 border border-forest-100 text-sm text-charcoal/85 leading-relaxed">
                  {current.brand_introduction || current.mission}
                </div>
                <div className="space-y-2">
                  <p className="text-xs font-bold uppercase tracking-wider text-forest-700 flex items-center gap-1.5">
                    <Package className="h-3.5 w-3.5" /> Packaging Ideas
                  </p>
                  {current.packaging_ideas.map((idea, i) => (
                    <p key={i} className="text-xs text-charcoal/75">• {idea}</p>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* 5. Detailed Logo Concepts (no broken image placeholders) */}
            <Card className="lg:col-span-12">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <PenTool className="h-5 w-5 text-forest-600" /> 5. Detailed Logo Concepts
                </CardTitle>
                <CardDescription>
                  Designer-ready creative briefs you can hand directly to Canva or a local designer (no broken placeholders).
                </CardDescription>
              </CardHeader>
              <CardContent className="grid gap-5 md:grid-cols-2">
                {(current.logo_concepts || []).map((logo, idx) => {
                  const key = `logo-${idx}`;
                  const copyBlob = `${logo.title}\nMotif: ${logo.symbol_motif}\nLayout: ${logo.layout}\nTypography: ${logo.typography}\nColors: ${logo.color_usage}\nSummary: ${logo.description}`;
                  return (
                    <div key={key} className="rounded-2xl border border-forest-200/80 bg-ivory/75 p-5 space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="font-editorial text-lg font-bold text-forest-800">{logo.title}</h4>
                        <button
                          type="button"
                          onClick={() => copyText(key, copyBlob)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-forest-700 hover:text-forest-900"
                        >
                          {copiedKey === key ? <Check className="h-3.5 w-3.5 text-emerald-700" /> : <Copy className="h-3.5 w-3.5" />}
                          {copiedKey === key ? 'Copied' : 'Copy Brief'}
                        </button>
                      </div>
                      <p className="text-xs text-charcoal/80"><strong>Symbol / Motif:</strong> {logo.symbol_motif}</p>
                      <p className="text-xs text-charcoal/80"><strong>Layout:</strong> {logo.layout}</p>
                      <p className="text-xs text-charcoal/80"><strong>Typography:</strong> {logo.typography}</p>
                      <p className="text-xs text-charcoal/80"><strong>Color Usage:</strong> {logo.color_usage}</p>
                      <p className="text-xs text-forest-800 bg-sage/55 rounded-xl p-2.5 leading-relaxed">
                        {logo.description}
                      </p>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          </div>
        </div>
      ) : (
        <Card className="p-10 text-center space-y-3">
          <Palette className="h-10 w-10 text-gold mx-auto" />
          <h3 className="font-editorial text-xl font-semibold text-forest-800">
            Create your first brand identity kit
          </h3>
          <p className="text-sm text-charcoal/70 max-w-md mx-auto">
            Enter your business category and description above, then click “Generate Brand Kit”.
          </p>
        </Card>
      )}
    </div>
  );
}
