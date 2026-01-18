/// <reference types="https://deno.land/x/edge_runtime@1.1.0/types.d.ts" />

import { serve } from "std/http/server.ts";
import { createClient } from "@supabase/supabase-js";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    // 1. Fetch transactions from the last 90 days
    const ninetyDaysAgo = new Date();
    ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);

    const { data: transactions, error: fetchError } = await supabaseClient
      .from('transactions')
      .select('id, user_id, amount, merchant, transaction_date')
      .gte('transaction_date', ninetyDaysAgo.toISOString())
      .order('transaction_date', { ascending: true });

    if (fetchError) throw fetchError;

    if (!transactions || transactions.length === 0) {
      return new Response(
        JSON.stringify({ message: 'No transactions found', suggestions: [] }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // 2. Group by merchant
    const merchantGroups: Record<string, typeof transactions> = {};
    const merchantUserIds: Record<string, string> = {};

    transactions.forEach(tx => {
      // Normalize merchant name (simple normalization)
      const merchant = tx.merchant?.trim().toLowerCase();
      if (!merchant) return;

      if (!merchantGroups[merchant]) {
        merchantGroups[merchant] = [];
        merchantUserIds[merchant] = tx.user_id; // Store user_id for this merchant group
      }
      merchantGroups[merchant].push(tx);
    });

    const suggestions = [];

    // 3. Analyze patterns for each merchant
    for (const merchant in merchantGroups) {
      const txs = merchantGroups[merchant];
      if (txs.length < 3) continue; // Need at least 3 to detect a pattern

      // Sort by date just in case
      txs.sort((a: any, b: any) => new Date(a.transaction_date).getTime() - new Date(b.transaction_date).getTime());

      // Check amounts (must be within 1% variance)
      const amounts = txs.map((t: any) => t.amount);
      const avgAmount = amounts.reduce((sum: number, a: number) => sum + a, 0) / amounts.length;
      const isConsistentAmount = amounts.every((a: number) => Math.abs(a - avgAmount) / avgAmount < 0.01);

      if (!isConsistentAmount) continue;

      // Check time intervals
      const dates = txs.map((t: any) => new Date(t.transaction_date).getTime());
      const intervals = [];
      for (let i = 1; i < dates.length; i++) {
        const diffDays = (dates[i] - dates[i - 1]) / (1000 * 60 * 60 * 24);
        intervals.push(diffDays);
      }

      const avgInterval = intervals.reduce((sum, i) => sum + i, 0) / intervals.length;
      
      // Determine if it looks like a monthly (28-31 days) or weekly (7 days) subscription
      // Relaxed interval check: +/- 3 days variance on average? Or verify each interval
      const isMonthly = intervals.every((i: number) => i >= 26 && i <= 32); // Rough check
      const isWeekly = intervals.every((i: number) => i >= 6 && i <= 8);

      if (isMonthly || isWeekly) {
         // Check if subscription already exists
         const userId = merchantUserIds[merchant];
         const { data: existingSub } = await supabaseClient
            .from('subscriptions')
            .select('id')
            .ilike('name', `%${merchant}%`)
            .eq('user_id', userId)
            .maybeSingle();

         if (!existingSub) {
             // Create a suggestion notification
             const frequency = isMonthly ? 'monthly' : 'weekly';
             
             // Check if we already notified about this recently? (Optional optimization)
             // For now, valid suggestion.
             suggestions.push({
                 user_id: userId,
                 merchant: merchant,
                 amount: avgAmount,
                 frequency: frequency,
                 detected_dates: dates
             });

             // Insert notification
             await supabaseClient.from('subscription_notifications').insert({
                 user_id: userId,
                 type: 'suggestion',
                 message: `Is ${merchant} a recurring ${frequency} subscription? Detected ${txs.length} transactions of ~${avgAmount}.`,
                 scheduled_for: new Date().toISOString(),
                 metadata: {
                     merchant_name: merchant,
                     suggested_amount: avgAmount,
                     frequency: frequency
                 }
             });
         }
      }
    }

    return new Response(
      JSON.stringify({ message: 'Analysis complete', suggestions: suggestions }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error: any) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
