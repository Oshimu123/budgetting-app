"use client";

import React, { useState, useEffect } from "react";
import { createClient } from "@/utils/supabase/client";
import { cn } from "@/lib/utils";
import { Switch } from "@/components/ui/switch";

interface ManualBalanceModalProps {
  accountId: string;
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export function ManualBalanceModal({
  accountId,
  isOpen,
  onClose,
  onSuccess,
}: ManualBalanceModalProps) {
  const [currentBalance, setCurrentBalance] = useState<number | null>(null);
  const [newBalance, setNewBalance] = useState<string>("");
  const [recordAsTransaction, setRecordAsTransaction] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [accountName, setAccountName] = useState<string>("");

  const supabase = createClient();

  useEffect(() => {
    if (isOpen && accountId) {
      fetchAccountDetails();
    }
  }, [isOpen, accountId]);

  async function fetchAccountDetails() {
    setLoading(true);
    setError(null);

    const { data, error } = await supabase
      .from("accounts")
      .select("account_name, balance")
      .eq("id", accountId)
      .single();

    if (error) {
      setError("Failed to fetch account details");
      console.error(error);
    } else if (data) {
      setAccountName(data.account_name);
      setCurrentBalance(data.balance);
      setNewBalance(data.balance?.toString() || "0");
    }
    setLoading(false);
  }

  const difference =
    currentBalance !== null && newBalance !== ""
      ? parseFloat(newBalance) - currentBalance
      : 0;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setError("You must be logged in");
      setLoading(false);
      return;
    }

    const newBalanceNum = parseFloat(newBalance);

    if (recordAsTransaction && difference !== 0) {
      // Option A: Record difference as a reconciliation transaction
      const { error: txError } = await supabase.from("transactions").insert({
        user_id: user.id,
        account_id: accountId,
        amount: Math.abs(difference),
        transaction_type: difference > 0 ? "income" : "expense",
        description: "Balance Reconciliation",
        transaction_date: new Date().toISOString().split("T")[0],
        is_verified: true,
      });

      if (txError) {
        setError("Failed to create reconciliation transaction");
        console.error(txError);
        setLoading(false);
        return;
      }
    }

    // Update account balance
    const { error: updateError } = await supabase
      .from("accounts")
      .update({ balance: newBalanceNum })
      .eq("id", accountId);

    if (updateError) {
      setError("Failed to update account balance");
      console.error(updateError);
    } else {
      onSuccess?.();
      onClose();
    }
    setLoading(false);
  }

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-gray-900/95 p-6 shadow-2xl">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-white">
            Update Balance
          </h2>
          <button
            onClick={onClose}
            className="rounded-lg p-2 text-gray-400 transition-colors hover:bg-white/5 hover:text-white"
          >
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {error && (
          <div className="mb-4 rounded-lg bg-red-500/10 border border-red-500/20 p-3 text-sm text-red-400">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-400">
              Account
            </label>
            <div className="text-lg font-medium text-white">{accountName || "Loading..."}</div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-400">
              Current System Balance
            </label>
            <div className="text-2xl font-bold text-white">
              {currentBalance !== null ? `€${currentBalance.toFixed(2)}` : "..."}
            </div>
          </div>

          <div>
            <label htmlFor="newBalance" className="mb-1.5 block text-sm font-medium text-gray-400">
              New Actual Balance
            </label>
            <input
              id="newBalance"
              type="number"
              step="0.01"
              value={newBalance}
              onChange={(e) => setNewBalance(e.target.value)}
              className="w-full rounded-lg border border-white/10 bg-white/5 px-4 py-3 text-lg font-medium text-white placeholder-gray-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              placeholder="0.00"
            />
          </div>

          <div className="rounded-lg border border-white/10 bg-white/5 p-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-400">Difference</span>
              <span
                className={cn(
                  "text-xl font-bold",
                  difference > 0 ? "text-green-400" : difference < 0 ? "text-red-400" : "text-gray-400"
                )}
              >
                {difference >= 0 ? "+" : ""}€{difference.toFixed(2)}
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between rounded-lg border border-white/10 bg-white/5 p-4">
            <div>
              <p className="text-sm font-medium text-white">Record as Transaction</p>
              <p className="text-xs text-gray-500">Create a reconciliation entry</p>
            </div>
            <Switch
              checked={recordAsTransaction}
              onCheckedChange={setRecordAsTransaction}
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-lg border border-white/10 bg-white/5 px-4 py-3 text-sm font-medium text-gray-300 transition-colors hover:bg-white/10"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || newBalance === ""}
              className="flex-1 rounded-lg bg-blue-600 px-4 py-3 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? "Updating..." : "Update Balance"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
