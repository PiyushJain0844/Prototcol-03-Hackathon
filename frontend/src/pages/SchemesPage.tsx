import { useEffect, useState } from 'react';
import { CheckCircle2, ExternalLink, FileText, Info, Landmark, Search } from 'lucide-react';
import { api } from '@/services/api';
import { PageHeader } from '@/components/BrandElements';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Select } from '@/components/ui/input';
import { Badge, LoadingState } from '@/components/ui/feedback';
import type { SchemeItem } from '@/types';

export function SchemesPage() {
  const [schemes, setSchemes] = useState<SchemeItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await api.getSchemes({
          q: query || undefined,
          category: category === 'All' ? undefined : category,
        });
        if (active) setSchemes(res);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [query, category]);

  const categories = [
    'All',
    'Collateral-Free Loan',
    'Subsidy + Loan',
    'Growth Capital',
    'Training & Grant',
    'Micro-Finance',
    'Business Identity',
    'Artisan Support',
  ];

  return (
    <div className="space-y-6 pb-16">
      <PageHeader
        eyebrow="Government Support Discovery"
        title="Entrepreneurship Schemes & Official Portals"
        description="Reference overview of major Indian schemes supporting women founders — always confirm latest eligibility, subsidy slabs, and deadlines directly on the official .gov.in portal."
      />

      <div className="rounded-2xl border border-gold/55 bg-gold-light/40 px-4 py-3 text-xs text-forest-900 flex items-start gap-2.5">
        <Info className="h-4 w-4 shrink-0 mt-0.5" />
        <p>
          <strong>Verification Notice:</strong> Scheme summaries below are reference guides linking
          directly to official government portals. Live government API feeds are not connected —
          always verify current eligibility, limits, and required documents on the official source before applying.
        </p>
      </div>

      <Card>
        <CardContent className="p-4 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="h-4 w-4 text-charcoal/45 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Mudra, PMEGP, tailoring, SHG, Udyam..."
              className="pl-10"
            />
          </div>
          <Select value={category} onChange={(e) => setCategory(e.target.value)} className="sm:w-64">
            {categories.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </Select>
        </CardContent>
      </Card>

      {loading ? (
        <LoadingState message="Loading scheme directory..." />
      ) : schemes.length === 0 ? (
        <Card className="p-10 text-center">
          <Landmark className="h-10 w-10 text-gold mx-auto mb-3" />
          <p className="font-semibold text-forest-800">No schemes matched your search.</p>
        </Card>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {schemes.map((scheme) => (
            <Card key={scheme.id} className="flex flex-col hover:shadow-elevated transition-shadow">
              <CardHeader>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <Badge variant="default">{scheme.category}</Badge>
                  <Badge variant="gold">{scheme.stage}</Badge>
                </div>
                <CardTitle className="font-editorial text-xl">{scheme.name}</CardTitle>
                <CardDescription>{scheme.agency}</CardDescription>
              </CardHeader>

              <CardContent className="flex-1 flex flex-col justify-between space-y-4">
                <div className="rounded-2xl bg-ivory p-4 border border-forest-100 space-y-1">
                  <p className="text-sm font-bold text-forest-800">{scheme.max_support}</p>
                  <p className="text-xs text-terracotta-dark font-semibold">{scheme.interest_or_subsidy}</p>
                </div>

                {scheme.description && (
                  <p className="text-sm text-charcoal/80 leading-relaxed">{scheme.description}</p>
                )}

                <p className="text-sm text-charcoal/80 leading-relaxed">
                  <span className="font-bold text-forest-800">Eligibility: </span>
                  {scheme.eligibility}
                </p>

                <div className="space-y-1.5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-forest-700">Benefits</p>
                  {(scheme.benefits?.length ? scheme.benefits : scheme.highlights).map((b) => (
                    <div key={b} className="flex items-start gap-2 text-xs text-charcoal/80">
                      <CheckCircle2 className="h-3.5 w-3.5 text-forest-600 shrink-0 mt-0.5" />
                      <span>{b}</span>
                    </div>
                  ))}
                </div>

                {scheme.required_documents && scheme.required_documents.length > 0 && (
                  <div className="rounded-xl bg-sage/40 p-3 space-y-1">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-forest-800 flex items-center gap-1">
                      <FileText className="h-3.5 w-3.5" /> Typical Documents
                    </p>
                    {scheme.required_documents.map((doc) => (
                      <p key={doc} className="text-xs text-forest-900">• {doc}</p>
                    ))}
                  </div>
                )}

                <div className="rounded-xl border border-forest-100 bg-white p-3 space-y-1">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-forest-800">
                    Application Procedure
                  </p>
                  {(scheme.application_procedure && scheme.application_procedure.length > 0
                    ? scheme.application_procedure
                    : [
                        'Verify latest scheme guidelines and eligibility on the official portal below.',
                        'Prepare KYC, bank details, and a simple project/cost summary.',
                        'Apply directly via the official .gov.in portal or authorized bank branch.',
                      ]
                  ).map((step, i) => (
                    <p key={i} className="text-xs text-charcoal/80">
                      {i + 1}. {step}
                    </p>
                  ))}
                </div>

                <div className="pt-2 space-y-2 border-t border-forest-50">
                  <p className="text-[11px] text-charcoal/55">
                    <strong>Verification status:</strong> {scheme.last_verified_date || 'Verify live terms on official portal'}
                  </p>
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs font-medium text-charcoal/65 truncate">Best for: {scheme.best_for}</span>
                    <a
                      href={scheme.official_url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-forest-700 hover:text-forest-900 shrink-0"
                    >
                      Official Source <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
