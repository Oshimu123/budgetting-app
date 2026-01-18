import "jsr:@supabase/functions-js/edge-runtime.d.ts";

import { createClient } from "@supabase/supabase-js";

Deno.serve(async (req: Request) => {
  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    // 1. Get all budgets with rollover enabled
    const { data: budgets, error: budgetsError } = await supabaseClient
      .from('budgets')
      .select('*')
      .eq('rollover_enabled', true)

    if (budgetsError) throw budgetsError

    const updates = []

    for (const budget of budgets) {
      // Calculate previous month's range
      const now = new Date()
      const firstDayPrevMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1)
      const lastDayPrevMonth = new Date(now.getFullYear(), now.getMonth(), 0)

      // Fetch spending for previous month
      // Note: This relies on the transaction table having a date column
      const { data: spending, error: spendingError } = await supabaseClient
        .from('transactions')
        .select('amount')
        .eq('user_id', budget.user_id)
        .eq('category_id', budget.category_id)
        .gte('date', firstDayPrevMonth.toISOString())
        .lte('date', lastDayPrevMonth.toISOString())

      if (spendingError) {
        console.error(`Error fetching spending for budget ${budget.id}:`, spendingError)
        continue
      }

      const totalSpent = spending.reduce((sum, t) => sum + (t.amount || 0), 0)
      const totalBudget = budget.amount + (budget.current_rollover_amount || 0)
      const unusedAmount = Math.max(0, totalBudget - totalSpent)
      
      // rollover cap rule: MIN(unused_amount, original_budget * 0.50)
      const rolloverCap = budget.amount * 0.50
      const newRolloverAmount = Math.min(unusedAmount, rolloverCap)

      updates.push({
        id: budget.id,
        current_rollover_amount: newRolloverAmount,
        updated_at: new Date().toISOString()
      })
    }

    // Batch update (chunking might be needed for large datasets, but keeping simple for now)
    if (updates.length > 0) {
      const { error: updateError } = await supabaseClient
        .from('budgets')
        .upsert(updates)
      
      if (updateError) throw updateError
    }

    return new Response(
      JSON.stringify({ message: `Processed rollover for ${updates.length} budgets` }),
      { headers: { "Content-Type": "application/json" } },
    )
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    return new Response(
      JSON.stringify({ error: message }),
      { status: 500, headers: { "Content-Type": "application/json" } },
    )
  }
})
