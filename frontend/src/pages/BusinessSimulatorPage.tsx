import { useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import {
  Area,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertTriangle,
  ArrowRight,
  BookmarkCheck,
  Calculator,
  CheckCircle2,
  IndianRupee,
  Info,
  PieChart as PieIcon,
  Save,
  Sliders,
  Sparkles,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import { api } from '@/services/api';
import { PageHeader, StatCard } from '@/components/BrandElements';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Label } from '@/components/ui/input';
import { Badge } from '@/components/ui/feedback';
import { formatCompactINR, formatINR } from '@/utils';
import type {
  BreakEvenResponse,
  BusinessIdea,
  FinanceSimulateResponse,
  PricingResponse,
  SavedFinancialScenario,
  StartupCostItem,
  StartupCostResponse,
} from '@/types';

type TabKey = 'startup' | 'pricing' | 'simulator' | 'breakeven';

const PIE_COLORS = ['#164B35', '#2E6E4C', '#D6AD60', '#C77B58', '#8AB797', '#B58B3B', '#53906A'];

const DEFAULT_STARTUP_ITEMS: StartupCostItem[] = [
  { key: 'equipment', label: 'Equipment & Tools', amount: 12000, note: 'Sewing machine / stove / grinder / setup tools' },
  { key: 'raw_materials', label: 'Initial Raw Materials', amount: 5500, note: 'First 2–3 weeks of pilot stock' },
  { key: 'packaging', label: 'Packaging Supplies', amount: 2200, note: 'Kraft pouches, boxes, labels, thank-you cards' },
  { key: 'transportation', label: 'Transportation & Sourcing', amount: 1200, note: 'Local market visits & sample deliveries' },
  { key: 'marketing', label: 'Launch Marketing', amount: 1500, note: 'Flyers, sample giveaways, photo backdrop' },
  { key: 'utilities', label: 'Utilities Setup', amount: 900, note: 'Gas cylinder / Wi-Fi / extra power deposit' },
  { key: 'miscellaneous', label: 'Miscellaneous Buffer', amount: 1700, note: 'Registrations, stationery & small surprises' },
];

export function BusinessSimulatorPage() {
  const location = useLocation();
  const passedIdea = (location.state as { idea?: Partial<BusinessIdea> } | null)?.idea;

  const [activeTab, setActiveTab] = useState<TabKey>('simulator');
  const [businessName, setBusinessName] = useState(
    passedIdea?.title || 'Artisanal Homemade Food & Gift Studio'
  );
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [savedScenarios, setSavedScenarios] = useState<SavedFinancialScenario[]>([]);

  // Module 1: Startup Cost Calculator
  const [startupItems, setStartupItems] = useState<StartupCostItem[]>(() => {
    if (passedIdea?.min_investment && passedIdea.min_investment > 0) {
      const target = passedIdea.min_investment;
      return DEFAULT_STARTUP_ITEMS.map((item, idx) => ({
        ...item,
        amount: idx === 0 ? Math.round(target * 0.45) : Math.round((target * 0.55) / 6),
      }));
    }
    return DEFAULT_STARTUP_ITEMS;
  });
  const [startupRes, setStartupRes] = useState<StartupCostResponse | null>(null);

  // Module 2: Product Pricing Calculator
  const [rawMaterialCost, setRawMaterialCost] = useState(650);
  const [labourCost, setLabourCost] = useState(250);
  const [packagingCost, setPackagingCost] = useState(140);
  const [transportCost, setTransportCost] = useState(80);
  const [otherCost, setOtherCost] = useState(80);
  const [batchSize, setBatchSize] = useState(10);
  const [desiredMargin, setDesiredMargin] = useState(40);
  const [pricingRes, setPricingRes] = useState<PricingResponse | null>(null);

  // Modules 3, 4 & 5: Revenue/Profit/What-If Simulator + Break-Even
  const [startupInvestment, setStartupInvestment] = useState(
    passedIdea?.min_investment || 25000
  );
  const [expectedOrders, setExpectedOrders] = useState(150);
  const [sellingPrice, setSellingPrice] = useState(220);
  const [productionUnitCost, setProductionUnitCost] = useState(120);
  const [operatingExpenses, setOperatingExpenses] = useState(6500);
  const [simRes, setSimRes] = useState<FinanceSimulateResponse | null>(null);
  const [beRes, setBeRes] = useState<BreakEvenResponse | null>(null);

  const flashSaved = (msg: string) => {
    setSavedNotice(msg);
    setTimeout(() => setSavedNotice(null), 2600);
  };

  const refreshSaved = async () => {
    const list = await api.listFinancialScenarios().catch(() => []);
    setSavedScenarios(list);
  };

  useEffect(() => {
    refreshSaved();
  }, []);

  // Immediate client-side total for smooth live feedback in Startup Cost table
  const liveStartupTotal = useMemo(
    () => startupItems.reduce((sum, i) => sum + Math.max(0, Number(i.amount) || 0), 0),
    [startupItems]
  );

  // Sync calculators with backend API cleanly (debounced slightly for sliders)
  useEffect(() => {
    const id = setTimeout(() => {
      api
        .calculateStartupCost({ business_name: businessName, items: startupItems })
        .then((res) => setStartupRes(res))
        .catch(() => setErrorMsg('Could not sync startup cost calculation with backend.'));
    }, 180);
    return () => clearTimeout(id);
  }, [businessName, startupItems]);

  useEffect(() => {
    const id = setTimeout(() => {
      api
        .calculatePricing({
          business_name: businessName,
          raw_material_cost: Number(rawMaterialCost) || 0,
          labour_cost: Number(labourCost) || 0,
          packaging_cost: Number(packagingCost) || 0,
          transportation_cost: Number(transportCost) || 0,
          other_expenses: Number(otherCost) || 0,
          batch_size: Math.max(1, Number(batchSize) || 1),
          desired_margin_pct: Math.min(90, Math.max(0, Number(desiredMargin) || 0)),
        })
        .then((res) => setPricingRes(res))
        .catch(() => setErrorMsg('Could not sync pricing calculation with backend.'));
    }, 180);
    return () => clearTimeout(id);
  }, [businessName, rawMaterialCost, labourCost, packagingCost, transportCost, otherCost, batchSize, desiredMargin]);

  useEffect(() => {
    const id = setTimeout(() => {
      api
        .simulateFinance({
          business_name: businessName,
          startup_investment: Math.max(0, Number(startupInvestment) || 0),
          expected_orders: Math.max(0, Number(expectedOrders) || 0),
          selling_price: Math.max(0, Number(sellingPrice) || 0),
          production_cost_per_unit: Math.max(0, Number(productionUnitCost) || 0),
          monthly_operating_expenses: Math.max(0, Number(operatingExpenses) || 0),
        })
        .then((res) => {
          setSimRes(res);
          setBeRes(res.break_even);
          setErrorMsg(null);
        })
        .catch(() => setErrorMsg('Could not reach /api/finance/simulate. Check the backend server.'));
    }, 150);
    return () => clearTimeout(id);
  }, [businessName, startupInvestment, expectedOrders, sellingPrice, productionUnitCost, operatingExpenses]);

  const updateStartupItem = (key: string, field: 'amount' | 'note', value: string | number) => {
    setStartupItems((prev) =>
      prev.map((item) =>
        item.key === key
          ? { ...item, [field]: field === 'amount' ? Math.max(0, Number(value) || 0) : String(value) }
          : item
      )
    );
  };

  const applyStartupToSimulator = () => {
    setStartupInvestment(Math.round(liveStartupTotal));
    setActiveTab('simulator');
    flashSaved(`Applied ${formatINR(liveStartupTotal)} as Startup Investment.`);
  };

  const applyPricingToSimulator = () => {
    if (!pricingRes) return;
    setProductionUnitCost(Math.round(pricingRes.cost_per_product));
    setSellingPrice(Math.round(pricingRes.suggested_selling_price));
    setActiveTab('simulator');
    flashSaved('Applied product unit cost and suggested selling price to simulator.');
  };

  const saveCurrentScenario = async (type: TabKey) => {
    try {
      if (type === 'startup') {
        await api.calculateStartupCost({ business_name: businessName, items: startupItems, save_scenario: true });
      } else if (type === 'pricing') {
        await api.calculatePricing({
          business_name: businessName,
          raw_material_cost: Number(rawMaterialCost) || 0,
          labour_cost: Number(labourCost) || 0,
          packaging_cost: Number(packagingCost) || 0,
          transportation_cost: Number(transportCost) || 0,
          other_expenses: Number(otherCost) || 0,
          batch_size: Math.max(1, Number(batchSize) || 1),
          desired_margin_pct: Math.min(90, Math.max(0, Number(desiredMargin) || 0)),
          save_scenario: true,
        });
      } else if (type === 'breakeven') {
        await api.calculateBreakEven({
          business_name: businessName,
          startup_investment: Number(startupInvestment) || 0,
          monthly_fixed_costs: Number(operatingExpenses) || 0,
          selling_price: Number(sellingPrice) || 0,
          variable_cost_per_unit: Number(productionUnitCost) || 0,
          expected_monthly_units: Number(expectedOrders) || 0,
          save_scenario: true,
        });
      } else {
        await api.simulateFinance({
          business_name: businessName,
          startup_investment: Number(startupInvestment) || 0,
          expected_orders: Number(expectedOrders) || 0,
          selling_price: Number(sellingPrice) || 0,
          production_cost_per_unit: Number(productionUnitCost) || 0,
          monthly_operating_expenses: Number(operatingExpenses) || 0,
          save_scenario: true,
        });
      }
      await refreshSaved();
      flashSaved('Financial snapshot saved to workspace!');
    } catch {
      setErrorMsg('Failed to save snapshot.');
    }
  };

  const handleDeleteScenario = async (id: number) => {
    await api.deleteFinancialScenario(id);
    setSavedScenarios((prev) => prev.filter((s) => s.id !== id));
  };

  const tabs: { key: TabKey; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { key: 'startup', label: 'Startup Costs', icon: IndianRupee },
    { key: 'pricing', label: 'Product Pricing', icon: PieIcon },
    { key: 'simulator', label: 'What-If Simulator', icon: Sliders },
    { key: 'breakeven', label: 'Break-Even Analysis', icon: TrendingUp },
  ];

  return (
    <div className="space-y-6 pb-16">
      <PageHeader
        eyebrow="Financial Intelligence Studio"
        title="Business Simulator & Cost Clarity"
        description="Plan startup costs, price products safely, run live What-If scenarios, and understand your exact break-even point before spending a rupee."
        actions={
          <Button onClick={() => saveCurrentScenario(activeTab)}>
            <Save className="h-4 w-4" /> Save Snapshot
          </Button>
        }
      />

      {/* Business Name & Safety Notice */}
      <div className="grid gap-4 lg:grid-cols-12 items-center">
        <div className="lg:col-span-5">
          <Label htmlFor="sim-bname" className="text-xs uppercase tracking-wider text-charcoal/60">
            Active Business Name
          </Label>
          <Input
            id="sim-bname"
            value={businessName}
            onChange={(e) => setBusinessName(e.target.value)}
            className="mt-1.5 font-semibold"
          />
        </div>
        <div className="lg:col-span-7 rounded-2xl border border-gold/50 bg-gold-light/40 px-4 py-3 text-xs text-forest-900 flex items-start gap-2.5">
          <Info className="h-4 w-4 shrink-0 mt-0.5 text-forest-800" />
          <p>
            <strong>Simulated Estimates Only:</strong> These figures are illustrative calculations
            based on your inputs — not actual market data or guaranteed profits. Always verify real
            supplier prices and local demand.
          </p>
        </div>
      </div>

      {savedNotice && (
        <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-sm font-semibold text-emerald-900 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4" /> {savedNotice}
        </div>
      )}
      {errorMsg && (
        <div className="rounded-2xl bg-red-50 border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-700 flex items-center gap-2">
          <AlertTriangle className="h-4 w-4" /> {errorMsg}
        </div>
      )}

      {/* Module Tabs */}
      <div className="flex flex-wrap gap-2 rounded-2xl bg-white p-1.5 border border-forest-100 shadow-sm w-fit">
        {tabs.map(({ key, label, icon: Icon }) => {
          const active = activeTab === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => setActiveTab(key)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold transition-all ${
                active
                  ? 'bg-forest-600 text-ivory shadow-sm'
                  : 'text-forest-800/80 hover:bg-sage/60'
              }`}
            >
              <Icon className="h-4 w-4" />
              {label}
            </button>
          );
        })}
      </div>

      {/* ================= TAB 1: STARTUP COST CALCULATOR ================= */}
      {activeTab === 'startup' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-7">
            <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
              <div>
                <CardTitle>Editable Startup Expense Table</CardTitle>
                <CardDescription>One-time launch investment (separate from monthly operating expenses).</CardDescription>
              </div>
              <Badge variant="gold">Total: {formatINR(liveStartupTotal)}</Badge>
            </CardHeader>
            <CardContent className="overflow-x-auto">
              <table className="w-full text-sm text-left min-w-[480px]">
                <thead>
                  <tr className="border-b border-forest-100 text-xs uppercase tracking-wider text-charcoal/55">
                    <th className="py-2.5 pr-3">Category</th>
                    <th className="py-2.5 px-3 w-36">Amount (₹)</th>
                    <th className="py-2.5 px-3 w-20 text-right">Share</th>
                    <th className="py-2.5 pl-3">Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-forest-50">
                  {startupItems.map((item) => {
                    const share = liveStartupTotal > 0 ? ((item.amount / liveStartupTotal) * 100).toFixed(1) : '0.0';
                    return (
                      <tr key={item.key}>
                        <td className="py-3 pr-3 font-semibold text-forest-800">{item.label}</td>
                        <td className="py-2 px-3">
                          <Input
                            type="number"
                            min={0}
                            value={item.amount}
                            onChange={(e) => updateStartupItem(item.key, 'amount', e.target.value)}
                            className="h-9"
                          />
                        </td>
                        <td className="py-3 px-3 text-right text-xs font-bold text-forest-700">{share}%</td>
                        <td className="py-2 pl-3">
                          <Input
                            value={item.note}
                            onChange={(e) => updateStartupItem(item.key, 'note', e.target.value)}
                            className="h-9 text-xs"
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-forest-100">
                <div>
                  <p className="text-xs uppercase font-bold text-charcoal/55">Estimated One-Time Startup Investment</p>
                  <p className="font-editorial text-3xl font-bold text-forest-800">{formatINR(liveStartupTotal)}</p>
                </div>
                <Button onClick={applyStartupToSimulator}>
                  Use in Simulator <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card className="lg:col-span-5">
            <CardHeader>
              <CardTitle>Startup Cost Distribution</CardTitle>
              <CardDescription>
                Largest expense: <strong>{startupRes?.largest_cost_category || 'Calculating...'}</strong>
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="h-[260px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={(startupRes?.breakdown || []).filter((b) => b.amount > 0)}
                      dataKey="amount"
                      nameKey="label"
                      cx="50%"
                      cy="50%"
                      innerRadius={56}
                      outerRadius={92}
                      paddingAngle={2}
                    >
                      {(startupRes?.breakdown || [])
                        .filter((b) => b.amount > 0)
                        .map((_, idx) => (
                          <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                        ))}
                    </Pie>
                    <Tooltip formatter={(v: number) => formatINR(v)} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="rounded-2xl bg-sage/45 p-3.5 text-xs text-forest-900 space-y-1">
                <p className="font-bold uppercase tracking-wider text-[11px] mb-1">Assumptions</p>
                {(startupRes?.assumptions || []).map((a) => (
                  <p key={a}>• {a}</p>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* ================= TAB 2: PRODUCT PRICING CALCULATOR ================= */}
      {activeTab === 'pricing' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-5">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calculator className="h-5 w-5 text-forest-600" /> Cost & Margin Inputs
              </CardTitle>
              <CardDescription>Enter per-batch costs and how many units that batch makes.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label htmlFor="p-rm">Raw Material (₹)</Label>
                  <Input id="p-rm" type="number" min={0} value={rawMaterialCost} onChange={(e) => setRawMaterialCost(Number(e.target.value))} />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="p-lb">Labour / Time (₹)</Label>
                  <Input id="p-lb" type="number" min={0} value={labourCost} onChange={(e) => setLabourCost(Number(e.target.value))} />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="p-pk">Packaging (₹)</Label>
                  <Input id="p-pk" type="number" min={0} value={packagingCost} onChange={(e) => setPackagingCost(Number(e.target.value))} />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="p-tr">Transportation (₹)</Label>
                  <Input id="p-tr" type="number" min={0} value={transportCost} onChange={(e) => setTransportCost(Number(e.target.value))} />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="p-ot">Other Expenses (₹)</Label>
                  <Input id="p-ot" type="number" min={0} value={otherCost} onChange={(e) => setOtherCost(Number(e.target.value))} />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="p-bs">Units in Batch</Label>
                  <Input id="p-bs" type="number" min={1} value={batchSize} onChange={(e) => setBatchSize(Math.max(1, Number(e.target.value)))} />
                </div>
              </div>

              <div className="space-y-1.5 pt-2">
                <div className="flex justify-between text-xs font-bold">
                  <Label htmlFor="p-mg">Desired Gross Margin on Price</Label>
                  <span className="text-forest-700">{desiredMargin}%</span>
                </div>
                <input
                  id="p-mg"
                  type="range"
                  min={0}
                  max={85}
                  value={desiredMargin}
                  onChange={(e) => setDesiredMargin(Number(e.target.value))}
                  className="w-full accent-[#164B35]"
                />
              </div>

              <Button className="w-full" onClick={applyPricingToSimulator}>
                Apply Price & Cost to Simulator <ArrowRight className="h-4 w-4" />
              </Button>
            </CardContent>
          </Card>

          <div className="lg:col-span-7 space-y-5">
            {pricingRes && (
              <>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <StatCard label="Batch Prod. Cost" value={formatINR(pricingRes.total_production_cost)} icon={<IndianRupee className="h-4 w-4" />} accent="sage" />
                  <StatCard label="Cost / Product" value={formatINR(pricingRes.cost_per_product)} hint={`${pricingRes.batch_size} units`} icon={<Calculator className="h-4 w-4" />} accent="terracotta" />
                  <StatCard label="Suggested Price" value={formatINR(pricingRes.suggested_selling_price)} hint={`${pricingRes.markup_pct}% markup`} icon={<TrendingUp className="h-4 w-4" />} accent="forest" />
                  <StatCard label="Profit / Sale" value={formatINR(pricingRes.profit_per_sale)} hint={`${pricingRes.achieved_margin_pct}% gross margin`} icon={<Sparkles className="h-4 w-4" />} accent="gold" />
                </div>

                <div className="grid gap-5 md:grid-cols-2">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">Simple Step-by-Step Math</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2.5 text-xs text-charcoal/85 leading-relaxed">
                      {pricingRes.plain_explanation.map((line, i) => (
                        <div key={i} className="rounded-xl bg-ivory border border-forest-100 p-2.5">
                          {line}
                        </div>
                      ))}
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">Unit Cost Breakdown</CardTitle>
                    </CardHeader>
                    <CardContent className="h-[220px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={pricingRes.cost_breakdown}
                            dataKey="amount"
                            nameKey="name"
                            cx="50%"
                            cy="50%"
                            innerRadius={45}
                            outerRadius={78}
                          >
                            {pricingRes.cost_breakdown.map((_, idx) => (
                              <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip formatter={(v: number) => formatINR(v)} />
                          <Legend />
                        </PieChart>
                      </ResponsiveContainer>
                    </CardContent>
                  </Card>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* ================= TAB 3: REVENUE, PROFIT & WHAT-IF SIMULATOR ================= */}
      {activeTab === 'simulator' && (
        <div className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Interactive What-If Sliders */}
            <Card className="lg:col-span-4 h-fit">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Sliders className="h-5 w-5 text-forest-600" /> Interactive What-If Controls
                </CardTitle>
                <CardDescription>Move any slider to update profits, charts & scenarios immediately.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-bold">
                    <Label>Product Selling Price</Label>
                    <span className="text-forest-800">{formatINR(sellingPrice)}</span>
                  </div>
                  <input type="range" min={0} max={1500} step={10} value={sellingPrice} onChange={(e) => setSellingPrice(Number(e.target.value))} className="w-full accent-[#164B35]" />
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-bold">
                    <Label>Material / Production Cost / Unit</Label>
                    <span className="text-terracotta-dark">{formatINR(productionUnitCost)}</span>
                  </div>
                  <input type="range" min={0} max={1200} step={10} value={productionUnitCost} onChange={(e) => setProductionUnitCost(Number(e.target.value))} className="w-full accent-[#C77B58]" />
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-bold">
                    <Label>Expected Monthly Sales / Orders</Label>
                    <span className="text-forest-800">{expectedOrders} orders</span>
                  </div>
                  <input type="range" min={0} max={600} step={5} value={expectedOrders} onChange={(e) => setExpectedOrders(Number(e.target.value))} className="w-full accent-[#164B35]" />
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-bold">
                    <Label>Monthly Operating Expenses</Label>
                    <span className="text-terracotta-dark">{formatINR(operatingExpenses)}</span>
                  </div>
                  <input type="range" min={0} max={60000} step={500} value={operatingExpenses} onChange={(e) => setOperatingExpenses(Number(e.target.value))} className="w-full accent-[#C77B58]" />
                </div>

                <div className="space-y-1.5 pt-2 border-t border-forest-100">
                  <Label htmlFor="sim-inv">One-Time Startup Investment (₹)</Label>
                  <Input
                    id="sim-inv"
                    type="number"
                    min={0}
                    value={startupInvestment}
                    onChange={(e) => setStartupInvestment(Number(e.target.value))}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Clear Financial Distinction KPIs + Charts */}
            <div className="lg:col-span-8 space-y-5">
              {simRes && (
                <>
                  {/* Strictly distinguished 5 financial concepts */}
                  <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-5">
                    <div className="rounded-2xl bg-white border border-forest-100 p-4">
                      <p className="text-[10px] font-bold uppercase text-charcoal/55">Startup Investment</p>
                      <p className="font-editorial text-xl font-bold text-forest-800 mt-1">{formatCompactINR(simRes.startup_investment)}</p>
                      <p className="text-[10px] text-charcoal/55 mt-0.5">One-time capital</p>
                    </div>
                    <div className="rounded-2xl bg-white border border-forest-100 p-4">
                      <p className="text-[10px] font-bold uppercase text-charcoal/55">Operating Expenses</p>
                      <p className="font-editorial text-xl font-bold text-terracotta-dark mt-1">{formatCompactINR(simRes.operating_expenses)}</p>
                      <p className="text-[10px] text-charcoal/55 mt-0.5">Fixed monthly</p>
                    </div>
                    <div className="rounded-2xl bg-white border border-forest-100 p-4">
                      <p className="text-[10px] font-bold uppercase text-charcoal/55">Monthly Revenue</p>
                      <p className="font-editorial text-xl font-bold text-forest-800 mt-1">{formatCompactINR(simRes.monthly_revenue)}</p>
                      <p className="text-[10px] text-charcoal/55 mt-0.5">Total sales</p>
                    </div>
                    <div className="rounded-2xl bg-sage/45 border border-forest-200 p-4">
                      <p className="text-[10px] font-bold uppercase text-forest-800">Gross Profit</p>
                      <p className="font-editorial text-xl font-bold text-forest-900 mt-1">{formatCompactINR(simRes.gross_profit)}</p>
                      <p className="text-[10px] text-forest-700 mt-0.5">{simRes.gross_margin_pct}% margin</p>
                    </div>
                    <div
                      className={`rounded-2xl p-4 border ${
                        simRes.net_profit >= 0
                          ? 'bg-emerald-50 border-emerald-200'
                          : 'bg-red-50 border-red-200'
                      }`}
                    >
                      <p className="text-[10px] font-bold uppercase text-charcoal/65">Net Profit / Loss</p>
                      <p
                        className={`font-editorial text-xl font-bold mt-1 ${
                          simRes.net_profit >= 0 ? 'text-emerald-900' : 'text-red-700'
                        }`}
                      >
                        {formatCompactINR(simRes.net_profit)}
                      </p>
                      <p className="text-[10px] text-charcoal/65 mt-0.5">{simRes.net_margin_pct}% net margin</p>
                    </div>
                  </div>

                  {/* Break-even alert if not achievable */}
                  {!simRes.break_even.achievable && (
                    <div className="rounded-2xl border border-red-200 bg-red-50 p-4 flex items-start gap-2.5 text-sm text-red-800">
                      <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5" />
                      <div>
                        <p className="font-bold">Break-even cannot be achieved under current assumptions</p>
                        <p className="text-xs mt-1">{simRes.break_even.explanation}</p>
                      </div>
                    </div>
                  )}

                  {/* 3 Hypothetical Scenarios */}
                  <div className="grid gap-3.5 md:grid-cols-3">
                    {simRes.scenarios.map((sc) => (
                      <Card
                        key={sc.name}
                        className={`p-4 ${sc.name === 'Moderate' ? 'border-2 border-forest-600 bg-sage/20' : ''}`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <h4 className="font-bold text-forest-800">{sc.name}</h4>
                          <Badge variant={sc.name === 'Optimistic' ? 'success' : sc.name === 'Moderate' ? 'gold' : 'terracotta'}>
                            Hypothetical
                          </Badge>
                        </div>
                        <p className="text-[11px] text-charcoal/60 mb-3">{sc.label}</p>
                        <div className="space-y-1 text-xs">
                          <div className="flex justify-between"><span>Orders</span><strong>{sc.orders}</strong></div>
                          <div className="flex justify-between"><span>Revenue</span><strong>{formatINR(sc.monthly_revenue)}</strong></div>
                          <div className="flex justify-between"><span>Gross Profit</span><strong>{formatINR(sc.gross_profit)}</strong></div>
                          <div className="flex justify-between border-t border-forest-100 pt-1">
                            <span>Net Profit / Loss</span>
                            <strong className={sc.net_profit >= 0 ? 'text-emerald-800' : 'text-red-700'}>
                              {formatINR(sc.net_profit)}
                            </strong>
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>

                  {/* Charts: Revenue vs Expenses + Profit Trend */}
                  <div className="grid gap-5 xl:grid-cols-2">
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-base">Scenario Comparison (Hypothetical)</CardTitle>
                      </CardHeader>
                      <CardContent className="h-[260px]">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={simRes.scenarios}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#dce9dc" />
                            <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                            <YAxis tickFormatter={(v) => `₹${Math.round(v / 1000)}k`} tick={{ fontSize: 11 }} />
                            <Tooltip formatter={(v: number) => formatINR(v)} />
                            <Legend />
                            <Bar dataKey="monthly_revenue" name="Revenue" fill="#164B35" radius={[6, 6, 0, 0]} />
                            <Bar dataKey="total_expenses" name="Total Expenses" fill="#C77B58" radius={[6, 6, 0, 0]} />
                            <Bar dataKey="net_profit" name="Net Profit" fill="#D6AD60" radius={[6, 6, 0, 0]} />
                          </BarChart>
                        </ResponsiveContainer>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader>
                        <CardTitle className="text-base">12-Month Illustrative Profit Trend</CardTitle>
                      </CardHeader>
                      <CardContent className="h-[260px]">
                        <ResponsiveContainer width="100%" height="100%">
                          <ComposedChart data={simRes.monthly_projection}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#dce9dc" />
                            <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                            <YAxis tickFormatter={(v) => `₹${Math.round(v / 1000)}k`} tick={{ fontSize: 11 }} />
                            <Tooltip formatter={(v: number) => formatINR(v)} />
                            <Legend />
                            <Area type="monotone" dataKey="revenue" name="Revenue" fill="#DCE9DC" stroke="#164B35" strokeWidth={2} />
                            <Line type="monotone" dataKey="net_profit" name="Net Profit" stroke="#D6AD60" strokeWidth={2.5} dot={{ r: 2.5 }} />
                            <Line type="monotone" dataKey="cumulative_cashflow" name="Cum. Cashflow" stroke="#C77B58" strokeWidth={2} strokeDasharray="4 4" />
                          </ComposedChart>
                        </ResponsiveContainer>
                      </CardContent>
                    </Card>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ================= TAB 4: BREAK-EVEN ANALYSIS ================= */}
      {activeTab === 'breakeven' && beRes && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              label="Contribution / Unit"
              value={formatINR(beRes.contribution_per_unit)}
              hint={`${beRes.contribution_margin_pct}% of selling price`}
              icon={<IndianRupee className="h-5 w-5" />}
              accent={beRes.contribution_per_unit > 0 ? 'forest' : 'terracotta'}
            />
            <StatCard
              label="Monthly Break-Even"
              value={beRes.achievable && beRes.monthly_break_even_units !== null ? `${beRes.monthly_break_even_units} units` : 'Not Achievable'}
              hint={beRes.monthly_break_even_revenue !== null ? `${formatINR(beRes.monthly_break_even_revenue)} revenue` : 'Raise price or lower cost'}
              icon={<Calculator className="h-5 w-5" />}
              accent={beRes.achievable ? 'gold' : 'terracotta'}
            />
            <StatCard
              label="Startup Recovery"
              value={beRes.investment_recovery_months !== null ? `${beRes.investment_recovery_months} mo` : 'N/A'}
              hint={beRes.investment_recovery_units !== null ? `~${beRes.investment_recovery_units} units` : beRes.status_label}
              icon={<TrendingUp className="h-5 w-5" />}
              accent="sage"
            />
            <StatCard
              label="Monthly Net @ Expected"
              value={formatCompactINR(beRes.monthly_net_profit_at_expected)}
              hint={`At ${expectedOrders} orders/month`}
              icon={beRes.monthly_net_profit_at_expected >= 0 ? <CheckCircle2 className="h-5 w-5" /> : <AlertTriangle className="h-5 w-5" />}
              accent={beRes.monthly_net_profit_at_expected >= 0 ? 'forest' : 'terracotta'}
            />
          </div>

          <div className={`rounded-2xl p-5 border ${beRes.achievable ? 'bg-sage/45 border-forest-200' : 'bg-red-50 border-red-200'}`}>
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
              <Badge variant={beRes.achievable ? 'success' : 'terracotta'}>{beRes.status_label}</Badge>
              <span className="text-xs font-bold text-charcoal/65">
                Formula: Fixed Costs ÷ (Selling Price − Variable Cost per Unit)
              </span>
            </div>
            <p className="text-sm text-charcoal/90 leading-relaxed">{beRes.explanation}</p>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Break-Even Progress Curve</CardTitle>
              <CardDescription>Where the Total Revenue line crosses above Total Cost is your monthly break-even point.</CardDescription>
            </CardHeader>
            <CardContent className="h-[320px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={beRes.curve}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#dce9dc" />
                  <XAxis dataKey="units" label={{ value: 'Monthly Units Sold', position: 'insideBottom', offset: -4, fontSize: 12 }} />
                  <YAxis tickFormatter={(v) => `₹${Math.round(v / 1000)}k`} />
                  <Tooltip formatter={(v: number) => formatINR(v)} labelFormatter={(u) => `${u} units`} />
                  <Legend />
                  <Line type="monotone" dataKey="revenue" name="Total Revenue" stroke="#164B35" strokeWidth={3} dot={{ r: 3 }} />
                  <Line type="monotone" dataKey="total_cost" name="Total Cost (Fixed + Variable)" stroke="#C77B58" strokeWidth={2.5} dot={{ r: 3 }} />
                  <Line type="monotone" dataKey="profit" name="Monthly Profit / Loss" stroke="#D6AD60" strokeWidth={2} strokeDasharray="4 4" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Saved Scenarios History */}
      {savedScenarios.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <BookmarkCheck className="h-5 w-5 text-forest-600" /> Saved Financial Snapshots
            </CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {savedScenarios.slice(0, 6).map((sc) => (
              <div key={sc.id} className="rounded-2xl border border-forest-100 bg-ivory/75 p-3.5 flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <Badge variant="default" className="mb-1.5 capitalize">{sc.scenario_type}</Badge>
                  <p className="font-bold text-sm text-forest-800 truncate">{sc.business_name}</p>
                  <p className="text-[11px] text-charcoal/55 mt-0.5">
                    {new Date(sc.created_at).toLocaleString()}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteScenario(sc.id)}
                  className="p-1.5 rounded-lg text-charcoal/40 hover:text-red-600 hover:bg-red-50"
                  aria-label="Delete saved snapshot"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
