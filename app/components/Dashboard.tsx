"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { TrendingUp, DollarSign, Calendar, Tag } from "lucide-react";
import { Expense, CATEGORY_COLORS } from "../types/expense";
import { useExpenseStats } from "../hooks/useExpenses";
import { formatCurrency } from "../lib/utils";

interface Props {
  expenses: Expense[];
}

function StatCard({
  icon,
  label,
  value,
  sub,
  color,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  sub?: string;
  color: string;
}) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-5 flex items-start gap-4">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${color}`}>
        {icon}
      </div>
      <div>
        <p className="text-sm text-gray-500 font-medium">{label}</p>
        <p className="text-2xl font-bold text-gray-900 mt-0.5">{value}</p>
        {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
      </div>
    </div>
  );
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-lg px-3 py-2 text-sm">
      <p className="font-medium text-gray-700">{label}</p>
      <p className="text-indigo-600 font-semibold">{formatCurrency(payload[0].value)}</p>
    </div>
  );
};

export default function Dashboard({ expenses }: Props) {
  const stats = useExpenseStats(expenses);

  const now = new Date();
  const monthName = now.toLocaleDateString("en-US", { month: "long", year: "numeric" });

  if (expenses.length === 0) {
    return (
      <div className="text-center py-20 text-gray-400">
        <div className="text-6xl mb-4">📊</div>
        <p className="text-lg font-medium text-gray-500">No data yet</p>
        <p className="text-sm mt-2">Add some expenses to see your spending insights</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={<DollarSign size={22} className="text-indigo-600" />}
          label="Total Spending"
          value={formatCurrency(stats.total)}
          sub={`${expenses.length} expenses`}
          color="bg-indigo-50"
        />
        <StatCard
          icon={<Calendar size={22} className="text-emerald-600" />}
          label="This Month"
          value={formatCurrency(stats.monthly)}
          sub={monthName}
          color="bg-emerald-50"
        />
        <StatCard
          icon={<Tag size={22} className="text-orange-600" />}
          label="Top Category"
          value={stats.topCategory}
          sub={
            stats.byCategory[stats.topCategory]
              ? formatCurrency(stats.byCategory[stats.topCategory])
              : undefined
          }
          color="bg-orange-50"
        />
        <StatCard
          icon={<TrendingUp size={22} className="text-purple-600" />}
          label="Avg per Expense"
          value={formatCurrency(stats.total / expenses.length)}
          sub="across all time"
          color="bg-purple-50"
        />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Bar chart - last 7 days */}
        <div className="bg-white rounded-2xl border border-gray-100 p-5">
          <h3 className="font-semibold text-gray-800 mb-1">Last 7 Days</h3>
          <p className="text-xs text-gray-400 mb-4">Daily spending overview</p>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={stats.last7} barSize={28}>
              <XAxis
                dataKey="label"
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 12, fill: "#9ca3af" }}
              />
              <YAxis hide />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: "#f3f4f6", radius: 8 }} />
              <Bar dataKey="amount" fill="#6366f1" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Pie chart - by category */}
        <div className="bg-white rounded-2xl border border-gray-100 p-5">
          <h3 className="font-semibold text-gray-800 mb-1">By Category</h3>
          <p className="text-xs text-gray-400 mb-4">Spending distribution</p>
          {stats.categoryData.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={stats.categoryData}
                  dataKey="amount"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={3}
                >
                  {stats.categoryData.map((entry) => (
                    <Cell
                      key={entry.name}
                      fill={CATEGORY_COLORS[entry.name as keyof typeof CATEGORY_COLORS] ?? "#6b7280"}
                    />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(v) => formatCurrency(Number(v))}
                  contentStyle={{
                    borderRadius: "12px",
                    border: "1px solid #e5e7eb",
                    boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
                  }}
                />
                <Legend
                  iconType="circle"
                  iconSize={8}
                  formatter={(value) => (
                    <span style={{ fontSize: 12, color: "#6b7280" }}>{value}</span>
                  )}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-48 flex items-center justify-center text-gray-400 text-sm">
              No category data
            </div>
          )}
        </div>
      </div>

      {/* Category breakdown list */}
      <div className="bg-white rounded-2xl border border-gray-100 p-5">
        <h3 className="font-semibold text-gray-800 mb-4">Category Breakdown</h3>
        <div className="space-y-3">
          {stats.categoryData
            .sort((a, b) => b.amount - a.amount)
            .map((cat) => (
              <div key={cat.name} className="flex items-center gap-3">
                <div
                  className="w-3 h-3 rounded-full flex-shrink-0"
                  style={{
                    backgroundColor:
                      CATEGORY_COLORS[cat.name as keyof typeof CATEGORY_COLORS] ?? "#6b7280",
                  }}
                />
                <span className="text-sm text-gray-700 w-28 flex-shrink-0">{cat.name}</span>
                <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${cat.percentage}%`,
                      backgroundColor:
                        CATEGORY_COLORS[cat.name as keyof typeof CATEGORY_COLORS] ?? "#6b7280",
                    }}
                  />
                </div>
                <span className="text-sm font-medium text-gray-700 w-20 text-right">
                  {formatCurrency(cat.amount)}
                </span>
                <span className="text-xs text-gray-400 w-8 text-right">{cat.percentage}%</span>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
}
