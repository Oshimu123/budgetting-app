'use client';

import { TrendingUp, TrendingDown, ArrowRight } from 'lucide-react';
import { WidgetWrapper } from '@/components/WidgetWrapper';
import type { MonthlyOverviewData } from '@/types';

interface MonthlyOverviewWidgetProps {
  data: MonthlyOverviewData;
  isLoading?: boolean;
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('nl-NL', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: 2,
  }).format(amount);
}

export function MonthlyOverviewWidget({ data, isLoading }: MonthlyOverviewWidgetProps) {
  const budgetPercentage = (data.budgetUsed / data.budgetLimit) * 100;
  const isUnderBudget = budgetPercentage <= 100;
  const isPositiveChange = data.percentageVsLastMonth >= 0;

  // Determine progress bar color based on usage
  const getProgressColor = () => {
    if (budgetPercentage < 50) return 'bg-green-500';
    if (budgetPercentage < 80) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  return (
    <WidgetWrapper title="Monthly Overview" isLoading={isLoading}>
      <div className="space-y-4">
        {/* Income vs Expenses */}
        <div className="grid grid-cols-2 gap-4">
          <div className="text-center p-3 rounded-lg bg-green-500/5 border border-green-500/20">
            <p className="text-xs text-muted-foreground mb-1">Income MTD</p>
            <p className="text-xl font-bold text-green-600 dark:text-green-400">
              {formatCurrency(data.incomeMTD)}
            </p>
          </div>
          <div className="text-center p-3 rounded-lg bg-red-500/5 border border-red-500/20">
            <p className="text-xs text-muted-foreground mb-1">Expenses MTD</p>
            <p className="text-xl font-bold text-red-600 dark:text-red-400">
              {formatCurrency(data.expensesMTD)}
            </p>
          </div>
        </div>

        {/* Difference */}
        <div className="flex items-center justify-center gap-3 p-3 rounded-lg bg-secondary/50">
          <span className="text-sm text-muted-foreground">Difference:</span>
          <span
            className={`text-lg font-bold ${
              data.difference >= 0
                ? 'text-green-600 dark:text-green-400'
                : 'text-red-600 dark:text-red-400'
            }`}
          >
            {data.difference >= 0 ? '+' : ''}
            {formatCurrency(data.difference)}
          </span>
        </div>

        {/* Comparison with last month */}
        <div className="flex items-center justify-center gap-2">
          <div
            className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${
              isPositiveChange
                ? 'bg-green-500/10 text-green-600 dark:text-green-400'
                : 'bg-red-500/10 text-red-600 dark:text-red-400'
            }`}
          >
            {isPositiveChange ? (
              <TrendingUp className="w-3 h-3" />
            ) : (
              <TrendingDown className="w-3 h-3" />
            )}
            <span>{isPositiveChange ? '+' : ''}{data.percentageVsLastMonth}%</span>
          </div>
          <span className="text-xs text-muted-foreground">vs last month</span>
        </div>

        {/* Budget Progress */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Budget Limit</span>
            <span className="font-medium">
              {formatCurrency(data.budgetUsed)} / {formatCurrency(data.budgetLimit)}
            </span>
          </div>
          <div className="h-3 bg-secondary rounded-full overflow-hidden">
            <div
              className={`h-full ${getProgressColor()} transition-all duration-500 rounded-full`}
              style={{ width: `${Math.min(budgetPercentage, 100)}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-xs">
            <span
              className={
                isUnderBudget
                  ? 'text-green-600 dark:text-green-400'
                  : 'text-red-600 dark:text-red-400'
              }
            >
              {budgetPercentage.toFixed(0)}% used
            </span>
            <span className="text-muted-foreground">
              {formatCurrency(data.budgetLimit - data.budgetUsed)} remaining
            </span>
          </div>
        </div>
      </div>
    </WidgetWrapper>
  );
}
