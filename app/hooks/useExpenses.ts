"use client";

import { useState, useEffect, useCallback } from "react";
import { Expense, Category } from "../types/expense";

const STORAGE_KEY = "expense-tracker-data";

function generateId(): string {
  return `exp_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

export function useExpenses() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setExpenses(JSON.parse(raw));
    } catch {
      // ignore
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
    } catch {
      // ignore
    }
  }, [expenses, loaded]);

  const addExpense = useCallback(
    (data: Omit<Expense, "id" | "createdAt">) => {
      const expense: Expense = {
        ...data,
        id: generateId(),
        createdAt: new Date().toISOString(),
      };
      setExpenses((prev) => [expense, ...prev]);
      return expense;
    },
    []
  );

  const updateExpense = useCallback(
    (id: string, data: Omit<Expense, "id" | "createdAt">) => {
      setExpenses((prev) =>
        prev.map((e) => (e.id === id ? { ...e, ...data } : e))
      );
    },
    []
  );

  const deleteExpense = useCallback((id: string) => {
    setExpenses((prev) => prev.filter((e) => e.id !== id));
  }, []);

  const deleteAll = useCallback(() => {
    setExpenses([]);
  }, []);

  return { expenses, loaded, addExpense, updateExpense, deleteExpense, deleteAll };
}

export function useExpenseStats(expenses: Expense[]) {
  const now = new Date();
  const thisMonth = now.toISOString().slice(0, 7); // YYYY-MM

  const total = expenses.reduce((s, e) => s + e.amount, 0);

  const monthly = expenses
    .filter((e) => e.date.startsWith(thisMonth))
    .reduce((s, e) => s + e.amount, 0);

  const byCategory = expenses.reduce<Record<string, number>>((acc, e) => {
    acc[e.category] = (acc[e.category] ?? 0) + e.amount;
    return acc;
  }, {});

  const topCategory =
    Object.entries(byCategory).sort(([, a], [, b]) => b - a)[0]?.[0] ?? "—";

  const last7 = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(now);
    d.setDate(d.getDate() - (6 - i));
    const key = d.toISOString().slice(0, 10);
    return {
      date: key,
      label: d.toLocaleDateString("en", { weekday: "short" }),
      amount: expenses
        .filter((e) => e.date === key)
        .reduce((s, e) => s + e.amount, 0),
    };
  });

  const categoryData = Object.entries(byCategory).map(([name, amount]) => ({
    name,
    amount,
    percentage: total > 0 ? Math.round((amount / total) * 100) : 0,
  }));

  return { total, monthly, byCategory, topCategory, last7, categoryData };
}
