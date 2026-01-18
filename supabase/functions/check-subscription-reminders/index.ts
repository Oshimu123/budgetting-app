import "jsr:@supabase/functions-js/edge-runtime.d.ts";

import { createClient } from "@supabase/supabase-js";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const today = new Date();
    const threeDaysFromNow = new Date();
    threeDaysFromNow.setDate(today.getDate() + 3);
    
    // Convert to ISO string for comparison (YYYY-MM-DD)
    const todayStr = today.toISOString().split('T')[0];
    const threeDaysStr = threeDaysFromNow.toISOString().split('T')[0];
    
    // For yearly subscriptions, check 30 days out
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(today.getDate() + 30);
    const thirtyDaysStr = thirtyDaysFromNow.toISOString().split('T')[0];

    // 1. Fetch active subscriptions where next_billing_date matches our criteria
    // We get all active subscriptions and filter in memory or get via multiple queries.
    // Let's get all active ones to process complex logic (balance check etc).
    const { data: subscriptions, error: subError } = await supabaseClient
      .from('subscriptions')
      .select(`
        id,
        user_id,
        name,
        amount,
        billing_frequency,
        next_billing_date,
        status,
        payment_method_id,
        accounts (
            id,
            balance,
            account_name
        )
      `)
      .eq('status', 'active')
      .or(`status.eq.trial`); // Check active OR trial

    if (subError) throw subError;

    const notifications = [];

    for (const sub of subscriptions) {
       const nextBill = sub.next_billing_date;
       if (!nextBill) continue;

       // Check 1: Upcoming Bill Reminder
       let shouldNotifyBill = false;
       let reminderType = 'reminder';

       if (sub.billing_frequency === 'yearly') {
           if (nextBill === thirtyDaysStr) shouldNotifyBill = true;
       } 
       
       if (nextBill === threeDaysStr) {
           shouldNotifyBill = true;
       }

       if (shouldNotifyBill) {
           // Create Notification
           notifications.push({
               user_id: sub.user_id,
               subscription_id: sub.id,
               type: 'reminder',
               message: `Upcoming charge: ${sub.name} will charge €${sub.amount} on ${nextBill}.`,
               scheduled_for: todayStr,
               metadata: { amount: sub.amount, date: nextBill }
           });
       }

       // Check 2: Trial Ending
       if (sub.status === 'trial' && nextBill === threeDaysStr) {
           notifications.push({
               user_id: sub.user_id,
               subscription_id: sub.id,
               type: 'trial_ending',
               message: `Free trial for ${sub.name} ends in 3 days. Cancel now if you don't want to be charged.`,
               scheduled_for: todayStr,
               metadata: { date: nextBill }
           });
       }

       // Check 3: Insufficient Funds
       // Only if we are close to billing (e.g., 3 days out) AND linked account balance is known
       if (shouldNotifyBill && sub.payment_method_id && sub.accounts) {
           // We joined accounts table
           // Note: Supabase JS join syntax returns array or single object depending on relationship.
           // Assumed single relation here.
           const account = Array.isArray(sub.accounts) ? sub.accounts[0] : sub.accounts;
           
           if (account && account.balance < sub.amount) {
                notifications.push({
                   user_id: sub.user_id,
                   subscription_id: sub.id,
                   type: 'alert',
                   message: `⚠️ Insufficient funds! ${sub.name} is due soon (€${sub.amount}) but ${account.account_name} only has €${account.balance}.`,
                   scheduled_for: todayStr,
                   metadata: { 
                       required: sub.amount, 
                       available: account.balance,
                       account_name: account.account_name
                   }
               });
           }
       }
    }

    // Insert notifications (check for duplicates logic could be added here or in DB)
    // For simplicity, we just insert. A smarter system would check if one exists for this sub_id + date + type.
    if (notifications.length > 0) {
        // Optimization: Deduplication
        // We can't easily do "insert if not exists" in one batch call without a unique constraint or stored proc.
        // Assuming the "subscription_notifications" table logic or a daily cron job that only runs once handles this prevents spam.
        // Or we check existance.
        
        // Let's just insert for now.
        const { error: insertError } = await supabaseClient
            .from('subscription_notifications')
            .insert(notifications);
        
        if (insertError) throw insertError;
    }

    return new Response(
      JSON.stringify({ message: `Processed ${subscriptions.length} subscriptions. Created ${notifications.length} notifications.` }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error: any) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
