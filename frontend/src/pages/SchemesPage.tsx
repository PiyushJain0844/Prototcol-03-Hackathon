import { useEffect, useState } from 'react';
import { CheckCircle2, ExternalLink, Landmark, Search } from 'lucide-react';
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
    <div className="space-y-6">
      <PageHeader
        eyebrow="Funding & Support Ecosystem"
        title="Government Schemes for Women Entrepreneurs"
        description="Discover collateral-free loans, capital subsidies, toolkit grants, and official registrations built to support women-led businesses in India."
      />

      <Card>
        <CardContent className="p-4 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="h-4 w-4 text-charcoal/45 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Mudra, PMEGP, tailoring, SHG, subsidy..."
              className="pl-10"
            />
          </div>
          <Select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="sm:w-64"
          >
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </Select>
        </CardContent>
      </Card>

      {loading ? (
        <LoadingState message="Searching verified schemes..." />
      ) : schemes.length === 0 ? (
        <Card className="p-10 text-center">
          <Landmark className="h-10 w-10 text-gold mx-auto mb-3" />
          <p className="font-semibold text-forest-800">No schemes matched your search.</p>
          <p className="text-sm text-charcoal/65 mt-1">Try clearing filters or searching another keyword.</p>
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
                <div className="rounded-2xl bg-ivory p-4 border border-forest-100 space-y-1.5">
                  <p className="text-sm font-bold text-forest-800">{scheme.max_support}</p>
                  <p className="text-xs text-terracotta-dark font-semibold">{scheme.interest_or_subsidy}</p>
                </div>

                <p className="text-sm text-charcoal/80 leading-relaxed">
                  <span className="font-bold text-forest-800">Eligibility: </span>
                  {scheme.eligibility}
                </p>

                <ul className="space-y-1.5">
                  {scheme.highlights.map((h) => (
                    <li key={h} className="flex items-start gap-2 text-xs text-charcoal/80">
                      <CheckCircle2 className="h-4 w-4 text-forest-600 shrink-0 mt-0.5" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>

                <div className="pt-2 flex items-center justify-between gap-3 border-t border-forest-50">
                  <span className="text-xs font-medium text-charcoal/60">Best for: {scheme.best_for}</span>
                  <a
                    href={scheme.official_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-forest-700 hover:text-forest-900 shrink-0"
                  >
                    Official Portal <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
