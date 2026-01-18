'use client';

import { Plus, Clock } from 'lucide-react';
import { WidgetWrapper } from '@/components/WidgetWrapper';
import type { Goal } from '@/types';

interface GoalsProgressWidgetProps {
  goals: Goal[];
  isLoading?: boolean;
  onContribute?: (goal: Goal) => void;
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('nl-NL', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

function CircularProgress({ percent, size = 48 }: { percent: number; size?: number }) {
  const strokeWidth = 4;
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (percent / 100) * circumference;

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg className="transform -rotate-90" width={size} height={size}>
        {/* Background circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="hsl(var(--secondary))"
          strokeWidth={strokeWidth}
          fill="none"
        />
        {/* Progress circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="hsl(var(--primary))"
          strokeWidth={strokeWidth}
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-all duration-500"
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-xs font-bold">{Math.round(percent)}%</span>
      </div>
    </div>
  );
}

export function GoalsProgressWidget({ goals, isLoading, onContribute }: GoalsProgressWidgetProps) {
  return (
    <WidgetWrapper
      title="Goals Progress"
      isLoading={isLoading}
      isEmpty={goals.length === 0}
      emptyMessage="No goals set up"
    >
      <div className="space-y-3">
        {goals.map((goal) => (
          <div
            key={goal.id}
            className="p-3 rounded-lg border border-border/50 hover:border-border transition-colors bg-secondary/20"
          >
            <div className="flex items-start gap-3">
              {/* Progress Circle */}
              <CircularProgress percent={goal.percentComplete} />

              {/* Goal Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-lg">{goal.icon || '🎯'}</span>
                  <h4 className="font-medium text-sm truncate">{goal.name}</h4>
                </div>
                <div className="text-xs text-muted-foreground mb-2">
                  {formatCurrency(goal.currentAmount)} / {formatCurrency(goal.targetAmount)}
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Clock className="h-3 w-3" />
                  <span>{goal.daysRemaining} days remaining</span>
                </div>
              </div>

              {/* Contribute Button */}
              {onContribute && (
                <button
                  onClick={() => onContribute(goal)}
                  className="p-2 rounded-lg bg-primary/10 hover:bg-primary/20 text-primary transition-colors"
                  title="Contribute"
                >
                  <Plus className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </WidgetWrapper>
  );
}
