import { useState, useEffect, useCallback, useMemo } from 'react';
import Decimal from 'decimal.js';
import {
  InvestmentHolding,
  HoldingWithPrice,
  PortfolioMetrics,
  AllocationBreakdown,
  MarketPriceResponse,
  AssetType,
} from '@/types/investments';
import { InvestmentService } from '@/services/investmentService';
import { MarketPriceService } from '@/services/marketPriceService';

// Asset type colors for pie chart
const ASSET_TYPE_COLORS: Record<AssetType, string> = {
  STOCK: '#3b82f6', // Blue
  ETF: '#10b981',   // Green
  CRYPTO: '#f59e0b', // Amber
};

interface UsePortfolioPerformanceResult {
  holdings: HoldingWithPrice[];
  metrics: PortfolioMetrics;
  allocation: AllocationBreakdown[];
  loading: boolean;
  refreshing: boolean;
  error: Error | null;
  refresh: () => Promise<void>;
  lastUpdated: Date | null;
}

/**
 * Hook for portfolio performance calculations with live prices
 * Uses decimal.js for precise financial calculations
 */
export function usePortfolioPerformance(
  baseCurrency: string = 'EUR'
): UsePortfolioPerformanceResult {
  const [rawHoldings, setRawHoldings] = useState<InvestmentHolding[]>([]);
  const [priceData, setPriceData] = useState<MarketPriceResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  /**
   * Fetch holdings and prices
   */
  const fetchData = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError(null);

      // 1. Get user holdings
      const holdings = await InvestmentService.getHoldings();
      setRawHoldings(holdings);

      if (holdings.length === 0) {
        setPriceData(null);
        return;
      }

      // 2. Get live prices for all symbols
      const symbols = holdings.map(h => h.symbol);
      const prices = await MarketPriceService.fetchPrices(symbols, baseCurrency);
      setPriceData(prices);
      setLastUpdated(new Date());

    } catch (err) {
      setError(err as Error);
      console.error('Portfolio performance error:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [baseCurrency]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  /**
   * Calculate holdings with live prices using decimal.js for precision
   */
  const holdingsWithPrices: HoldingWithPrice[] = useMemo(() => {
    if (!priceData) return [];

    return rawHoldings.map(holding => {
      const priceInfo = priceData.prices[holding.symbol];
      
      if (!priceInfo) {
        // No price data available
        return {
          ...holding,
          currentPrice: 0,
          currentPriceCurrency: holding.currency,
          currentValue: 0,
          unrealizedGain: 0,
          unrealizedGainPercent: 0,
          priceLastUpdated: '',
        };
      }

      // Use decimal.js for precise calculations
      const quantity = new Decimal(holding.quantity);
      const avgCostBasis = new Decimal(holding.avg_cost_basis);
      let currentPrice = new Decimal(priceInfo.price);

      // Convert price to base currency if needed
      if (priceInfo.currency !== baseCurrency) {
        const rateKey = `${priceInfo.currency}${baseCurrency}`;
        const rate = priceData.forexRates[rateKey];
        if (rate) {
          currentPrice = currentPrice.times(rate);
        }
      }

      // Convert cost basis to base currency if needed
      let totalInvested = quantity.times(avgCostBasis);
      if (holding.currency !== baseCurrency) {
        const rateKey = `${holding.currency}${baseCurrency}`;
        const rate = priceData.forexRates[rateKey];
        if (rate) {
          totalInvested = totalInvested.times(rate);
        }
      }

      const currentValue = quantity.times(currentPrice);
      const unrealizedGain = currentValue.minus(totalInvested);
      
      // Avoid division by zero
      const unrealizedGainPercent = totalInvested.isZero()
        ? new Decimal(0)
        : unrealizedGain.dividedBy(totalInvested).times(100);

      return {
        ...holding,
        currentPrice: currentPrice.toNumber(),
        currentPriceCurrency: baseCurrency,
        currentValue: currentValue.toNumber(),
        unrealizedGain: unrealizedGain.toNumber(),
        unrealizedGainPercent: unrealizedGainPercent.toNumber(),
        priceLastUpdated: priceInfo.lastUpdated,
      };
    });
  }, [rawHoldings, priceData, baseCurrency]);

  /**
   * Calculate portfolio metrics using decimal.js
   */
  const metrics: PortfolioMetrics = useMemo(() => {
    if (holdingsWithPrices.length === 0) {
      return {
        totalValue: 0,
        totalInvested: 0,
        unrealizedGain: 0,
        unrealizedGainPercent: 0,
        baseCurrency,
      };
    }

    let totalValue = new Decimal(0);
    let totalInvested = new Decimal(0);

    for (const holding of holdingsWithPrices) {
      totalValue = totalValue.plus(holding.currentValue);
      
      // Calculate invested in base currency
      let invested = new Decimal(holding.quantity).times(holding.avg_cost_basis);
      if (holding.currency !== baseCurrency && priceData) {
        const rateKey = `${holding.currency}${baseCurrency}`;
        const rate = priceData.forexRates[rateKey];
        if (rate) {
          invested = invested.times(rate);
        }
      }
      totalInvested = totalInvested.plus(invested);
    }

    const unrealizedGain = totalValue.minus(totalInvested);
    const unrealizedGainPercent = totalInvested.isZero()
      ? new Decimal(0)
      : unrealizedGain.dividedBy(totalInvested).times(100);

    return {
      totalValue: totalValue.toNumber(),
      totalInvested: totalInvested.toNumber(),
      unrealizedGain: unrealizedGain.toNumber(),
      unrealizedGainPercent: unrealizedGainPercent.toNumber(),
      baseCurrency,
    };
  }, [holdingsWithPrices, baseCurrency, priceData]);

  /**
   * Calculate allocation breakdown by asset type
   */
  const allocation: AllocationBreakdown[] = useMemo(() => {
    if (metrics.totalValue === 0) return [];

    const byAssetType = new Map<AssetType, Decimal>();

    for (const holding of holdingsWithPrices) {
      const current = byAssetType.get(holding.asset_type) || new Decimal(0);
      byAssetType.set(holding.asset_type, current.plus(holding.currentValue));
    }

    const totalValue = new Decimal(metrics.totalValue);

    return Array.from(byAssetType.entries()).map(([assetType, value]) => ({
      assetType,
      value: value.toNumber(),
      percentage: value.dividedBy(totalValue).times(100).toNumber(),
      color: ASSET_TYPE_COLORS[assetType],
    }));
  }, [holdingsWithPrices, metrics.totalValue]);

  return {
    holdings: holdingsWithPrices,
    metrics,
    allocation,
    loading,
    refreshing,
    error,
    refresh: () => fetchData(true),
    lastUpdated,
  };
}
