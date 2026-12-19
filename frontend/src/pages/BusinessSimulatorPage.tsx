import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import {
  Area,
  Bar,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Calculator, Sparkles, TrendingUp, AlertCircle, CheckCircle2 } from 'lucide-react';
import { api } from '@/services/api';
import { useApp } from '@/context/AppContext';
import { PageHeader, StatCard } from '@/components/BrandElements';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Label } from '@/components/ui/input';
import { Badge } from '@/components/ui/feedback';
import { formatCompactINR, formatINR } from '@/utils';
import type { BusinessIdea, SimulationRecord } from '@/types';

export function BusinessSimulatorPage() {
  const { language } = useApp();
  const location = useLocation();
  const passedIdea = (location.state as { idea?: BusinessIdea } | null)?.idea;

  const [businessName, setBusinessName] = useState(
    passedIdea?.title || 'Artisanal Healthy Tiffin Studio'
  );
  const [initialInvestment, setInitialInvestment] = useState(
    passedIdea?.min_investment || 22000
  );
  const [monthlyFixedCost, setMonthlyFixedCost] = useState(6500);
  const [unitCost, setUnitCost] = useState(95);
  const [sellingPrice, setSellingPrice] = useState(210);
  const [expectedUnits, setExpectedUnits] = useState(180);

  const [result, setResult] = useState<SimulationRecord | null>(null);
  const [history, setHistory] = useState<SimulationRecord[]>([]);
  const [loading, setLoading] = useState(false);

  const runSimulation = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setLoading(true);
    try {
      const sim = await api.evaluateSimulation({
        business_name: businessName,
        initial_investment: Number(initialInvestment),
        monthly_fixed_cost: Number(monthlyFixedCost),
        unit_cost: Number(unitCost),
        selling_price: Number(sellingPrice),
        expected_monthly_units: Number(expectedUnits),
        language,
      });
      setResult(sim);
      setHistory((prev) => [sim, ...prev.filter((h) => h.id !== sim.id)].slice(0, 6));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    (async () => {
      const list = await api.getSimulations().catch(() => []);
      setHistory(list);
      if (list.length > 0 && !passedIdea) {
        setResult(list[0]);
      } else {
        await runSimulation();
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const ratingVariant =
    result?.feasibility_rating === 'High Potential'
      ? 'success'
      : result?.feasibility_rating === 'Promising'
        ? 'gold'
        : 'terracotta';

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Financial Feasibility"
        title="Business & Profit Simulator"
        description="Stress-test your investment, unit costs, selling price, and expected monthly orders before spending a single rupee."
      />

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Controls */}
        <Card className="lg:col-span-4 h-fit">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calculator className="h-5 w-5 text-forest-600" /> Assumptions
            </CardTitle>
            <CardDescription>Adjust realistic values and re-run the 12-month forecast.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={runSimulation} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="bname">Business Concept</Label>
                <Input id="bname" value={businessName} onChange={(e) => setBusinessName(e.target.value)} />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="inv">Initial Setup Investment (₹)</Label>
                <Input
                  id="inv"
                  type="number"
                  value={initialInvestment}
                  onChange={(e) => setInitialInvestment(Number(e.target.value))}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="fixed">Monthly Fixed Costs (₹)</Label>
                <Input
                  id="fixed"
                  type="number"
                  value={monthlyFixedCost}
                  onChange={(e) => setMonthlyFixedCost(Number(e.target.value))}
                />
                <p className="text-[11px] text-charcoal/55">Gas, internet, marketing, rent share, delivery helper</p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="ucost">Cost / Unit (₹)</Label>
                  <Input
                    id="ucost"
                    type="number"
                    value={unitCost}
                    onChange={(e) => setUnitCost(Number(e.target.value))}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="price">Selling Price (₹)</Label>
                  <Input
                    id="price"
                    type="number"
                    value={sellingPrice}
                    onChange={(e) => setSellingPrice(Number(e.target.value))}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between">
                  <Label htmlFor="units">Monthly Orders / Units</Label>
                  <span className="text-xs font-bold text-forest-700">{expectedUnits} units</span>
                </div>
                <input
                  id="units"
                  type="range"
                  min={20}
                  max={600}
                  step={10}
                  value={expectedUnits}
                  onChange={(e) => setExpectedUnits(Number(e.target.value))}
                  className="w-full accent-[#164B35]"
                />
              </div>

              <Button type="submit" disabled={loading} className="w-full h-11">
                {loading ? 'Calculating Forecast...' : 'Run Feasibility Simulation'}
                <Sparkles className="h-4 w-4" />
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Results */}
        <div className="lg:col-span-8 space-y-6">
          {result && (
            <>
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                  label="Monthly Revenue"
                  value={formatCompactINR(result.monthly_revenue)}
                  hint={`${result.expected_monthly_units} orders × ${formatINR(result.selling_price)}`}
                  icon={<TrendingUp className="h-5 w-5" />}
                  accent="forest"
                />
                <StatCard
                  label="Monthly Net Profit"
                  value={formatCompactINR(result.monthly_profit)}
                  hint={`${result.profit_margin_pct}% profit margin`}
                  icon={<Sparkles className="h-5 w-5" />}
                  accent={result.monthly_profit > 0 ? 'gold' : 'terracotta'}
                />
                <StatCard
                  label="Break-Even Payback"
                  value={result.break_even_months >= 99 ? 'N/A' : `${result.break_even_months} mo`}
                  hint={`Need ${result.break_even_units} units/mo`}
                  icon={<Calculator className="h-5 w-5" />}
                  accent="sage"
                />
                <StatCard
                  label="Projected Annual ROI"
                  value={`${result.annual_roi_pct}%`}
                  hint={result.feasibility_rating}
                  icon={
                    result.monthly_profit > 0 ? (
                      <CheckCircle2 className="h-5 w-5" />
                    ) : (
                      <AlertCircle className="h-5 w-5" />
                    )
                  }
                  accent="terracotta"
                />
              </div>

              <Card>
                <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
                  <div>
                    <CardTitle>12-Month Profit & Break-Even Projection</CardTitle>
                    <CardDescription>{result.business_name}</CardDescription>
                  </div>
                  <Badge variant={ratingVariant}>{result.feasibility_rating}</Badge>
                </CardHeader>
                <CardContent className="space-y-5">
                  <div className="h-[310px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <ComposedChart data={result.projection}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#dce9dc" />
                        <XAxis dataKey="month" tick={{ fill: '#252C27', fontSize: 12 }} />
                        <YAxis tickFormatter={(v) => `₹${Math.round(v / 1000)}k`} tick={{ fill: '#252C27', fontSize: 12 }} />
                        <Tooltip
                          formatter={(value: number) => formatINR(value)}
                          contentStyle={{ borderRadius: '14px', border: '1px solid #dce9dc', background: '#fff9ef' }}
                        />
                        <Legend />
                        <Bar dataKey="revenue" name="Revenue" fill="#164B35" radius={[6, 6, 0, 0]} />
                        <Area type="monotone" dataKey="profit" name="Monthly Profit" fill="#D6AD60" fillOpacity={0.28} stroke="#B58B3B" strokeWidth={2} />
                        <Line type="monotone" dataKey="cumulative" name="Cumulative Cashflow" stroke="#C77B58" strokeWidth={2.5} dot={{ r: 3 }} />
                      </ComposedChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="rounded-2xl bg-sage/55 border border-forest-200/70 p-4">
                    <p className="text-xs font-bold uppercase tracking-wider text-forest-800 mb-1">
                      AI Feasibility Note
                    </p>
                    <p className="text-sm text-charcoal/85 leading-relaxed">{result.recommendation}</p>
                  </div>
                </CardContent>
              </Card>
            </>
          )}

          {history.length > 1 && (
            <Card>
              <CardHeader>
                <CardTitle>Recent Saved Simulations</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-3 sm:grid-cols-2">
                {history.slice(0, 4).map((h) => (
                  <button
                    key={h.id}
                    type="button"
                    onClick={() => setResult(h)}
                    className="text-left rounded-2xl border border-forest-100 p-3.5 hover:border-forest-400 transition-colors bg-ivory/60"
                  >
                    <p className="font-bold text-sm text-forest-800 truncate">{h.business_name}</p>
                    <p className="text-xs text-charcoal/65 mt-1">
                      Profit: {formatINR(h.monthly_profit)}/mo • {h.profit_margin_pct}% margin
                    </p>
                  </button>
                ))}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
