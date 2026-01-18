'use client';

import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { TrendingUp, TrendingDown, Wallet } from 'lucide-react';
import { PortfolioMetrics, AllocationBreakdown } from '@/types/investments';

interface PortfolioSummaryProps {
  metrics: PortfolioMetrics;
  allocation: AllocationBreakdown[];
  loading?: boolean;
  lastUpdated?: Date | null;
}

/**
 * Portfolio summary with allocation pie chart
 */
export function PortfolioSummary({
  metrics,
  allocation,
  loading = false,
  lastUpdated,
}: PortfolioSummaryProps) {
  const isGain = metrics.unrealizedGain >= 0;

  // Format currency
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-EU', {
      style: 'currency',
      currency: metrics.baseCurrency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  };

  // Format percentage
  const formatPercent = (value: number) => {
    const sign = value >= 0 ? '+' : '';
    return `${sign}${value.toFixed(2)}%`;
  };

  // Custom tooltip for pie chart
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white dark:bg-gray-800 px-3 py-2 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700">
          <p className="font-medium text-gray-900 dark:text-white">
            {data.assetType}
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {formatCurrency(data.value)} ({data.percentage.toFixed(1)}%)
          </p>
        </div>
      );
    }
    return null;
  };

  if (loading && metrics.totalValue === 0) {
    return (
      <div className="bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl p-6 text-white">
        <div className="flex items-center justify-center gap-3 py-8">
          <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
          <span>Loading portfolio...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl p-6 text-white">
      {/* Header */}
      <div className="flex items-center gap-2 mb-6">
        <Wallet className="w-5 h-5" />
        <h3 className="text-lg font-semibold">Portfolio Summary</h3>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Metrics */}
        <div className="space-y-4">
          {/* Total Value */}
          <div>
            <p className="text-sm text-white/80">Total Value</p>
            <p className="text-3xl font-bold">
              {formatCurrency(metrics.totalValue)}
            </p>
          </div>

          {/* Total Invested */}
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-white/80">Total Invested</p>
              <p className="text-xl font-semibold">
                {formatCurrency(metrics.totalInvested)}
              </p>
            </div>
          </div>

          {/* Unrealized Gain/Loss */}
          <div className={`flex items-center gap-3 p-4 rounded-lg ${
            isGain ? 'bg-green-500/20' : 'bg-red-500/20'
          }`}>
            {isGain ? (
              <TrendingUp className="w-8 h-8" />
            ) : (
              <TrendingDown className="w-8 h-8" />
            )}
            <div>
              <p className="text-sm text-white/80">Unrealized Gain/Loss</p>
              <div className="flex items-baseline gap-2">
                <p className="text-xl font-bold">
                  {formatCurrency(metrics.unrealizedGain)}
                </p>
                <p className="text-sm font-medium">
                  ({formatPercent(metrics.unrealizedGainPercent)})
                </p>
              </div>
            </div>
          </div>

          {/* Last Updated */}
          {lastUpdated && (
            <p className="text-xs text-white/60">
              Last updated: {lastUpdated.toLocaleTimeString()}
            </p>
          )}
        </div>

        {/* Allocation Pie Chart */}
        <div className="h-64">
          {allocation.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={allocation as any}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={2}
                  dataKey="value"
                  nameKey="assetType"
                  label={(props: any) => 
                    `${props.assetType} ${props.percentage.toFixed(0)}%`
                  }
                  labelLine={false}
                >
                  {allocation.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend
                  formatter={(value) => (
                    <span className="text-white text-sm">{value}</span>
                  )}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center">
              <p className="text-white/60 text-center">
                Add investments to see<br />allocation breakdown
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
