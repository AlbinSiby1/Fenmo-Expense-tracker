"use client";

import { useEffect, useMemo, useState } from "react";

type Expense = {
  id: string;
  amount: number;
  category: string;
  description: string;
  date: string;
};

const CATEGORIES = ["Food", "Transport", "Housing", "Shopping", "Entertainment", "Other"];

export default function ExpenseTrackerPage() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState("");

  const [filterCategory, setFilterCategory] = useState("");

  const [validationErrors, setValidationErrors] = useState<{
    amount: boolean;
    category: boolean;
    date: boolean;
  }>({
    amount: false,
    category: false,
    date: false,
  });

  const visibleExpenses = useMemo(
    () => (filterCategory ? expenses.filter((e) => e.category === filterCategory) : expenses),
    [expenses, filterCategory]
  );

  const total = useMemo(
    () => visibleExpenses.reduce((sum, e) => sum + e.amount, 0),
    [visibleExpenses]
  );

  async function loadExpenses() {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (filterCategory) params.set("category", filterCategory);
      params.set("sort", "date_desc");

      const res = await fetch(`/api/expenses?${params.toString()}`);
      if (!res.ok) {
        throw new Error("Failed to load expenses");
      }

      const data = await res.json();
      setExpenses(data.expenses ?? []);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Something went wrong";
      setError(message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadExpenses();
  }, [filterCategory]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const errors = {
      amount: !amount || Number.isNaN(Number(amount)) || Number(amount) < 0,
      category: !category || category === "",
      date: !date || date === "",
    };

    setValidationErrors(errors);

    if (errors.amount || errors.category || errors.date) {
      if (errors.amount) {
        setError("Amount is required and must be a non-negative number");
      } else if (errors.category) {
        setError("Category is required");
      } else if (errors.date) {
        setError("Date is required");
      }
      return;
    }

    const amt = Number(amount);

    const clientRequestId =
      typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID()
        : Math.random().toString(36).substring(2);

    try {
      setLoading(true);

      const res = await fetch("/api/expenses", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          amount: amt,
          category: category || "Other",
          description: description || "",
          date,
          clientRequestId,
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error ?? "Failed to save expense");
      }

      setAmount("");
      setCategory("");
      setDescription("");
      setDate("");
      setValidationErrors({ amount: false, category: false, date: false });

      await loadExpenses();
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Something went wrong";
      setError(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-8">
      <section>
        <h1 className="text-2xl font-semibold tracking-tight text-white">
          Expense Tracker
        </h1>
        <p className="mt-1 text-sm text-gray-400">
          Record and review your personal expenses to understand where your money is going.
        </p>
      </section>

      <section className="rounded-lg bg-black p-4 shadow-sm ring-1 ring-purple-500/30">
        <h2 className="text-lg font-medium text-white">Add expense</h2>

        <form onSubmit={handleSubmit} className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-300">Amount</label>
            <input
              type="number"
              step="0.01"
              min="0"
              className={`rounded-md border px-3 py-2 text-sm bg-black text-white shadow-sm focus:outline-none focus:ring-2 ${
                validationErrors.amount
                  ? "border-red-500 focus:border-red-500 focus:ring-red-500/30"
                  : "border-gray-700 focus:border-purple-500 focus:ring-purple-500/30"
              }`}
              value={amount}
              onChange={(e) => {
                setAmount(e.target.value);
                if (validationErrors.amount) {
                  setValidationErrors((prev) => ({ ...prev, amount: false }));
                }
              }}
              required
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-300">Category</label>
            <select
              className={`rounded-md border px-3 py-2 text-sm bg-black text-white shadow-sm focus:outline-none focus:ring-2 ${
                validationErrors.category
                  ? "border-red-500 focus:border-red-500 focus:ring-red-500/30"
                  : "border-gray-700 focus:border-purple-500 focus:ring-purple-500/30"
              }`}
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                if (validationErrors.category) {
                  setValidationErrors((prev) => ({ ...prev, category: false }));
                }
              }}
            >
              <option value="">Select category</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1 sm:col-span-2">
            <label className="text-sm font-medium text-gray-300">Description</label>
            <input
              type="text"
              className="rounded-md border border-gray-700 bg-black text-white px-3 py-2 text-sm shadow-sm focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/30"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional note"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-300">Date</label>
            <input
              type="date"
              className={`rounded-md border px-3 py-2 text-sm bg-black text-white shadow-sm focus:outline-none focus:ring-2 ${
                validationErrors.date
                  ? "border-red-500 focus:border-red-500 focus:ring-red-500/30"
                  : "border-gray-700 focus:border-purple-500 focus:ring-purple-500/30"
              }`}
              value={date}
              onChange={(e) => {
                setDate(e.target.value);
                if (validationErrors.date) {
                  setValidationErrors((prev) => ({ ...prev, date: false }));
                }
              }}
              required
            />
          </div>

          <div className="flex items-end justify-end sm:col-span-2">
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center rounded-md bg-purple-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-purple-700 disabled:cursor-not-allowed disabled:bg-purple-900 disabled:text-gray-500"
            >
              {loading ? "Saving..." : "Add expense"}
            </button>
          </div>
        </form>

        {error && <p className="mt-2 text-sm text-red-400">{error}</p>}
      </section>

      <section className="space-y-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <label className="text-sm font-medium text-gray-300">Filter by category</label>
            <select
              className="rounded-md border border-gray-700 bg-black text-white px-3 py-1.5 text-sm shadow-sm focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/30"
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
            >
              <option value="">All</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="text-sm font-medium text-purple-400">
            Total: ₹{total.toFixed(2)}
          </div>
        </div>

        <div className="overflow-hidden rounded-lg bg-black shadow-sm ring-1 ring-purple-500/30">
          <table className="min-w-full divide-y divide-gray-800 text-sm">
            <thead className="bg-black">
              <tr>
                <th className="px-4 py-2 text-left font-medium text-purple-400">
                  Date (newest first)
                </th>
                <th className="px-4 py-2 text-left font-medium text-purple-400">
                  Category
                </th>
                <th className="px-4 py-2 text-left font-medium text-purple-400">
                  Description
                </th>
                <th className="px-4 py-2 text-right font-medium text-purple-400">
                  Amount (₹)
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-800">
              {visibleExpenses.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-6 text-center text-gray-500">
                    {loading ? "Loading expenses..." : "No expenses yet"}
                  </td>
                </tr>
              ) : (
                visibleExpenses.map((e) => (
                  <tr key={e.id} className="hover:bg-gray-900/60">
                    <td className="px-4 py-2 align-top text-gray-200">
                      {new Date(e.date).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-2 align-top text-gray-200">
                      {e.category}
                    </td>
                    <td className="px-4 py-2 align-top text-gray-400">
                      {e.description || "-"}
                    </td>
                    <td className="px-4 py-2 align-top text-right text-white font-medium">
                      {e.amount.toFixed(2)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
