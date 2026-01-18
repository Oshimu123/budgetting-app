'use client';

import { TrendingUp, TrendingDown } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { WidgetWrapper } from '@/components/WidgetWrapper';
import type { NetWorthData } from '@/types';

interface NetWorthWidgetProps {
  data: NetWorthData;
  isLoading?: boolean;
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('nl-NL', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: 2,
  }).format(amount);
}

export function NetWorthWidget({ data, isLoading }: NetWorthWidgetProps) {
  const isPositive = data.percentageChange >= 0;

  return (
    <WidgetWrapper title="Net Worth" isLoading={isLoading} noPadding>
      <div className="p-4 pb-0">
        {/* Net Worth Value */}
        <div className="mb-4">
          <div className="flex items-baseline gap-3">
            <span className="text-3xl font-bold text-foreground">
              {formatCurrency(data.netWorth)}
            </span>
            <div
              className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-sm font-medium ${
                isPositive
                  ? 'bg-green-500/10 text-green-600 dark:text-green-400'
                  : 'bg-red-500/10 text-red-600 dark:text-red-400'
              }`}
            >
              {isPositive ? (
                <TrendingUp className="w-3.5 h-3.5" />
              ) : (
                <TrendingDown className="w-3.5 h-3.5" />
              )}
              <span>{isPositive ? '+' : ''}{data.percentageChange.toFixed(1)}%</span>
            </div>
          </div>
          <p className="text-sm text-muted-foreground mt-1">Last 30 days</p>
        </div>

        {/* Assets & Liabilities */}
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="p-3 rounded-lg bg-green-500/5 border border-green-500/20">
            <p className="text-xs text-muted-foreground mb-1">Total Assets</p>
            <p className="text-lg font-semibold text-green-600 dark:text-green-400">
              {formatCurrency(data.totalAssets)}
            </p>
          </div>
          <div className="p-3 rounded-lg bg-red-500/5 border border-red-500/20">
            <p className="text-xs text-muted-foreground mb-1">Total Liabilities</p>
            <p className="text-lg font-semibold text-red-600 dark:text-red-400">
              {formatCurrency(data.totalLiabilities)}
            </p>
          </div>
        </div>
      </div>

      {/* Trend Chart */}
      <div className="h-32 px-2">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data.trend} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="netWorthGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis dataKey="date" hide />
            <YAxis hide domain={['dataMin - 1000', 'dataMax + 1000']} />
            <Tooltip
              contentStyle={{
                backgroundColor: 'hsl(var(--card))',
                border: '1px solid hsl(var(--border))',
                borderRadius: '8px',
                boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
              }}
              labelStyle={{ color: 'hsl(var(--muted-foreground))' }}
              formatter={(value: any) => [formatCurrency(Number(value)), 'Net Worth']}
            />
            <Area
              type="monotone"
              dataKey="netWorth"
              stroke="hsl(var(--primary))"
              strokeWidth={2}
              fill="url(#netWorthGradient)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </WidgetWrapper>
  );
}
