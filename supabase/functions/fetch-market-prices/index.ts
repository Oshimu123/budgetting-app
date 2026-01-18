import "jsr:@supabase/functions-js/edge-runtime.d.ts";

// fetch-market-prices Edge Function
// Proxies market data requests and caches prices in Supabase

import { createClient } from "@supabase/supabase-js";

const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
// Yahoo Finance API key (optional - uses free endpoint by default)
const yahooApiKey = Deno.env.get("YAHOO_FINANCE_API_KEY") || "";

const supabase = createClient(supabaseUrl, supabaseServiceKey);

// Cache freshness threshold (15 minutes in milliseconds)
const CACHE_THRESHOLD_MS = 15 * 60 * 1000;

// CORS headers
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface PriceData {
  price: number;
  currency: string;
  lastUpdated: string;
}

interface PriceResponse {
  [symbol: string]: PriceData;
}

interface CachedPrice {
  symbol: string;
  price: number;
  currency: string;
  last_updated_at: string;
}

/**
 * Fetch prices from Yahoo Finance API
 * Uses the free quote endpoint
 */
async function fetchFromYahooFinance(symbols: string[]): Promise<PriceResponse> {
  const result: PriceResponse = {};
  
  // Yahoo Finance accepts comma-separated symbols
  const symbolString = symbols.join(",");
  
  try {
    // Using Yahoo Finance v8 API (free tier)
    const url = `https://query1.finance.yahoo.com/v8/finance/chart/${symbolString}?interval=1d&range=1d`;
    
    // For multiple symbols, we need to fetch each one
    // Yahoo's batch endpoint requires API key, so we'll fetch individually
    for (const symbol of symbols) {
      try {
        const response = await fetch(
          `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?interval=1d&range=1d`,
          {
            headers: {
              "User-Agent": "Mozilla/5.0",
              ...(yahooApiKey ? { "X-API-KEY": yahooApiKey } : {}),
            },
          }
        );

        if (!response.ok) {
          console.error(`Yahoo Finance error for ${symbol}:`, response.status);
          continue;
        }

        const data = await response.json();
        const chartResult = data.chart?.result?.[0];
        
        if (chartResult) {
          const meta = chartResult.meta;
          const regularMarketPrice = meta?.regularMarketPrice;
          const currency = meta?.currency || "USD";
          
          if (regularMarketPrice !== undefined) {
            result[symbol] = {
              price: regularMarketPrice,
              currency: currency,
              lastUpdated: new Date().toISOString(),
            };
          }
        }
      } catch (symbolError) {
        console.error(`Error fetching ${symbol}:`, symbolError);
      }
    }
  } catch (error) {
    console.error("Yahoo Finance fetch error:", error);
  }

  return result;
}

/**
 * Check cache for fresh prices
 */
async function getCachedPrices(symbols: string[]): Promise<Map<string, CachedPrice>> {
  const cached = new Map<string, CachedPrice>();
  
  if (symbols.length === 0) return cached;

  const { data, error } = await supabase
    .from("market_prices")
    .select("symbol, price, currency, last_updated_at")
    .in("symbol", symbols);

  if (error) {
    console.error("Cache fetch error:", error);
    return cached;
  }

  const now = Date.now();
  
  for (const row of data || []) {
    const lastUpdated = new Date(row.last_updated_at).getTime();
    const age = now - lastUpdated;
    
    // Only include if fresh (< 15 minutes old)
    if (age < CACHE_THRESHOLD_MS) {
      cached.set(row.symbol, row);
    }
  }

  return cached;
}

/**
 * Upsert prices to cache
 */
async function updatePriceCache(prices: PriceResponse): Promise<void> {
  const rows = Object.entries(prices).map(([symbol, data]) => ({
    symbol,
    price: data.price,
    currency: data.currency,
    last_updated_at: data.lastUpdated,
  }));

  if (rows.length === 0) return;

  const { error } = await supabase
    .from("market_prices")
    .upsert(rows, { onConflict: "symbol" });

  if (error) {
    console.error("Cache update error:", error);
  }
}

