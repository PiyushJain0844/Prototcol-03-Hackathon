import { useEffect, useState } from 'react';
import { Copy, Check, Package, Palette, Sparkles } from 'lucide-react';
import { api } from '@/services/api';
import { useApp } from '@/context/AppContext';
import { PageHeader } from '@/components/BrandElements';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Label, Select } from '@/components/ui/input';
import { Badge } from '@/components/ui/feedback';
import type { BrandAsset } from '@/types';

export function BrandStudioPage() {
  const { language, profile } = useApp();
  const [concept, setConcept] = useState(
    profile?.active_business_title || 'Homemade millet snacks & healthy masalas'
  );
  const [audience, setAudience] = useState('Working families and health-conscious buyers');
  const [tone, setTone] = useState('Warm & Trustworthy');
  const [loading, setLoading] = useState(false);
  const [current, setCurrent] = useState<BrandAsset | null>(null);
  const [copiedHex, setCopiedHex] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const list = await api.listBrands().catch(() => []);
      if (list.length > 0) setCurrent(list[0]);
    })();
  }, []);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.generateBrand({
        business_concept: concept,
        target_audience: audience,
        tone,
        language,
      });
      setCurrent(res);
    } finally {
      setLoading(false);
    }
  };

  const copyColor = (hex: string) => {
    navigator.clipboard?.writeText(hex);
    setCopiedHex(hex);
    setTimeout(() => setCopiedHex(null), 1500);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Identity Studio"
        title="Establish a memorable brand identity"
        description="Generate startup names, taglines, cohesive color palettes, brand mission, and eco-friendly packaging ideas in seconds."
      />

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Palette className="h-5 w-5 text-terracotta" /> Brand Brief
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleGenerate} className="grid gap-4 md:grid-cols-4">
            <div className="space-y-1.5 md:col-span-2">
              <Label htmlFor="b-concept">What do you sell?</Label>
              <Input id="b-concept" value={concept} onChange={(e) => setConcept(e.target.value)} required />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="b-tone">Brand Personality</Label>
              <Select id="b-tone" value={tone} onChange={(e) => setTone(e.target.value)}>
                <option value="Warm & Trustworthy">Warm & Trustworthy</option>
                <option value="Premium & Artisanal">Premium & Artisanal</option>
                <option value="Modern & Youthful">Modern & Youthful</option>
                <option value="Organic & Calm">Organic & Calm</option>
              </Select>
            </div>
            <div className="flex items-end">
              <Button type="submit" disabled={loading} className="w-full h-11">
                {loading ? 'Crafting Kit...' : 'Generate Brand Kit'}
                <Sparkles className="h-4 w-4" />
              </Button>
            </div>
            <div className="space-y-1.5 md:col-span-4">
              <Label htmlFor="b-aud">Target Audience</Label>
              <Input id="b-aud" value={audience} onChange={(e) => setAudience(e.target.value)} />
            </div>
          </form>
        </CardContent>
      </Card>

      {current ? (
        <div className="grid gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-7">
            <CardHeader>
              <CardTitle>Suggested Brand Names</CardTitle>
              <CardDescription>Click-ready names crafted for “{current.business_concept}”</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-3.5 sm:grid-cols-2">
              {current.names.map((item, i) => (
                <div
                  key={i}
                  className="rounded-2xl border border-forest-100 bg-ivory/75 p-4 hover:border-forest-400 transition-colors"
                >
                  <Badge variant="gold" className="mb-2">{item.vibe}</Badge>
                  <h4 className="font-editorial text-xl font-bold text-forest-800">{item.name}</h4>
                  <p className="text-xs text-charcoal/70 mt-1 leading-relaxed">{item.meaning}</p>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="lg:col-span-5">
            <CardHeader>
              <CardTitle>Color Palette</CardTitle>
              <CardDescription>Click a swatch to copy the hex code</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {current.color_palette.map((c) => (
                <button
                  key={c.hex}
                  type="button"
                  onClick={() => copyColor(c.hex)}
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
                    {copiedHex === c.hex ? <Check className="h-3.5 w-3.5 text-emerald-700" /> : <Copy className="h-3.5 w-3.5" />}
                    {c.hex}
                  </span>
                </button>
              ))}
            </CardContent>
          </Card>

          <Card className="lg:col-span-6 bg-forest-gradient text-ivory border-transparent">
            <CardHeader>
              <CardTitle className="text-ivory">Mission & Taglines</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-ivory/85 leading-relaxed">{current.mission}</p>
              <div className="space-y-2 pt-2 border-t border-white/15">
                {current.taglines.map((tag, i) => (
                  <p key={i} className="font-editorial text-lg text-gold italic">
                    “{tag}”
                  </p>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="lg:col-span-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="h-5 w-5 text-forest-600" /> Packaging & Presentation Ideas
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {current.packaging_ideas.map((idea, i) => (
                <div key={i} className="flex items-start gap-3 rounded-2xl bg-sage/45 p-3.5">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-forest-600 text-ivory text-xs font-bold shrink-0">
                    {i + 1}
                  </span>
                  <p className="text-sm text-forest-900 leading-relaxed">{idea}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      ) : (
        <Card className="p-10 text-center space-y-3">
          <Palette className="h-10 w-10 text-gold mx-auto" />
          <h3 className="font-editorial text-xl font-semibold text-forest-800">
            Create your first brand identity kit
          </h3>
          <p className="text-sm text-charcoal/70 max-w-md mx-auto">
            Describe what you sell above and click “Generate Brand Kit” for instant names, colors,
            taglines, and packaging suggestions.
          </p>
        </Card>
      )}
    </div>
  );
}
