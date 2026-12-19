import { useEffect, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Plus, ShoppingBag, TrendingUp, Users, Wallet } from 'lucide-react';
import { api } from '@/services/api';
import { PageHeader, StatCard } from '@/components/BrandElements';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Label } from '@/components/ui/input';
import { Dialog, LoadingState } from '@/components/ui/feedback';
import { formatCompactINR, formatINR } from '@/utils';
import type { GrowthEntry } from '@/types';

export function GrowthPage() {
  const [entries, setEntries] = useState<GrowthEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);

  const [monthLabel, setMonthLabel] = useState('Month 7');
  const [revenue, setRevenue] = useState(72000);
  const [expenses, setExpenses] = useState(31000);
  const [orders, setOrders] = useState(135);
  const [customers, setCustomers] = useState(102);
  const [notes, setNotes] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const res = await api.getGrowth();
        setEntries(res);
        setMonthLabel(`Month ${res.length + 1}`);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const created = await api.addGrowthEntry({
      month_label: monthLabel,
      revenue: Number(revenue),
      expenses: Number(expenses),
      orders: Number(orders),
      customers: Number(customers),
      notes,
    });
    const next = [...entries, created];
    setEntries(next);
    setMonthLabel(`Month ${next.length + 1}`);
    setNotes('');
    setDialogOpen(false);
  };

  if (loading) return <LoadingState message="Loading growth analytics..." />;

  const enriched = entries.map((e) => ({
    ...e,
    profit: e.revenue - e.expenses,
  }));

  const totalRev = enriched.reduce((s, e) => s + e.revenue, 0);
  const totalProfit = enriched.reduce((s, e) => s + e.profit, 0);
  const totalOrders = enriched.reduce((s, e) => s + e.orders, 0);
  const latestCustomers = enriched[enriched.length - 1]?.customers || 0;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Business Telemetry"
        title="Growth & Monthly Sales Tracker"
        description="Log monthly sales, expenses, and repeat customers to build clean financial records ready for Mudra or bank financing."
        actions={
          <Button onClick={() => setDialogOpen(true)}>
            <Plus className="h-4 w-4" /> Log Monthly Snapshot
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Revenue" value={formatCompactINR(totalRev)} icon={<TrendingUp className="h-5 w-5" />} accent="forest" />
        <StatCard label="Cumulative Profit" value={formatCompactINR(totalProfit)} icon={<Wallet className="h-5 w-5" />} accent="gold" />
        <StatCard label="Total Orders" value={totalOrders} icon={<ShoppingBag className="h-5 w-5" />} accent="terracotta" />
        <StatCard label="Active Customers" value={latestCustomers} hint="Latest recorded month" icon={<Users className="h-5 w-5" />} accent="sage" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Revenue vs Expenses</CardTitle>
            <CardDescription>Monthly cashflow comparison (INR)</CardDescription>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={enriched}>
                <CartesianGrid strokeDasharray="3 3" stroke="#dce9dc" />
                <XAxis dataKey="month_label" tick={{ fill: '#252C27', fontSize: 12 }} />
                <YAxis tickFormatter={(v) => `₹${Math.round(v / 1000)}k`} tick={{ fill: '#252C27', fontSize: 12 }} />
                <Tooltip formatter={(val: number) => formatINR(val)} />
                <Legend />
                <Bar dataKey="revenue" name="Revenue" fill="#164B35" radius={[6, 6, 0, 0]} />
                <Bar dataKey="expenses" name="Expenses" fill="#C77B58" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Order & Customer Momentum</CardTitle>
            <CardDescription>Steady growth across tracked months</CardDescription>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={enriched}>
                <CartesianGrid strokeDasharray="3 3" stroke="#dce9dc" />
                <XAxis dataKey="month_label" tick={{ fill: '#252C27', fontSize: 12 }} />
                <YAxis tick={{ fill: '#252C27', fontSize: 12 }} />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="orders" name="Orders" stroke="#164B35" strokeWidth={2.5} dot={{ r: 4 }} />
                <Line type="monotone" dataKey="customers" name="Customers" stroke="#D6AD60" strokeWidth={2.5} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Ledger table */}
      <Card>
        <CardHeader>
          <CardTitle>Monthly Ledger</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-forest-100 text-xs uppercase tracking-wider text-charcoal/55">
                <th className="py-3 pr-4">Month</th>
                <th className="py-3 px-4">Revenue</th>
                <th className="py-3 px-4">Expenses</th>
                <th className="py-3 px-4">Profit</th>
                <th className="py-3 px-4">Orders</th>
                <th className="py-3 pl-4">Milestone Note</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-forest-50">
              {enriched.map((row) => (
                <tr key={row.id} className="hover:bg-sage/25 transition-colors">
                  <td className="py-3 pr-4 font-bold text-forest-800">{row.month_label}</td>
                  <td className="py-3 px-4">{formatINR(row.revenue)}</td>
                  <td className="py-3 px-4 text-terracotta-dark">{formatINR(row.expenses)}</td>
                  <td className="py-3 px-4 font-bold text-emerald-800">{formatINR(row.profit)}</td>
                  <td className="py-3 px-4">{row.orders}</td>
                  <td className="py-3 pl-4 text-charcoal/70">{row.notes || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        title="Log Monthly Performance"
        description="Record this month's sales snapshot to update charts and dashboard KPIs."
      >
        <form onSubmit={handleAdd} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="g-month">Month Label</Label>
            <Input id="g-month" value={monthLabel} onChange={(e) => setMonthLabel(e.target.value)} required />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="g-rev">Revenue (₹)</Label>
              <Input id="g-rev" type="number" value={revenue} onChange={(e) => setRevenue(Number(e.target.value))} required />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="g-exp">Expenses (₹)</Label>
              <Input id="g-exp" type="number" value={expenses} onChange={(e) => setExpenses(Number(e.target.value))} required />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="g-ord">Orders</Label>
              <Input id="g-ord" type="number" value={orders} onChange={(e) => setOrders(Number(e.target.value))} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="g-cust">Customers</Label>
              <Input id="g-cust" type="number" value={customers} onChange={(e) => setCustomers(Number(e.target.value))} />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="g-note">Notes</Label>
            <Input id="g-note" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="e.g., Added corporate gifting orders" />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button type="submit">Save Snapshot</Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
