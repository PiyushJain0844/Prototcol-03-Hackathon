import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import {
  Check,
  Copy,
  Download,
  Edit3,
  History,
  Info,
  Megaphone,
  RefreshCw,
  Save,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { api } from '@/services/api';
import { useApp } from '@/context/AppContext';
import { PageHeader } from '@/components/BrandElements';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Label, Select, Textarea } from '@/components/ui/input';
import { Badge } from '@/components/ui/feedback';
import type { LanguageCode, MarketingCampaign } from '@/types';

const CONTENT_TYPES = [
  'WhatsApp promotional message',
  'Instagram caption',
  'Facebook advertisement',
  'Product description',
  'Promotional announcement',
  'Customer outreach message',
  'Business introduction',
];

export function MarketingStudioPage() {
  const { language: appLanguage, profile } = useApp();
  const location = useLocation();
  const passed = location.state as {
    brand_name?: string;
    business_category?: string;
    product_service?: string;
    audience?: string;
  } | null;

  const [brandName, setBrandName] = useState(passed?.brand_name || 'Sutra & Silk Atelier');
  const [category, setCategory] = useState(passed?.business_category || 'Tailoring & Fashion Boutique');
  const [productService, setProductService] = useState(
    passed?.product_service || profile?.active_business_title || 'Custom bridal blouses & festive ethnic wear'
  );
  const [audience, setAudience] = useState(
    passed?.audience || 'Working women and neighborhood families'
  );
  const [contentType, setContentType] = useState(CONTENT_TYPES[0]);
  const [platform, setPlatform] = useState<'WhatsApp' | 'Instagram' | 'Facebook'>('WhatsApp');
  const [tone, setTone] = useState<'Friendly' | 'Professional' | 'Promotional'>('Friendly');
  const [contentLength, setContentLength] = useState<'Short' | 'Medium' | 'Detailed'>('Medium');
  const [contentLang, setContentLang] = useState<LanguageCode>(appLanguage);
  const [goal, setGoal] = useState('First 25 local orders');

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [campaign, setCampaign] = useState<MarketingCampaign | null>(null);
  const [history, setHistory] = useState<MarketingCampaign[]>([]);
  const [copied, setCopied] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  // Inline Edit state
  const [editing, setEditing] = useState(false);
  const [editHeadline, setEditHeadline] = useState('');
  const [editCaption, setEditCaption] = useState('');
  const [editCta, setEditCta] = useState('');
  const [editPoster, setEditPoster] = useState('');

  useEffect(() => {
    (async () => {
      const list = await api.listCampaigns().catch(() => []);
      setHistory(list);
      if (list.length > 0) setCampaign(list[0]);
    })();
  }, []);

  const flashNotice = (msg: string) => {
    setSavedNotice(msg);
    setTimeout(() => setSavedNotice(null), 2200);
  };

  const generateCopy = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setLoading(true);
    setErrorMsg(null);
    setEditing(false);
    try {
      const res = await api.generateCampaign({
        brand_name: brandName,
        business_category: category,
        product_service: productService,
        audience,
        content_type: contentType,
        platform,
        channel: platform,
        tone,
        content_length: contentLength,
        goal,
        language: contentLang,
      });
      setCampaign(res);
      setHistory((prev) => [res, ...prev.filter((h) => h.id !== res.id)]);
    } catch {
      setErrorMsg('Failed to generate marketing content. Confirm the backend server is running.');
    } finally {
      setLoading(false);
    }
  };

  const startEdit = () => {
    if (!campaign) return;
    setEditHeadline(campaign.headline);
    setEditCaption(campaign.caption);
    setEditCta(campaign.cta);
    setEditPoster(campaign.poster_copy);
    setEditing(true);
  };

  const saveEdit = async () => {
    if (!campaign) return;
    try {
      const updated = await api.updateCampaign(campaign.id, {
        headline: editHeadline,
        caption: editCaption,
        cta: editCta,
        poster_copy: editPoster,
      });
      setCampaign(updated);
      setHistory((prev) => prev.map((h) => (h.id === updated.id ? updated : h)));
      setEditing(false);
      flashNotice('Edits saved to database!');
    } catch {
      setErrorMsg('Could not save your edits.');
    }
  };

  const copyAll = () => {
    if (!campaign) return;
    const text = `${campaign.headline}\n\n${campaign.caption}\n\n${campaign.cta}\n\n${campaign.hashtags.join(' ')}`;
    navigator.clipboard?.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const downloadTxt = () => {
    if (!campaign) return;
    const body = [
      `Brand: ${campaign.brand_name}`,
      `Type: ${campaign.content_type || contentType}`,
      `Platform: ${campaign.platform || campaign.channel}`,
      `Language: ${campaign.language.toUpperCase()} | Tone: ${campaign.tone || tone} | Length: ${campaign.content_length || contentLength}`,
      `----------------------------------------`,
      `HEADLINE:\n${campaign.headline}`,
      `\nCAPTION / MESSAGE:\n${campaign.caption}`,
      `\nCALL TO ACTION:\n${campaign.cta}`,
      `\nHASHTAGS:\n${campaign.hashtags.join(' ')}`,
      `\nPOSTER COPY:\n${campaign.poster_copy}`,
    ].join('\n');

    const blob = new Blob([body], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${campaign.brand_name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${campaign.platform || 'post'}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    flashNotice('Downloaded as .txt file!');
  };

  const handleDelete = async (id: number) => {
    await api.deleteCampaign(id);
    const next = history.filter((h) => h.id !== id);
    setHistory(next);
    if (campaign?.id === id) setCampaign(next[0] || null);
  };

  return (
    <div className="space-y-6 pb-16">
      <PageHeader
        eyebrow="AI Marketing Studio"
        title="Generate, edit, save & download launch campaigns"
        description="Produce ready-to-share WhatsApp, Instagram, and Facebook content in English, Hindi, or Marathi with your chosen tone and length."
      />

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Controls */}
        <Card className="lg:col-span-5 h-fit">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Megaphone className="h-5 w-5 text-forest-600" /> Campaign Builder
            </CardTitle>
            <CardDescription>Connected to your active brand from Brand Studio.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={generateCopy} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="m-brand">Brand Name</Label>
                  <Input id="m-brand" value={brandName} onChange={(e) => setBrandName(e.target.value)} required />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="m-cat">Category</Label>
                  <Input id="m-cat" value={category} onChange={(e) => setCategory(e.target.value)} />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="m-prod">Product / Offer</Label>
                <Input id="m-prod" value={productService} onChange={(e) => setProductService(e.target.value)} required />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="m-ctype">Content Type</Label>
                <Select id="m-ctype" value={contentType} onChange={(e) => setContentType(e.target.value)}>
                  {CONTENT_TYPES.map((ct) => (
                    <option key={ct} value={ct}>{ct}</option>
                  ))}
                </Select>
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <div className="space-y-1.5">
                  <Label htmlFor="m-plat">Platform</Label>
                  <Select
                    id="m-plat"
                    value={platform}
                    onChange={(e) => setPlatform(e.target.value as 'WhatsApp' | 'Instagram' | 'Facebook')}
                  >
                    <option value="WhatsApp">WhatsApp</option>
                    <option value="Instagram">Instagram</option>
                    <option value="Facebook">Facebook</option>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="m-tone">Tone</Label>
                  <Select
                    id="m-tone"
                    value={tone}
                    onChange={(e) => setTone(e.target.value as 'Friendly' | 'Professional' | 'Promotional')}
                  >
                    <option value="Friendly">Friendly</option>
                    <option value="Professional">Professional</option>
                    <option value="Promotional">Promotional</option>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="m-len">Length</Label>
                  <Select
                    id="m-len"
                    value={contentLength}
                    onChange={(e) => setContentLength(e.target.value as 'Short' | 'Medium' | 'Detailed')}
                  >
                    <option value="Short">Short</option>
                    <option value="Medium">Medium</option>
                    <option value="Detailed">Detailed</option>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="m-lang">Output Language</Label>
                  <Select
                    id="m-lang"
                    value={contentLang}
                    onChange={(e) => setContentLang(e.target.value as LanguageCode)}
                  >
                    <option value="en">English</option>
                    <option value="hi">हिंदी (Hindi)</option>
                    <option value="mr">मराठी (Marathi)</option>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="m-goal">Campaign Goal</Label>
                  <Input id="m-goal" value={goal} onChange={(e) => setGoal(e.target.value)} />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="m-aud">Target Audience</Label>
                <Input id="m-aud" value={audience} onChange={(e) => setAudience(e.target.value)} />
              </div>

              <Button type="submit" disabled={loading} className="w-full h-11">
                {loading ? 'Generating Copy...' : 'Generate Marketing Copy'}
                <Sparkles className="h-4 w-4" />
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Preview Card */}
        <div className="lg:col-span-7 space-y-5">
          {savedNotice && (
            <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-sm font-semibold text-emerald-900 flex items-center gap-2">
              <Check className="h-4 w-4" /> {savedNotice}
            </div>
          )}
          {errorMsg && (
            <div className="rounded-2xl bg-red-50 border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-700">
              {errorMsg}
            </div>
          )}

          {campaign ? (
            <>
              <Card>
                <CardHeader className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap gap-1.5">
                      <Badge variant="gold">{campaign.platform || campaign.channel}</Badge>
                      <Badge variant="default">{campaign.content_type || contentType}</Badge>
                      <Badge variant="outline">
                        {campaign.language.toUpperCase()} • {campaign.tone || tone} • {campaign.content_length || contentLength}
                      </Badge>
                    </div>
                    <Badge variant={campaign.is_demo ? 'outline' : 'success'}>
                      {campaign.is_demo ? 'Demo Mode' : 'Live Gemini AI'}
                    </Badge>
                  </div>

                  {!editing ? (
                    <CardTitle className="font-editorial text-xl">{campaign.headline}</CardTitle>
                  ) : (
                    <Input value={editHeadline} onChange={(e) => setEditHeadline(e.target.value)} />
                  )}

                  {/* Action Toolbar: Copy, Regenerate, Edit, Save, Download */}
                  <div className="flex flex-wrap gap-2 pt-1">
                    <Button size="sm" variant="outline" onClick={copyAll}>
                      {copied ? <Check className="h-3.5 w-3.5 text-emerald-700" /> : <Copy className="h-3.5 w-3.5" />}
                      {copied ? 'Copied' : 'Copy'}
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => generateCopy()} disabled={loading}>
                      <RefreshCw className="h-3.5 w-3.5" /> Regenerate
                    </Button>
                    {!editing ? (
                      <Button size="sm" variant="outline" onClick={startEdit}>
                        <Edit3 className="h-3.5 w-3.5" /> Edit
                      </Button>
                    ) : (
                      <Button size="sm" onClick={saveEdit}>
                        <Save className="h-3.5 w-3.5" /> Save Edits
                      </Button>
                    )}
                    <Button size="sm" variant="subtle" onClick={downloadTxt}>
                      <Download className="h-3.5 w-3.5" /> Download .txt
                    </Button>
                  </div>
                </CardHeader>

                <CardContent className="space-y-4">
                  {!editing ? (
                    <>
                      <div className="rounded-2xl bg-ivory p-4 border border-forest-100">
                        <p className="text-sm leading-relaxed text-charcoal whitespace-pre-line">
                          {campaign.caption}
                        </p>
                      </div>
                      <div className="rounded-2xl bg-sage/55 p-3.5 border border-forest-200/70">
                        <p className="text-xs font-bold uppercase tracking-wider text-forest-800 mb-1">Call to Action</p>
                        <p className="text-sm font-semibold text-forest-900">{campaign.cta}</p>
                      </div>
                    </>
                  ) : (
                    <div className="space-y-3">
                      <div className="space-y-1">
                        <Label>Caption / Message</Label>
                        <Textarea value={editCaption} onChange={(e) => setEditCaption(e.target.value)} className="min-h-[140px]" />
                      </div>
                      <div className="space-y-1">
                        <Label>Call to Action</Label>
                        <Input value={editCta} onChange={(e) => setEditCta(e.target.value)} />
                      </div>
                      <div className="space-y-1">
                        <Label>Poster Copy</Label>
                        <Textarea value={editPoster} onChange={(e) => setEditPoster(e.target.value)} className="min-h-[85px]" />
                      </div>
                    </div>
                  )}

                  <div className="flex flex-wrap gap-2">
                    {campaign.hashtags.map((tag) => (
                      <span key={tag} className="rounded-full bg-sage px-3 py-1 text-xs font-semibold text-forest-800">
                        {tag}
                      </span>
                    ))}
                  </div>

                  {campaign.data_source_note && (
                    <p className="text-[11px] text-charcoal/55 flex items-center gap-1.5 pt-1">
                      <Info className="h-3.5 w-3.5" /> {campaign.data_source_note}
                    </p>
                  )}
                </CardContent>
              </Card>

              {/* Shareable Poster Preview Card */}
              <div className="rounded-3xl bg-forest-gradient p-8 text-center text-ivory shadow-elevated border border-gold/30 relative overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-gold via-terracotta to-gold" />
                <p className="text-xs uppercase tracking-[0.25em] text-gold font-semibold mb-3">
                  Shareable Poster Preview
                </p>
                <div className="whitespace-pre-line font-editorial text-2xl sm:text-3xl font-semibold leading-snug">
                  {editing ? editPoster : campaign.poster_copy}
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
                Configure your content type, tone, platform, and language on the left to generate share-ready copy.
              </p>
            </Card>
          )}
        </div>
      </div>

      {/* Saved History */}
      {history.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <History className="h-5 w-5 text-forest-600" /> Saved Marketing History ({history.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {history.slice(0, 9).map((item) => (
              <div
                key={item.id}
                className={`rounded-2xl border p-3.5 transition-all ${
                  campaign?.id === item.id ? 'border-forest-600 bg-sage/30' : 'border-forest-100 bg-ivory/75 hover:border-forest-300'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setCampaign(item);
                      setEditing(false);
                    }}
                    className="text-left flex-1 min-w-0"
                  >
                    <div className="flex flex-wrap gap-1 mb-1">
                      <Badge variant="gold">{item.platform || item.channel}</Badge>
                      <Badge variant="outline">{item.language.toUpperCase()}</Badge>
                    </div>
                    <p className="font-bold text-sm text-forest-800 truncate">{item.headline}</p>
                    <p className="text-[11px] text-charcoal/60 truncate mt-0.5">{item.content_type || 'Campaign'}</p>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    className="p-1.5 rounded-lg text-charcoal/40 hover:text-red-600 hover:bg-red-50"
                    aria-label="Delete campaign"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