/**
 * Fetch forex rate for currency conversion
 */
async function getForexRate(fromCurrency: string, toCurrency: string): Promise<number> {
  if (fromCurrency === toCurrency) return 1;
  
  // Use Yahoo Finance for forex rates
  const symbol = `${fromCurrency}${toCurrency}=X`;
  
  try {
    const response = await fetch(
      `https://query1.finance.yahoo.com/v8/finance/chart/${symbol}?interval=1d&range=1d`,
      {
        headers: { "User-Agent": "Mozilla/5.0" },
      }
    );

    if (response.ok) {
      const data = await response.json();
      const rate = data.chart?.result?.[0]?.meta?.regularMarketPrice;
      if (rate) return rate;
    }
  } catch (error) {
    console.error(`Forex error for ${fromCurrency}/${toCurrency}:`, error);
  }
  
  // Fallback rates (should be updated periodically)
  const fallbackRates: Record<string, number> = {
    "USDEUR": 0.92,
    "EURUSD": 1.09,
    "GBPEUR": 1.17,
    "EURGBP": 0.85,
  };
  
  return fallbackRates[`${fromCurrency}${toCurrency}`] || 1;
}

// =============================================================================
// MAIN HANDLER
// =============================================================================

Deno.serve(async (req: Request) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    // Verify authentication
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: "Missing authorization header" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Verify user token
    const token = authHeader.replace("Bearer ", "");
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    
    if (authError || !user) {
      return new Response(
        JSON.stringify({ error: "Invalid token" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Parse request body
    const { symbols, baseCurrency = "EUR" } = await req.json() as {
      symbols: string[];
      baseCurrency?: string;
    };

    if (!symbols || !Array.isArray(symbols) || symbols.length === 0) {
      return new Response(
        JSON.stringify({ error: "Missing or invalid symbols array" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Limit to 50 symbols per request to avoid abuse
    const limitedSymbols = symbols.slice(0, 50);

    console.log(`Fetching prices for ${limitedSymbols.length} symbols...`);

    // 1. Check cache for fresh prices
    const cachedPrices = await getCachedPrices(limitedSymbols);
    console.log(`Found ${cachedPrices.size} fresh cached prices`);

    // 2. Identify stale/missing symbols
    const staleSymbols = limitedSymbols.filter(s => !cachedPrices.has(s));
    console.log(`Need to fetch ${staleSymbols.length} stale symbols`);

    // 3. Fetch stale symbols from API
    let freshPrices: PriceResponse = {};
    if (staleSymbols.length > 0) {
      freshPrices = await fetchFromYahooFinance(staleSymbols);
      console.log(`Fetched ${Object.keys(freshPrices).length} fresh prices`);

      // 4. Update cache
      await updatePriceCache(freshPrices);
    }

    // 5. Build consolidated response
    const result: PriceResponse = {};
    
    // Add cached prices
    for (const [symbol, cached] of cachedPrices) {
      result[symbol] = {
        price: cached.price,
        currency: cached.currency,
        lastUpdated: cached.last_updated_at,
      };
    }
    
    // Add fresh prices (overwrites any stale cache entries)
    for (const [symbol, data] of Object.entries(freshPrices)) {
      result[symbol] = data;
    }

    // 6. Add forex rates for common currencies if requested
    const uniqueCurrencies = [...new Set(Object.values(result).map(p => p.currency))];
    const forexRates: Record<string, number> = {};
    
    for (const currency of uniqueCurrencies) {
      if (currency !== baseCurrency) {
        forexRates[`${currency}${baseCurrency}`] = await getForexRate(currency, baseCurrency);
      }
    }

    return new Response(
      JSON.stringify({
        prices: result,
        forexRates,
        baseCurrency,
        cachedCount: cachedPrices.size,
        fetchedCount: Object.keys(freshPrices).length,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error) {
    console.error("fetch-market-prices error:", error);
    return new Response(
      JSON.stringify({ error: "Failed to fetch market prices", details: String(error) }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
