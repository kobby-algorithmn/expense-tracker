"use client";

import { useState, useCallback } from "react";
import { Plus, LayoutDashboard, List, Wallet } from "lucide-react";
import { useExpenses } from "./hooks/useExpenses";
import { Expense } from "./types/expense";
import ExpenseForm from "./components/ExpenseForm";
import ExpenseList from "./components/ExpenseList";
import Dashboard from "./components/Dashboard";
import Toast, { ToastData } from "./components/Toast";

type Tab = "dashboard" | "expenses";

export default function Home() {
  const { expenses, loaded, addExpense, updateExpense, deleteExpense } = useExpenses();
  const [tab, setTab] = useState<Tab>("dashboard");
  const [showForm, setShowForm] = useState(false);
  const [editTarget, setEditTarget] = useState<Expense | null>(null);
  const [toasts, setToasts] = useState<ToastData[]>([]);

  const pushToast = useCallback((message: string, type: "success" | "error") => {
    const id = `t_${Date.now()}`;
    setToasts((p) => [...p, { id, message, type }]);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((p) => p.filter((t) => t.id !== id));
  }, []);

  function handleSave(data: Omit<Expense, "id" | "createdAt">) {
    if (editTarget) {
      updateExpense(editTarget.id, data);
      pushToast("Expense updated successfully", "success");
    } else {
      addExpense(data);
      pushToast("Expense added successfully", "success");
    }
    setShowForm(false);
    setEditTarget(null);
  }

  function handleEdit(expense: Expense) {
    setEditTarget(expense);
    setShowForm(true);
  }

  function handleDelete(id: string) {
    deleteExpense(id);
    pushToast("Expense deleted", "success");
  }

  function handleCancel() {
    setShowForm(false);
    setEditTarget(null);
  }

  if (!loaded) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-40">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
                <Wallet size={18} className="text-white" />
              </div>
              <span className="font-bold text-gray-900 text-lg">ExpenseIQ</span>
            </div>

            <nav className="flex items-center gap-1 bg-gray-100 rounded-xl p-1">
              <button
                onClick={() => setTab("dashboard")}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  tab === "dashboard"
                    ? "bg-white text-gray-900 shadow-sm"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                <LayoutDashboard size={16} />
                <span className="hidden sm:inline">Dashboard</span>
              </button>
              <button
                onClick={() => setTab("expenses")}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  tab === "expenses"
                    ? "bg-white text-gray-900 shadow-sm"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                <List size={16} />
                <span className="hidden sm:inline">Expenses</span>
                {expenses.length > 0 && (
                  <span className="bg-indigo-100 text-indigo-700 text-xs px-1.5 py-0.5 rounded-full font-semibold">
                    {expenses.length}
                  </span>
                )}
              </button>
            </nav>

            <button
              onClick={() => { setEditTarget(null); setShowForm(true); }}
              className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl text-sm font-medium transition-colors active:scale-95"
            >
              <Plus size={18} />
              <span className="hidden sm:inline">Add Expense</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        {tab === "dashboard" ? (
          <div>
            <div className="mb-6">
              <h1 className="text-2xl font-bold text-gray-900">Overview</h1>
              <p className="text-gray-500 text-sm mt-1">
                {new Date().toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
              </p>
            </div>
            <Dashboard expenses={expenses} />
          </div>
        ) : (
          <div>
            <div className="mb-6">
              <h1 className="text-2xl font-bold text-gray-900">Expenses</h1>
              <p className="text-gray-500 text-sm mt-1">Manage and review your spending history</p>
            </div>
            <ExpenseList expenses={expenses} onEdit={handleEdit} onDelete={handleDelete} />
          </div>
        )}
      </main>

      {/* Mobile FAB */}
      <button
        onClick={() => { setEditTarget(null); setShowForm(true); }}
        className="sm:hidden fixed bottom-6 right-6 w-14 h-14 bg-indigo-600 text-white rounded-full shadow-lg flex items-center justify-center active:scale-95 transition-transform z-40"
      >
        <Plus size={24} />
      </button>

      {showForm && (
        <ExpenseForm
          initial={editTarget ?? undefined}
          onSave={handleSave}
          onCancel={handleCancel}
        />
      )}

      <Toast toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
