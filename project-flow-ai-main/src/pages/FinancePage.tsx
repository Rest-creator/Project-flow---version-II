import { motion } from "framer-motion";
import { metrics } from "@/lib/mock-data";
import { TrendingUp, TrendingDown, Receipt, DollarSign, ArrowUpRight, ArrowDownRight } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";

const revenueData = [
  { month: "Sep", revenue: 95000, expenses: 62000 },
  { month: "Oct", revenue: 108000, expenses: 71000 },
  { month: "Nov", revenue: 118000, expenses: 78000 },
  { month: "Dec", revenue: 125000, expenses: 82000 },
  { month: "Jan", revenue: 132000, expenses: 85000 },
  { month: "Feb", revenue: 138000, expenses: 84000 },
  { month: "Mar", revenue: 142500, expenses: 87300 },
];

const expenseBreakdown = [
  { name: "Salaries", value: 52000, color: "hsl(221, 83%, 53%)" },
  { name: "Contractors", value: 18000, color: "hsl(142, 71%, 45%)" },
  { name: "Software", value: 8500, color: "hsl(38, 92%, 50%)" },
  { name: "Office", value: 5300, color: "hsl(0, 84%, 60%)" },
  { name: "Other", value: 3500, color: "hsl(215, 16%, 47%)" },
];

const recentInvoices = [
  { id: "#1045", client: "TechCorp", amount: 12500, status: "paid", date: "Mar 12" },
  { id: "#1044", client: "DataFlow", amount: 8750, status: "sent", date: "Mar 10" },
  { id: "#1043", client: "ShopNow", amount: 15000, status: "overdue", date: "Feb 28" },
  { id: "#1042", client: "TechCorp", amount: 24500, status: "paid", date: "Feb 25" },
  { id: "#1041", client: "FinanceHub", amount: 15000, status: "sent", date: "Feb 20" },
];

const statusStyles: Record<string, string> = {
  paid: "bg-success/10 text-success",
  sent: "bg-info/10 text-info",
  overdue: "bg-danger/10 text-danger",
  draft: "bg-muted text-muted-foreground",
};

export default function FinancePage() {
  return (
    <div className="p-6 max-w-[1600px] mx-auto">
      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">Finance</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Financial overview for March 2026</p>
      </motion.div>

      {/* Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[
          { label: "Revenue", value: `$${(metrics.totalRevenue / 1000).toFixed(1)}k`, change: "+12.5%", positive: true, icon: TrendingUp },
          { label: "Expenses", value: `$${(metrics.totalExpenses / 1000).toFixed(1)}k`, change: "+3.2%", positive: false, icon: TrendingDown },
          { label: "Net Profit", value: `$${((metrics.totalRevenue - metrics.totalExpenses) / 1000).toFixed(1)}k`, change: "+28.4%", positive: true, icon: DollarSign },
          { label: "Outstanding", value: `$${(metrics.outstandingAmount / 1000).toFixed(1)}k`, change: `${metrics.outstandingInvoices} invoices`, positive: false, icon: Receipt },
        ].map((m, i) => (
          <motion.div key={m.label} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="card-surface p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="label-ui mb-1">{m.label}</p>
                <p className="value-display">{m.value}</p>
                <p className={`text-xs font-medium mt-1 flex items-center gap-0.5 ${m.positive ? "text-success" : "text-danger"}`}>
                  {m.positive ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                  {m.change}
                </p>
              </div>
              <div className="p-2 rounded-lg bg-muted"><m.icon className="w-4 h-4 text-muted-foreground" /></div>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue chart */}
        <div className="lg:col-span-2 card-surface p-5">
          <h3 className="label-ui mb-4">Revenue vs Expenses</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(214, 32%, 91%)" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} stroke="hsl(215, 16%, 47%)" />
                <YAxis tick={{ fontSize: 11 }} stroke="hsl(215, 16%, 47%)" tickFormatter={v => `$${v / 1000}k`} />
                <Tooltip formatter={(v: number) => `$${v.toLocaleString()}`} contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid hsl(214, 32%, 91%)' }} />
                <Area type="monotone" dataKey="revenue" stroke="hsl(221, 83%, 53%)" fill="hsl(221, 83%, 53%)" fillOpacity={0.1} strokeWidth={2} />
                <Area type="monotone" dataKey="expenses" stroke="hsl(0, 84%, 60%)" fill="hsl(0, 84%, 60%)" fillOpacity={0.05} strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Expense breakdown */}
        <div className="card-surface p-5">
          <h3 className="label-ui mb-4">Expense Breakdown</h3>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={expenseBreakdown} cx="50%" cy="50%" innerRadius={50} outerRadius={75} dataKey="value" stroke="none">
                  {expenseBreakdown.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(v: number) => `$${v.toLocaleString()}`} contentStyle={{ fontSize: 12, borderRadius: 8 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-1.5 mt-2">
            {expenseBreakdown.map(e => (
              <div key={e.name} className="flex items-center justify-between text-[11px]">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: e.color }} />
                  <span className="text-muted-foreground">{e.name}</span>
                </div>
                <span className="font-semibold mono-nums text-foreground">${(e.value / 1000).toFixed(1)}k</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent invoices */}
      <div className="card-surface mt-6 overflow-hidden">
        <div className="p-5 pb-3">
          <h3 className="label-ui">Recent Invoices</h3>
        </div>
        <table className="w-full">
          <thead>
            <tr className="border-t border-border">
              <th className="text-left text-[11px] font-semibold text-muted-foreground uppercase tracking-wider px-5 py-2.5">Invoice</th>
              <th className="text-left text-[11px] font-semibold text-muted-foreground uppercase tracking-wider px-5 py-2.5">Client</th>
              <th className="text-left text-[11px] font-semibold text-muted-foreground uppercase tracking-wider px-5 py-2.5">Date</th>
              <th className="text-right text-[11px] font-semibold text-muted-foreground uppercase tracking-wider px-5 py-2.5">Amount</th>
              <th className="text-right text-[11px] font-semibold text-muted-foreground uppercase tracking-wider px-5 py-2.5">Status</th>
            </tr>
          </thead>
          <tbody>
            {recentInvoices.map(inv => (
              <tr key={inv.id} className="border-t border-border hover:bg-muted/50 transition-colors cursor-pointer">
                <td className="px-5 py-3 text-[13px] font-medium mono-nums text-foreground">{inv.id}</td>
                <td className="px-5 py-3 text-[13px] text-foreground">{inv.client}</td>
                <td className="px-5 py-3 text-[13px] text-muted-foreground">{inv.date}</td>
                <td className="px-5 py-3 text-[13px] font-semibold mono-nums text-foreground text-right">${inv.amount.toLocaleString()}</td>
                <td className="px-5 py-3 text-right">
                  <span className={`text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full ${statusStyles[inv.status]}`}>
                    {inv.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
