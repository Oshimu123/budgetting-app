'use client';

import { WidgetWrapper } from '@/components/WidgetWrapper';
import type { Budget } from '@/types';

interface BudgetProgressWidgetProps {
  budgets: Budget[];
  isLoading?: boolean;
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('nl-NL', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

function getProgressColor(percent: number): string {
  if (percent < 50) return 'bg-green-500';
  if (percent < 80) return 'bg-yellow-500';
  return 'bg-red-500';
}

function getTextColor(percent: number): string {
  if (percent < 50) return 'text-green-600 dark:text-green-400';
  if (percent < 80) return 'text-yellow-600 dark:text-yellow-400';
  return 'text-red-600 dark:text-red-400';
}

export function BudgetProgressWidget({ budgets, isLoading }: BudgetProgressWidgetProps) {
  // Sort by spending and take top 5
  const topBudgets = [...budgets]
    .sort((a, b) => b.spent - a.spent)
    .slice(0, 5);

  return (
    <WidgetWrapper
      title="Budget Progress"
      isLoading={isLoading}
      isEmpty={budgets.length === 0}
      emptyMessage="No budgets set up"
    >
      <div className="space-y-4">
        {topBudgets.map((budget) => (
          <div key={budget.id} className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-lg">{budget.categoryIcon || '📊'}</span>
                <span className="font-medium text-sm">{budget.category}</span>
              </div>
              <span className={`text-xs font-medium ${getTextColor(budget.percentUsed)}`}>
                {budget.percentUsed.toFixed(0)}%
              </span>
            </div>

            {/* Progress Bar */}
            <div className="h-2 bg-secondary rounded-full overflow-hidden">
              <div
                className={`h-full ${getProgressColor(budget.percentUsed)} transition-all duration-500 rounded-full`}
                style={{ width: `${Math.min(budget.percentUsed, 100)}%` }}
              />
            </div>

            {/* Labels */}
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>
                {formatCurrency(budget.spent)} / {formatCurrency(budget.total)}
              </span>
              <span
                className={budget.remaining >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}
              >
                {budget.remaining >= 0
                  ? `${formatCurrency(budget.remaining)} left`
                  : `${formatCurrency(Math.abs(budget.remaining))} over`}
              </span>
            </div>
          </div>
        ))}
      </div>
    </WidgetWrapper>
  );
}
