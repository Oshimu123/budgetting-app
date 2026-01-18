// Investment Portfolio Types

export type AssetType = 'STOCK' | 'CRYPTO' | 'ETF';
export type InvestmentTransactionType = 'BUY' | 'SELL' | 'DIVIDEND';

/**
 * Investment holding representing a position in an asset
 */
export interface InvestmentHolding {
  id: string;
  user_id: string;
  broker_name: string | null;
  symbol: string;
  asset_type: AssetType;
  quantity: number;
  avg_cost_basis: number;
  currency: string;
  total_invested: number; // Computed: quantity * avg_cost_basis
  created_at: string;
  updated_at: string;
}

/**
 * Investment transaction (buy, sell, dividend)
 */
export interface InvestmentTransaction {
  id: string;
  holding_id: string;
  type: InvestmentTransactionType;
  quantity: number;
  price: number;
  date: string;
  fees: number;
  notes: string | null;
  created_at: string;
}

/**
 * Cached market price
 */
export interface MarketPrice {
  symbol: string;
  price: number;
  currency: string;
  last_updated_at: string;
}

/**
 * Input for creating a new holding
 */
export interface CreateHoldingInput {
  broker_name?: string;
  symbol: string;
  asset_type: AssetType;
  currency?: string;
}

/**
 * Input for creating a transaction
 */
export interface CreateTransactionInput {
  holding_id: string;
  type: InvestmentTransactionType;
  quantity: number;
  price: number;
  date: string;
  fees?: number;
  notes?: string;
}

/**
 * Input for adding a new investment (creates holding + transaction)
 */
export interface AddInvestmentInput {
  symbol: string;
  asset_type: AssetType;
  broker_name?: string;
  transaction_type: InvestmentTransactionType;
  quantity: number;
  price: number;
  date: string;
  fees?: number;
  currency?: string;
}

/**
 * Portfolio performance metrics
 */
export interface PortfolioMetrics {
  totalValue: number;           // Sum of all current values
  totalInvested: number;        // Sum of all invested amounts
  unrealizedGain: number;       // totalValue - totalInvested
  unrealizedGainPercent: number;// (unrealizedGain / totalInvested) * 100
  baseCurrency: string;         // Normalized currency (EUR)
}

/**
 * Holding with live price data
 */
export interface HoldingWithPrice extends InvestmentHolding {
  currentPrice: number;
  currentPriceCurrency: string;
  currentValue: number;         // quantity * currentPrice (normalized to base currency)
  unrealizedGain: number;       // currentValue - total_invested
  unrealizedGainPercent: number;
  priceLastUpdated: string;
}

/**
 * Allocation breakdown by asset type
 */
export interface AllocationBreakdown {
  assetType: AssetType;
  value: number;
  percentage: number;
  color: string;
}

/**
 * Response from fetch-market-prices Edge Function
 */
export interface MarketPriceResponse {
  prices: {
    [symbol: string]: {
      price: number;
      currency: string;
      lastUpdated: string;
    };
  };
  forexRates: {
    [pair: string]: number; // e.g., "USDEUR": 0.92
  };
  baseCurrency: string;
  cachedCount: number;
  fetchedCount: number;
}

/**
 * Symbol search result from market API
 */
export interface SymbolSearchResult {
  symbol: string;
  name: string;
  type: AssetType;
  exchange: string;
  currency: string;
}
