import { useEffect, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Award,
  CheckCircle2,
  Info,
  Plus,
  Receipt,
  ShoppingBag,
  Trash2,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { api } from '@/services/api';
import { PageHeader, StatCard } from '@/components/BrandElements';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Label, Select } from '@/components/ui/input';
import { Badge, Dialog, LoadingState } from '@/components/ui/feedback';
import { formatCompactINR, formatINR } from '@/utils';
import type {
  BusinessExpense,
  BusinessMilestone,
  BusinessOrder,
  GrowthAnalytics,
  GrowthSummary,
  OrderStatus,
  PaymentStatus,
} from '@/types';

const CHART_COLORS = ['#164B35', '#D6AD60', '#C77B58', '#2E6E4C', '#8AB797', '#B58B3B'];

export function GrowthPage() {
  const [summary, setSummary] = useState<GrowthSummary | null>(null);
  const [analytics, setAnalytics] = useState<GrowthAnalytics | null>(null);
  const [orders, setOrders] = useState<BusinessOrder[]>([]);
  const [expenses, setExpenses] = useState<BusinessExpense[]>([]);
  const [milestones, setMilestones] = useState<BusinessMilestone[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'orders' | 'expenses' | 'milestones'>('overview');

  // Dialogs
  const [orderOpen, setOrderOpen] = useState(false);
  const [expenseOpen, setExpenseOpen] = useState(false);
  const [milestoneOpen, setMilestoneOpen] = useState(false);

  // Order form
  const [customerName, setCustomerName] = useState('');
  const [customerContact, setCustomerContact] = useState('');
  const [productName, setProductName] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [unitPrice, setUnitPrice] = useState(350);
  const [orderStatus, setOrderStatus] = useState<OrderStatus>('pending');
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>('unpaid');
  const [orderNotes, setOrderNotes] = useState('');
  const [orderFilter, setOrderFilter] = useState<'all' | OrderStatus>('all');

  // Expense form
  const [expCategory, setExpCategory] = useState('Raw Materials');
  const [expDesc, setExpDesc] = useState('');
  const [expAmount, setExpAmount] = useState(500);

  // Milestone form
  const [msTitle, setMsTitle] = useState('');
  const [msCategory, setMsCategory] = useState('Sales');

  const refreshAll = async () => {
    try {
      const [s, a, o, e, m] = await Promise.all([
        api.getGrowthSummary(),
        api.getGrowthAnalytics(),
        api.listOrders(),
        api.listExpenses(),
        api.listMilestones(),
      ]);
      setSummary(s);
      setAnalytics(a);
      setOrders(o);
      setExpenses(e);
      setMilestones(m);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshAll();
  }, []);

  const submitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.createOrder({
      customer_name: customerName,
      customer_contact: customerContact,
      product_name: productName,
      quantity: Number(quantity) || 1,
      unit_price: Number(unitPrice) || 1,
      order_status: orderStatus,
      payment_status: paymentStatus,
      notes: orderNotes,
    });
    setCustomerName('');
    setCustomerContact('');
    setProductName('');
    setQuantity(1);
    setOrderNotes('');
    setOrderOpen(false);
    await refreshAll();
  };

  const updateOrderFields = async (
    id: number,
    fields: { order_status?: OrderStatus; payment_status?: PaymentStatus }
  ) => {
    await api.updateOrder(id, fields);
    await refreshAll();
  };

  const removeOrder = async (id: number) => {
    await api.deleteOrder(id);
    await refreshAll();
  };

  const submitExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.createExpense({
      category: expCategory,
      description: expDesc,
      amount: Number(expAmount) || 1,
    });
    setExpDesc('');
    setExpAmount(500);
    setExpenseOpen(false);
    await refreshAll();
  };

  const removeExpense = async (id: number) => {
    await api.deleteExpense(id);
    await refreshAll();
  };

  const submitMilestone = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.createMilestone({ title: msTitle, category: msCategory });
    setMsTitle('');
    setMilestoneOpen(false);
    await refreshAll();
  };

  if (loading) return <LoadingState message="Loading actual recorded business performance..." />;

  return (
    <div className="space-y-6 pb-16">
      <PageHeader
        eyebrow="Actual Business Records"
        title="Business Growth & Order Tracker"
        description="Log real orders, payments, expenses, and milestones. All figures below reflect your actual recorded data — strictly separate from simulator estimates."
        actions={
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={() => setExpenseOpen(true)}>
              <Receipt className="h-4 w-4" /> Add Expense
            </Button>
            <Button variant="subtle" size="sm" onClick={() => setMilestoneOpen(true)}>
              <Award className="h-4 w-4" /> Add Milestone
            </Button>
            <Button size="sm" onClick={() => setOrderOpen(true)}>
              <Plus className="h-4 w-4" /> Add Order
            </Button>
          </div>
        }
      />

      {/* Explicit Actual vs Simulated badge */}
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50/80 px-4 py-3 text-xs text-emerald-950 flex flex-wrap items-center justify-between gap-2">
        <span className="flex items-center gap-2">
          <Info className="h-4 w-4 shrink-0" />
          {summary?.data_note || 'Figures strictly represent user-recorded actual orders and expenses.'}
        </span>
        <Badge variant="success">Actual Recorded Data</Badge>
      </div>

      {/* KPI Row */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Recorded Revenue"
          value={formatCompactINR(summary?.total_revenue || 0)}
          hint={`Collected (Paid): ${formatINR(summary?.collected_revenue || 0)}`}
          icon={<TrendingUp className="h-5 w-5" />}
          accent="forest"
        />
        <StatCard
          label="Recorded Expenses"
          value={formatCompactINR(summary?.total_expenses || 0)}
          hint="All logged bills & materials"
          icon={<Receipt className="h-5 w-5" />}
          accent="terracotta"
        />
        <StatCard
          label="Estimated Net Profit"
          value={formatCompactINR(summary?.estimated_net_profit || 0)}
          hint="Revenue minus logged expenses"
          icon={<Wallet className="h-5 w-5" />}
          accent={(summary?.estimated_net_profit || 0) >= 0 ? 'gold' : 'terracotta'}
        />
        <StatCard
          label="Total Orders"
          value={summary?.order_count || 0}
          hint={`${summary?.delivered_orders || 0} delivered • ${summary?.pending_orders || 0} pending`}
          icon={<ShoppingBag className="h-5 w-5" />}
          accent="sage"
        />
      </div>

      {/* Tabs */}
      <div className="inline-flex flex-wrap gap-1.5 rounded-2xl bg-white p-1.5 border border-forest-100 shadow-sm">
        {(
          [
            { k: 'overview', l: 'Analytics Overview' },
            { k: 'orders', l: `Orders (${orders.length})` },
            { k: 'expenses', l: `Expenses (${expenses.length})` },
            { k: 'milestones', l: `Milestones (${milestones.length})` },
          ] as const
        ).map((t) => (
          <button
            key={t.k}
            type="button"
            onClick={() => setActiveTab(t.k)}
            className={`rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold transition-all ${
              activeTab === t.k ? 'bg-forest-600 text-ivory' : 'text-forest-800 hover:bg-sage/60'
            }`}
          >
            {t.l}
          </button>
        ))}
      </div>

      {/* OVERVIEW CHARTS */}
      {activeTab === 'overview' && (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Monthly Actual Performance</CardTitle>
              <CardDescription>Recorded revenue vs expenses by month</CardDescription>
            </CardHeader>
            <CardContent className="h-[290px]">
              {(analytics?.monthly_performance || []).length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center text-sm text-charcoal/60 gap-3">
                  <p>No actual orders or expenses logged yet.</p>
                  <Button size="sm" onClick={() => setOrderOpen(true)}>Record Your First Order</Button>
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analytics?.monthly_performance}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#dce9dc" />
                    <XAxis dataKey="period" tick={{ fontSize: 12 }} />
                    <YAxis tickFormatter={(v) => `₹${Math.round(v / 1000)}k`} tick={{ fontSize: 11 }} />
                    <Tooltip formatter={(v: number) => formatINR(v)} />
                    <Legend />
                    <Bar dataKey="revenue" name="Revenue" fill="#164B35" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="expenses" name="Expenses" fill="#C77B58" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="profit" name="Net Profit" fill="#D6AD60" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Expense Breakdown by Category</CardTitle>
              <CardDescription>See where your actual working capital goes</CardDescription>
            </CardHeader>
            <CardContent className="h-[290px]">
              {(analytics?.expense_breakdown || []).length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center text-sm text-charcoal/60 gap-3">
                  <p>Log raw materials, packaging, or delivery bills to view breakdown.</p>
                  <Button size="sm" variant="outline" onClick={() => setExpenseOpen(true)}>Add First Expense</Button>
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={analytics?.expense_breakdown}
                      dataKey="amount"
                      nameKey="category"
                      cx="50%"
                      cy="50%"
                      innerRadius={52}
                      outerRadius={92}
                    >
                      {(analytics?.expense_breakdown || []).map((_, i) => (
                        <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(v: number) => formatINR(v)} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>

          {(analytics?.product_sales || []).length > 0 && (
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Top Product / Service Sales</CardTitle>
              </CardHeader>
              <CardContent className="h-[250px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analytics?.product_sales}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#dce9dc" />
                    <XAxis dataKey="product" tick={{ fontSize: 12 }} />
                    <YAxis tickFormatter={(v) => `₹${Math.round(v / 1000)}k`} tick={{ fontSize: 11 }} />
                    <Tooltip formatter={(v: number) => formatINR(v)} />
                    <Bar dataKey="revenue" name="Sales Revenue" fill="#164B35" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* ORDERS MANAGEMENT */}
      {activeTab === 'orders' && (
        <Card>
          <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <CardTitle>Customer Order History</CardTitle>
              <CardDescription>Filter by status and update fulfillment or payment inline.</CardDescription>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex flex-wrap gap-1 rounded-full bg-ivory p-1 border border-forest-200">
                {(['all', 'pending', 'in_progress', 'delivered', 'cancelled'] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setOrderFilter(st)}
                    className={`rounded-full px-2.5 py-1 text-[11px] font-semibold capitalize transition-colors ${
                      orderFilter === st ? 'bg-forest-600 text-ivory' : 'text-forest-800 hover:bg-sage/60'
                    }`}
                  >
                    {st.replace('_', ' ')}
                  </button>
                ))}
              </div>
              <Button size="sm" onClick={() => setOrderOpen(true)}>
                <Plus className="h-4 w-4" /> New Order
              </Button>
            </div>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            {orders.filter((o) => orderFilter === 'all' || o.order_status === orderFilter).length === 0 ? (
              <p className="text-sm text-charcoal/65 text-center py-8">No orders match this filter yet.</p>
            ) : (
              <table className="w-full text-sm text-left min-w-[720px]">
                <thead>
                  <tr className="border-b border-forest-100 text-xs uppercase tracking-wider text-charcoal/55">
                    <th className="py-2.5 pr-3">Customer</th>
                    <th className="py-2.5 px-3">Product</th>
                    <th className="py-2.5 px-3">Total</th>
                    <th className="py-2.5 px-3">Order Status</th>
                    <th className="py-2.5 px-3">Payment</th>
                    <th className="py-2.5 pl-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-forest-50">
                  {orders
                    .filter((o) => orderFilter === 'all' || o.order_status === orderFilter)
                    .map((ord) => (
                    <tr key={ord.id}>
                      <td className="py-3 pr-3">
                        <p className="font-bold text-forest-800">{ord.customer_name}</p>
                        <p className="text-[11px] text-charcoal/55">{ord.customer_contact || ord.order_date}</p>
                      </td>
                      <td className="py-3 px-3">
                        <p className="font-medium">{ord.product_name}</p>
                        <p className="text-[11px] text-charcoal/55">
                          {ord.quantity} × {formatINR(ord.unit_price)}
                          {ord.notes ? ` • ${ord.notes}` : ''}
                        </p>
                      </td>
                      <td className="py-3 px-3 font-bold text-forest-800">{formatINR(ord.total_amount)}</td>
                      <td className="py-3 px-3">
                        <Select
                          className="h-8 text-xs w-32"
                          value={ord.order_status}
                          onChange={(e) => updateOrderFields(ord.id, { order_status: e.target.value as OrderStatus })}
                        >
                          <option value="pending">Pending</option>
                          <option value="in_progress">In Progress</option>
                          <option value="delivered">Delivered</option>
                          <option value="cancelled">Cancelled</option>
                        </Select>
                      </td>
                      <td className="py-3 px-3">
                        <Select
                          className="h-8 text-xs w-28"
                          value={ord.payment_status}
                          onChange={(e) => updateOrderFields(ord.id, { payment_status: e.target.value as PaymentStatus })}
                        >
                          <option value="unpaid">Unpaid</option>
                          <option value="partial">Partial</option>
                          <option value="paid">Paid</option>
                        </Select>
                      </td>
                      <td className="py-3 pl-3 text-right">
                        <button
                          type="button"
                          onClick={() => removeOrder(ord.id)}
                          className="p-1.5 rounded-lg text-charcoal/40 hover:text-red-600 hover:bg-red-50"
                          aria-label="Delete order"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </CardContent>
        </Card>
      )}

      {/* EXPENSES */}
      {activeTab === 'expenses' && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Expense Log</CardTitle>
              <CardDescription>Track raw materials, packaging, travel, and utilities.</CardDescription>
            </div>
            <Button size="sm" onClick={() => setExpenseOpen(true)}>
              <Plus className="h-4 w-4" /> Add Expense
            </Button>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {expenses.length === 0 ? (
              <p className="text-sm text-charcoal/65 text-center py-8">No expenses logged yet.</p>
            ) : (
              expenses.map((exp) => (
                <div key={exp.id} className="rounded-2xl border border-forest-100 bg-ivory/65 px-4 py-3 flex items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 mb-0.5">
                      <Badge variant="default">{exp.category}</Badge>
                      <span className="text-[11px] text-charcoal/55">{exp.expense_date}</span>
                    </div>
                    <p className="font-semibold text-sm text-forest-800">{exp.description}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-terracotta-dark">{formatINR(exp.amount)}</span>
                    <button
                      type="button"
                      onClick={() => removeExpense(exp.id)}
                      className="p-1.5 rounded-lg text-charcoal/40 hover:text-red-600 hover:bg-red-50"
                      aria-label="Delete expense"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      )}

      {/* MILESTONES */}
      {activeTab === 'milestones' && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Business Milestones</CardTitle>
              <CardDescription>Celebrate wins like first 10 orders, Udyam certificate, or festival sell-out.</CardDescription>
            </div>
            <Button size="sm" onClick={() => setMilestoneOpen(true)}>
              <Plus className="h-4 w-4" /> Log Milestone
            </Button>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-2">
            {milestones.length === 0 ? (
              <p className="text-sm text-charcoal/65 text-center py-8 sm:col-span-2">No milestones recorded yet.</p>
            ) : (
              milestones.map((ms) => (
                <div key={ms.id} className="rounded-2xl border border-forest-100 bg-sage/35 p-4 flex items-start gap-3">
                  <CheckCircle2 className="h-5 w-5 text-emerald-700 shrink-0 mt-0.5" />
                  <div>
                    <Badge variant="gold" className="mb-1">{ms.category}</Badge>
                    <p className="font-bold text-sm text-forest-800">{ms.title}</p>
                    <p className="text-[11px] text-charcoal/60 mt-0.5">{ms.milestone_date}</p>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      )}

      {/* Add Order Dialog */}
      <Dialog open={orderOpen} onClose={() => setOrderOpen(false)} title="Record Customer Order" description="Adds real order & revenue to your actual business tracker.">
        <form onSubmit={submitOrder} className="space-y-3.5">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label>Customer Name</Label>
              <Input value={customerName} onChange={(e) => setCustomerName(e.target.value)} required placeholder="e.g., Meera K." />
            </div>
            <div className="space-y-1">
              <Label>Contact (optional)</Label>
              <Input value={customerContact} onChange={(e) => setCustomerContact(e.target.value)} placeholder="WhatsApp / Note" />
            </div>
          </div>
          <div className="space-y-1">
            <Label>Product / Service</Label>
            <Input value={productName} onChange={(e) => setProductName(e.target.value)} required placeholder="e.g., Embroidered Blouse" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label>Quantity</Label>
              <Input type="number" min={1} value={quantity} onChange={(e) => setQuantity(Number(e.target.value))} required />
            </div>
            <div className="space-y-1">
              <Label>Unit Price (₹)</Label>
              <Input type="number" min={1} value={unitPrice} onChange={(e) => setUnitPrice(Number(e.target.value))} required />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label>Order Status</Label>
              <Select value={orderStatus} onChange={(e) => setOrderStatus(e.target.value as OrderStatus)}>
                <option value="pending">Pending</option>
                <option value="in_progress">In Progress</option>
                <option value="delivered">Delivered</option>
              </Select>
            </div>
            <div className="space-y-1">
              <Label>Payment Status</Label>
              <Select value={paymentStatus} onChange={(e) => setPaymentStatus(e.target.value as PaymentStatus)}>
                <option value="unpaid">Unpaid</option>
                <option value="partial">Partial</option>
                <option value="paid">Paid</option>
              </Select>
            </div>
          </div>
          <div className="space-y-1">
            <Label>Order Notes (optional)</Label>
            <Input value={orderNotes} onChange={(e) => setOrderNotes(e.target.value)} placeholder="e.g., Delivery slot, custom size or gift wrap" />
          </div>
          <p className="text-xs font-bold text-forest-800">Total Order Value: {formatINR(quantity * unitPrice)}</p>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setOrderOpen(false)}>Cancel</Button>
            <Button type="submit">Save Order</Button>
          </div>
        </form>
      </Dialog>

      {/* Add Expense Dialog */}
      <Dialog open={expenseOpen} onClose={() => setExpenseOpen(false)} title="Record Business Expense">
        <form onSubmit={submitExpense} className="space-y-3.5">
          <div className="space-y-1">
            <Label>Category</Label>
            <Select value={expCategory} onChange={(e) => setExpCategory(e.target.value)}>
              <option>Raw Materials</option>
              <option>Packaging</option>
              <option>Delivery & Travel</option>
              <option>Marketing</option>
              <option>Utilities</option>
              <option>Equipment</option>
            </Select>
          </div>
          <div className="space-y-1">
            <Label>Description</Label>
            <Input value={expDesc} onChange={(e) => setExpDesc(e.target.value)} required placeholder="e.g., Silk lining & zari thread" />
          </div>
          <div className="space-y-1">
            <Label>Amount (₹)</Label>
            <Input type="number" min={1} value={expAmount} onChange={(e) => setExpAmount(Number(e.target.value))} required />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setExpenseOpen(false)}>Cancel</Button>
            <Button type="submit">Save Expense</Button>
          </div>
        </form>
      </Dialog>

      {/* Add Milestone Dialog */}
      <Dialog open={milestoneOpen} onClose={() => setMilestoneOpen(false)} title="Log Business Milestone">
        <form onSubmit={submitMilestone} className="space-y-3.5">
          <div className="space-y-1">
            <Label>Milestone Title</Label>
            <Input value={msTitle} onChange={(e) => setMsTitle(e.target.value)} required placeholder="e.g., Completed first 10 paid orders!" />
          </div>
          <div className="space-y-1">
            <Label>Category</Label>
            <Select value={msCategory} onChange={(e) => setMsCategory(e.target.value)}>
              <option>Sales</option>
              <option>Branding</option>
              <option>Registration</option>
              <option>Growth</option>
            </Select>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setMilestoneOpen(false)}>Cancel</Button>
            <Button type="submit">Save Milestone</Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
