'use client';

import { useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { WidgetWrapper } from '@/components/WidgetWrapper';
import type { Transaction } from '@/types';

interface RecentTransactionsWidgetProps {
  transactions: Transaction[];
  isLoading?: boolean;
  onTransactionClick?: (transaction: Transaction) => void;
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('nl-NL', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: 2,
  }).format(Math.abs(amount));
}

function formatDate(date: Date): string {
  const today = new Date();
  const transactionDate = new Date(date);
  const diffDays = Math.floor((today.getTime() - transactionDate.getTime()) / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays} days ago`;

  return transactionDate.toLocaleDateString('nl-NL', { month: 'short', day: 'numeric' });
}

type FilterType = 'all' | 'income' | 'expense';

export function RecentTransactionsWidget({
  transactions,
  isLoading,
  onTransactionClick,
}: RecentTransactionsWidgetProps) {
  const [filter, setFilter] = useState<FilterType>('all');

  const filteredTransactions = transactions.filter((t) => {
    if (filter === 'all') return true;
    return t.type === filter;
  });

  const filters: { value: FilterType; label: string }[] = [
    { value: 'all', label: 'All' },
    { value: 'income', label: 'Income' },
    { value: 'expense', label: 'Expenses' },
  ];

  const headerAction = (
    <div className="flex items-center gap-1 bg-secondary/50 rounded-lg p-0.5">
      {filters.map((f) => (
        <button
          key={f.value}
          onClick={() => setFilter(f.value)}
          className={`px-2 py-1 text-xs font-medium rounded transition-all ${
            filter === f.value
              ? 'bg-card text-foreground shadow-sm'
              : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          {f.label}
        </button>
      ))}
    </div>
  );

  return (
    <WidgetWrapper
      title="Recent Transactions"
      isLoading={isLoading}
      isEmpty={transactions.length === 0}
      emptyMessage="No transactions yet"
      headerAction={headerAction}
      noPadding
    >
      <div className="divide-y divide-border/30">
        {filteredTransactions.slice(0, 10).map((transaction) => {
          const isIncome = transaction.type === 'income';

          return (
            <button
              key={transaction.id}
              onClick={() => onTransactionClick?.(transaction)}
              className="w-full flex items-center justify-between p-3 hover:bg-secondary/30 transition-colors text-left"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-lg bg-secondary/50 flex items-center justify-center text-lg shrink-0">
                  {transaction.categoryIcon || '💵'}
                </div>
                <div className="min-w-0">
                  <p className="font-medium text-sm truncate">{transaction.merchant}</p>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span>{transaction.category}</span>
                    <span>•</span>
                    <span>{formatDate(transaction.date)}</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span
                  className={`font-semibold text-sm ${
                    isIncome
                      ? 'text-green-600 dark:text-green-400'
                      : 'text-red-600 dark:text-red-400'
                  }`}
                >
                  {isIncome ? '+' : '-'}{formatCurrency(transaction.amount)}
                </span>
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
              </div>
            </button>
          );
        })}
      </div>

      {filteredTransactions.length === 0 && transactions.length > 0 && (
        <div className="p-4 text-center text-sm text-muted-foreground">
          No {filter} transactions
        </div>
      )}
    </WidgetWrapper>
  );
}
