"use client";

import { useState } from "react";
import { Pencil, Trash2, Search, Filter, X, Download } from "lucide-react";
import { Expense, Category, CATEGORIES, CATEGORY_ICONS, CATEGORY_COLORS } from "../types/expense";
import { ExpenseFilters } from "../types/expense";
import { formatCurrency, formatDate, filterExpenses, exportToCSV } from "../lib/utils";
import { today } from "../lib/utils";

interface Props {
  expenses: Expense[];
  onEdit: (expense: Expense) => void;
  onDelete: (id: string) => void;
}

const defaultFilters: ExpenseFilters = {
  startDate: "",
  endDate: "",
  category: "",
  search: "",
};

export default function ExpenseList({ expenses, onEdit, onDelete }: Props) {
  const [filters, setFilters] = useState<ExpenseFilters>(defaultFilters);
  const [showFilters, setShowFilters] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const setFilter = (k: keyof ExpenseFilters, v: string) =>
    setFilters((p) => ({ ...p, [k]: v }));

  const hasFilters = Object.values(filters).some(Boolean);
  const filtered = filterExpenses(expenses, filters);

  function handleDelete(id: string) {
    if (deleteConfirm === id) {
      onDelete(id);
      setDeleteConfirm(null);
    } else {
      setDeleteConfirm(id);
      setTimeout(() => setDeleteConfirm(null), 3000);
    }
  }

  return (
    <div className="space-y-4">
      {/* Search + controls bar */}
      <div className="flex gap-3 items-center">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search expenses..."
            value={filters.search}
            onChange={(e) => setFilter("search", e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-gray-200 bg-white text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          {filters.search && (
            <button
              onClick={() => setFilter("search", "")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              <X size={14} />
            </button>
          )}
        </div>
        <button
          onClick={() => setShowFilters((p) => !p)}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-medium transition-colors ${
            showFilters || (hasFilters && !filters.search)
              ? "border-indigo-500 bg-indigo-50 text-indigo-700"
              : "border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
          }`}
        >
          <Filter size={16} />
          Filters
          {hasFilters && <span className="w-2 h-2 rounded-full bg-indigo-500" />}
        </button>
        <button
          onClick={() => exportToCSV(filtered)}
          disabled={filtered.length === 0}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-gray-200 bg-white text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          <Download size={16} />
          Export
        </button>
      </div>

      {/* Filter panel */}
      {showFilters && (
        <div className="bg-gray-50 rounded-xl border border-gray-200 p-4 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">From Date</label>
              <input
                type="date"
                value={filters.startDate}
                max={filters.endDate || today()}
                onChange={(e) => setFilter("startDate", e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-gray-200 bg-white text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">To Date</label>
              <input
                type="date"
                value={filters.endDate}
                min={filters.startDate}
                max={today()}
                onChange={(e) => setFilter("endDate", e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-gray-200 bg-white text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-2">Category</label>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setFilter("category", "")}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  !filters.category
                    ? "bg-indigo-600 text-white"
                    : "bg-white border border-gray-200 text-gray-600 hover:bg-gray-50"
                }`}
              >
                All
              </button>
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setFilter("category", filters.category === cat ? "" : cat)}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                    filters.category === cat
                      ? "bg-indigo-600 text-white"
                      : "bg-white border border-gray-200 text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  {CATEGORY_ICONS[cat]} {cat}
                </button>
              ))}
            </div>
          </div>
          {hasFilters && (
            <button
              onClick={() => setFilters(defaultFilters)}
              className="text-sm text-red-500 hover:text-red-700 font-medium"
            >
              Clear all filters
            </button>
          )}
        </div>
      )}

      {/* Results header */}
      <div className="flex items-center justify-between text-sm text-gray-500">
        <span>
          {filtered.length} {filtered.length === 1 ? "expense" : "expenses"}
          {hasFilters && " (filtered)"}
        </span>
        {filtered.length > 0 && (
          <span className="font-medium text-gray-700">
            Total: {formatCurrency(filtered.reduce((s, e) => s + e.amount, 0))}
          </span>
        )}
      </div>

      {/* List */}
      {filtered.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <div className="text-5xl mb-3">🧾</div>
          <p className="font-medium text-gray-500">No expenses found</p>
          <p className="text-sm mt-1">
            {hasFilters ? "Try adjusting your filters" : "Add your first expense to get started"}
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((expense) => (
            <div
              key={expense.id}
              className="flex items-center gap-4 p-4 bg-white rounded-xl border border-gray-100 hover:border-gray-200 hover:shadow-sm transition-all group"
            >
              {/* Category dot */}
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center text-xl flex-shrink-0"
                style={{ backgroundColor: CATEGORY_COLORS[expense.category] + "20" }}
              >
                {CATEGORY_ICONS[expense.category]}
              </div>

              {/* Main info */}
              <div className="flex-1 min-w-0">
                <p className="font-medium text-gray-900 truncate">{expense.description}</p>
                <div className="flex items-center gap-2 mt-0.5">
                  <span
                    className="text-xs px-2 py-0.5 rounded-full font-medium"
                    style={{
                      backgroundColor: CATEGORY_COLORS[expense.category] + "15",
                      color: CATEGORY_COLORS[expense.category],
                    }}
                  >
                    {expense.category}
                  </span>
                  <span className="text-xs text-gray-400">{formatDate(expense.date)}</span>
                </div>
              </div>

              {/* Amount */}
              <span className="font-semibold text-gray-900 text-lg flex-shrink-0">
                {formatCurrency(expense.amount)}
              </span>

              {/* Actions */}
              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                <button
                  onClick={() => onEdit(expense)}
                  className="p-2 rounded-lg text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                  title="Edit"
                >
                  <Pencil size={15} />
                </button>
                <button
                  onClick={() => handleDelete(expense.id)}
                  className={`p-2 rounded-lg transition-colors ${
                    deleteConfirm === expense.id
                      ? "text-white bg-red-500 hover:bg-red-600"
                      : "text-gray-400 hover:text-red-500 hover:bg-red-50"
                  }`}
                  title={deleteConfirm === expense.id ? "Click again to confirm" : "Delete"}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
