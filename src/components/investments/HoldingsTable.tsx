'use client';

import { RefreshCw, TrendingUp, TrendingDown, ArrowUpDown } from 'lucide-react';
import { HoldingWithPrice } from '@/types/investments';

interface HoldingsTableProps {
  holdings: HoldingWithPrice[];
  loading: boolean;
  refreshing: boolean;
  onRefresh: () => void;
  baseCurrency?: string;
}

/**
 * Holdings table with color-coded gain/loss
 */
export function HoldingsTable({
  holdings,
  loading,
  refreshing,
  onRefresh,
  baseCurrency = 'EUR',
}: HoldingsTableProps) {
  // Format currency
  const formatCurrency = (value: number, currency: string = baseCurrency) => {
    return new Intl.NumberFormat('en-EU', {
      style: 'currency',
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  };

  // Format percentage
  const formatPercent = (value: number) => {
    const sign = value >= 0 ? '+' : '';
    return `${sign}${value.toFixed(2)}%`;
  };

  // Format quantity (more decimals for crypto)
  const formatQuantity = (quantity: number, assetType: string) => {
    const decimals = assetType === 'CRYPTO' ? 6 : 2;
    return quantity.toLocaleString('en-US', {
      minimumFractionDigits: 0,
      maximumFractionDigits: decimals,
    });
  };

  if (loading && holdings.length === 0) {
    return (
      <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-8">
        <div className="flex items-center justify-center gap-3">
          <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
          <span className="text-gray-500">Loading holdings...</span>
        </div>
      </div>
    );
  }

  if (holdings.length === 0) {
    return (
      <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-8 text-center">
        <p className="text-gray-500 dark:text-gray-400">
          No holdings yet. Add your first investment to get started.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
          Holdings
        </h3>
        <button
          onClick={onRefresh}
          disabled={refreshing}
          className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
          Refresh Prices
        </button>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-gray-50 dark:bg-gray-800/50">
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Symbol
              </th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Type
              </th>
              <th className="px-6 py-3 text-right text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Quantity
              </th>
              <th className="px-6 py-3 text-right text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Cost Basis
              </th>
              <th className="px-6 py-3 text-right text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Current Price
              </th>
              <th className="px-6 py-3 text-right text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Total Value
              </th>
              <th className="px-6 py-3 text-right text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Gain/Loss
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
            {holdings.map((holding) => {
              const isGain = holding.unrealizedGain >= 0;
              
              return (
                <tr
                  key={holding.id}
                  className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
                >
                  {/* Symbol */}
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div>
                        <div className="font-semibold text-gray-900 dark:text-white">
                          {holding.symbol}
                        </div>
                        {holding.broker_name && (
                          <div className="text-sm text-gray-500">
                            {holding.broker_name}
                          </div>
                        )}
                      </div>
                    </div>
                  </td>

                  {/* Asset Type */}
                  <td className="px-6 py-4">
                    <span className={`inline-flex px-2.5 py-1 text-xs font-medium rounded-full ${
                      holding.asset_type === 'CRYPTO' 
                        ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400'
                        : holding.asset_type === 'ETF'
                        ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                        : 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400'
                    }`}>
                      {holding.asset_type}
                    </span>
                  </td>

                  {/* Quantity */}
                  <td className="px-6 py-4 text-right text-gray-900 dark:text-white">
                    {formatQuantity(holding.quantity, holding.asset_type)}
                  </td>

                  {/* Cost Basis */}
                  <td className="px-6 py-4 text-right text-gray-900 dark:text-white">
                    {formatCurrency(holding.avg_cost_basis, holding.currency)}
                  </td>

                  {/* Current Price */}
                  <td className="px-6 py-4 text-right">
                    <div className="text-gray-900 dark:text-white">
                      {formatCurrency(holding.currentPrice, baseCurrency)}
                    </div>
                  </td>

                  {/* Total Value */}
                  <td className="px-6 py-4 text-right font-semibold text-gray-900 dark:text-white">
                    {formatCurrency(holding.currentValue)}
                  </td>

                  {/* Gain/Loss */}
                  <td className="px-6 py-4 text-right">
                    <div className={`flex items-center justify-end gap-1 font-medium ${
                      isGain ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
                    }`}>
                      {isGain ? (
                        <TrendingUp className="w-4 h-4" />
                      ) : (
                        <TrendingDown className="w-4 h-4" />
                      )}
                      <div>
                        <div>{formatCurrency(holding.unrealizedGain)}</div>
                        <div className="text-xs opacity-80">
                          {formatPercent(holding.unrealizedGainPercent)}
                        </div>
                      </div>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
