import "jsr:@supabase/functions-js/edge-runtime.d.ts";

import { createClient } from "@supabase/supabase-js";
import { PlaidAdapter, TrueLayerAdapter, IBankProvider } from "./bank-providers.ts";

const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const supabase = createClient(supabaseUrl, supabaseServiceKey);

// Encryption key for pgcrypto - should be stored securely
const ENCRYPTION_KEY = Deno.env.get("TOKEN_ENCRYPTION_KEY") || "default-key-change-me";

function getProvider(providerName: string): IBankProvider {
  switch (providerName) {
    case "plaid":
      return new PlaidAdapter();
    case "truelayer":
    case "gocardless":
      return new TrueLayerAdapter();
    default:
      throw new Error(`Unknown provider: ${providerName}`);
  }
}

function generateTransactionHash(tx: { date: string; amount: number; merchant_name?: string; external_id?: string }): string {
  const input = `${tx.date}|${tx.amount}|${tx.merchant_name || ""}|${tx.external_id || ""}`;
  // Simple hash using Web Crypto API
  const encoder = new TextEncoder();
  const data = encoder.encode(input);
  return Array.from(new Uint8Array(data))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function decryptToken(encryptedToken: string): Promise<string> {
  // Decrypt using pgcrypto via SQL
  const { data, error } = await supabase.rpc("decrypt_token", { encrypted_token: encryptedToken, key: ENCRYPTION_KEY });
  if (error) {
    console.error("Failed to decrypt token:", error);
    throw error;
  }
  return data;
}

async function syncConnection(connection: any) {
  const provider = getProvider(connection.provider);

  let accessToken: string;
  try {
    accessToken = await decryptToken(connection.access_token);
  } catch {
    // Mark connection as needing reconnect
    await supabase
      .from("bank_connections")
      .update({ status: "needs_reconnect" })
      .eq("id", connection.id);
    return;
  }

  const endDate = new Date().toISOString().split("T")[0];
  const startDate = connection.last_synced_at
    ? new Date(connection.last_synced_at).toISOString().split("T")[0]
    : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0]; // 30 days ago

  try {
    const transactions = await provider.fetchTransactions(accessToken, startDate, endDate);

    for (const tx of transactions) {
      const hash = generateTransactionHash({
        date: tx.date,
        amount: tx.amount,
        merchant_name: tx.merchant_name || tx.name,
        external_id: tx.transaction_id || tx.id,
      });

      // Upsert transaction with duplicate detection
      const { error: upsertError } = await supabase.from("transactions").upsert(
        {
          user_id: connection.user_id,
          external_id: tx.transaction_id || tx.id,
          hash: hash,
          amount: Math.abs(tx.amount),
          type: tx.amount < 0 ? "expense" : "income",
          description: tx.merchant_name || tx.name || "Bank Transaction",
          date: tx.date,
          is_imported: true,
          status: "PENDING_REVIEW",
          // Auto-categorization placeholder
          category_id: null,
        },
        { onConflict: "hash", ignoreDuplicates: true }
      );

      if (upsertError) {
        console.error("Failed to upsert transaction:", upsertError);
      }
    }

    // Update last_synced_at
    await supabase
      .from("bank_connections")
      .update({ last_synced_at: new Date().toISOString(), status: "active" })
      .eq("id", connection.id);

    console.log(`Synced ${transactions.length} transactions for connection ${connection.id}`);
  } catch (err) {
    console.error(`Error syncing connection ${connection.id}:`, err);
    await supabase
      .from("bank_connections")
      .update({ status: "error" })
      .eq("id", connection.id);
  }
}

Deno.serve(async (req: Request) => {
  // Verify request is from pg_cron or authorized source
  const authHeader = req.headers.get("Authorization");
  if (!authHeader || !authHeader.includes(supabaseServiceKey)) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401 });
  }

  try {
    // Fetch all active bank connections
    const { data: connections, error } = await supabase
      .from("bank_connections")
      .select("*")
      .eq("status", "active");

    if (error) {
      throw error;
    }

    console.log(`Found ${connections?.length || 0} active connections to sync`);

    // Process each connection
    for (const connection of connections || []) {
      await syncConnection(connection);
    }

    return new Response(JSON.stringify({ success: true, synced: connections?.length || 0 }), {
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("Sync failed:", err);
    return new Response(JSON.stringify({ error: "Sync failed", details: String(err) }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
});
