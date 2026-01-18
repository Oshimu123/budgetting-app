import { createClient } from '@/utils/supabase/client';
import { MarketPriceResponse } from '@/types/investments';

const EDGE_FUNCTION_URL = process.env.NEXT_PUBLIC_SUPABASE_URL + '/functions/v1/fetch-market-prices';

export const MarketPriceService = {
  /**
   * Fetch market prices for given symbols via Edge Function
   * The Edge Function handles caching and rate limiting
   */
  async fetchPrices(
    symbols: string[],
    baseCurrency: string = 'EUR'
  ): Promise<MarketPriceResponse> {
    const supabase = createClient();
    
    // Get current session for auth header
    const { data: { session } } = await supabase.auth.getSession();
    
    if (!session) {
      throw new Error('Not authenticated');
    }

    const response = await fetch(EDGE_FUNCTION_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${session.access_token}`,
      },
      body: JSON.stringify({
        symbols,
        baseCurrency,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to fetch market prices: ${errorText}`);
    }

    return response.json();
  },

  /**
   * Get cached prices from database (for offline/fallback)
   */
  async getCachedPrices(symbols: string[]): Promise<Map<string, {
    price: number;
    currency: string;
    lastUpdated: string;
  }>> {
    const supabase = createClient();
    
    const { data, error } = await (supabase as any)
      .from('market_prices')
      .select('symbol, price, currency, last_updated_at')
      .in('symbol', symbols);

    if (error) throw error;

    const result = new Map();
    for (const row of (data || []) as any[]) {
      result.set(row.symbol, {
        price: row.price,
        currency: row.currency,
        lastUpdated: row.last_updated_at,
      });
    }

    return result;
  },

  /**
   * Convert price from one currency to another
   */
  convertCurrency(
    amount: number,
    fromCurrency: string,
    toCurrency: string,
    forexRates: Record<string, number>
  ): number {
    if (fromCurrency === toCurrency) return amount;
    
    const rateKey = `${fromCurrency}${toCurrency}`;
    const rate = forexRates[rateKey];
    
    if (rate) {
      return amount * rate;
    }
    
    // Try inverse rate
    const inverseKey = `${toCurrency}${fromCurrency}`;
    const inverseRate = forexRates[inverseKey];
    
    if (inverseRate) {
      return amount / inverseRate;
    }
    
    // No rate available, return original
    console.warn(`No forex rate for ${fromCurrency} -> ${toCurrency}`);
    return amount;
  },

  /**
   * Search for symbols (ticker validation)
   * Uses Yahoo Finance search API
   */
  async searchSymbol(query: string): Promise<{
    symbol: string;
    name: string;
    type: string;
    exchange: string;
  }[]> {
    if (!query || query.length < 1) return [];

    try {
      // Yahoo Finance autosuggest API
      const response = await fetch(
        `https://query1.finance.yahoo.com/v1/finance/search?q=${encodeURIComponent(query)}&quotesCount=10&newsCount=0`,
        {
          headers: { 'User-Agent': 'Mozilla/5.0' },
        }
      );

      if (!response.ok) return [];

      const data = await response.json();
      const quotes = data.quotes || [];

      return quotes
        .filter((q: any) => q.symbol && q.shortname)
        .map((q: any) => ({
          symbol: q.symbol,
          name: q.shortname || q.longname || q.symbol,
          type: mapYahooTypeToAssetType(q.quoteType),
          exchange: q.exchange || 'Unknown',
        }));
    } catch (error) {
      console.error('Symbol search error:', error);
      return [];
    }
  },
};

/**
 * Map Yahoo Finance quote types to our asset types
 */
function mapYahooTypeToAssetType(yahooType: string): string {
  const mapping: Record<string, string> = {
    'EQUITY': 'STOCK',
    'ETF': 'ETF',
    'CRYPTOCURRENCY': 'CRYPTO',
    'MUTUALFUND': 'ETF',
    'INDEX': 'ETF',
  };
  return mapping[yahooType] || 'STOCK';
}
