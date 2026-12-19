import { useEffect, useState } from 'react';
import { Check, Copy, Megaphone, Sparkles } from 'lucide-react';
import { api } from '@/services/api';
import { useApp } from '@/context/AppContext';
import { PageHeader } from '@/components/BrandElements';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Label, Select } from '@/components/ui/input';
import { Badge } from '@/components/ui/feedback';
import type { MarketingCampaign } from '@/types';

export function MarketingStudioPage() {
  const { language, profile } = useApp();
  const [brandName, setBrandName] = useState('Sakhi Kitchen Studio');
  const [productService, setProductService] = useState(
    profile?.active_business_title || 'Weekly homemade healthy millet tiffins'
  );
  const [audience, setAudience] = useState('Working women and neighborhood families');
  const [channel, setChannel] = useState('WhatsApp & Instagram');
  const [goal, setGoal] = useState('First 25 pre-orders');
  const [loading, setLoading] = useState(false);
  const [campaign, setCampaign] = useState<MarketingCampaign | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    (async () => {
      const list = await api.listCampaigns().catch(() => []);
      if (list.length > 0) setCampaign(list[0]);
    })();
  }, []);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.generateCampaign({
        brand_name: brandName,
        product_service: productService,
        audience,
        channel,
        goal,
        language,
      });
      setCampaign(res);
    } finally {
      setLoading(false);
    }
  };

  const copyAll = () => {
    if (!campaign) return;
    const text = `${campaign.headline}\n\n${campaign.caption}\n\n${campaign.cta}\n\n${campaign.hashtags.join(' ')}`;
    navigator.clipboard?.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Multilingual Content Studio"
        title="Create ready-to-post marketing campaigns"
        description="Generate crisp WhatsApp broadcasts, Instagram captions, hashtags, and poster headlines in English, Hindi, or Marathi."
      />

      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-5 h-fit">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Megaphone className="h-5 w-5 text-forest-600" /> Campaign Setup
            </CardTitle>
            <CardDescription>Output uses your active language selection above.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleGenerate} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="m-brand">Brand Name</Label>
                <Input id="m-brand" value={brandName} onChange={(e) => setBrandName(e.target.value)} required />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="m-prod">Product / Offer</Label>
                <Input
                  id="m-prod"
                  value={productService}
                  onChange={(e) => setProductService(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="m-aud">Target Audience</Label>
                <Input id="m-aud" value={audience} onChange={(e) => setAudience(e.target.value)} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="m-ch">Channel</Label>
                  <Select id="m-ch" value={channel} onChange={(e) => setChannel(e.target.value)}>
                    <option value="WhatsApp & Instagram">WhatsApp & Instagram</option>
                    <option value="WhatsApp Status">WhatsApp Status</option>
                    <option value="Instagram Reels">Instagram Reels</option>
                    <option value="Community Flyer">Community Flyer</option>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="m-goal">Campaign Goal</Label>
                  <Input id="m-goal" value={goal} onChange={(e) => setGoal(e.target.value)} />
                </div>
              </div>
              <Button type="submit" disabled={loading} className="w-full h-11">
                {loading ? 'Writing Campaign...' : 'Generate Marketing Copy'}
                <Sparkles className="h-4 w-4" />
              </Button>
            </form>
          </CardContent>
        </Card>

        <div className="lg:col-span-7 space-y-5">
          {campaign ? (
            <>
              <Card>
                <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
                  <div>
                    <Badge variant="gold" className="mb-2">
                      {campaign.channel} • {campaign.language.toUpperCase()}
                    </Badge>
                    <CardTitle className="font-editorial text-xl">{campaign.headline}</CardTitle>
                  </div>
                  <Button variant="outline" size="sm" onClick={copyAll}>
                    {copied ? <Check className="h-4 w-4 text-emerald-700" /> : <Copy className="h-4 w-4" />}
                    {copied ? 'Copied!' : 'Copy Post'}
                  </Button>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="rounded-2xl bg-ivory p-4 border border-forest-100">
                    <p className="text-sm leading-relaxed text-charcoal whitespace-pre-line">
                      {campaign.caption}
                    </p>
                  </div>

                  <div className="rounded-2xl bg-sage/55 p-3.5 border border-forest-200/70">
                    <p className="text-xs font-bold uppercase tracking-wider text-forest-800 mb-1">
                      Call to Action
                    </p>
                    <p className="text-sm font-semibold text-forest-900">{campaign.cta}</p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {campaign.hashtags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full bg-sage px-3 py-1 text-xs font-semibold text-forest-800"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Visual Poster Card Preview */}
              <div className="rounded-3xl bg-forest-gradient p-8 text-center text-ivory shadow-elevated border border-gold/30 relative overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-gold via-terracotta to-gold" />
                <p className="text-xs uppercase tracking-[0.25em] text-gold font-semibold mb-3">
                  Shareable Poster Preview
                </p>
                <div className="whitespace-pre-line font-editorial text-2xl sm:text-3xl font-semibold leading-snug">
                  {campaign.poster_copy}
                </div>
                <div className="mt-5 inline-flex items-center rounded-full bg-gold px-5 py-2 text-xs font-bold text-emeraldDeep">
                  {campaign.brand_name}
                </div>
              </div>
            </>
          ) : (
            <Card className="p-12 text-center space-y-3">
              <Megaphone className="h-10 w-10 text-gold mx-auto" />
              <h3 className="font-editorial text-xl font-semibold text-forest-800">
                Your campaign preview appears here
              </h3>
              <p className="text-sm text-charcoal/70 max-w-md mx-auto">
                Fill in your brand and offer on the left to generate localized, share-ready copy.
              </p>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
