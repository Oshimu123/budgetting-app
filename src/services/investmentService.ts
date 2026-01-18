import { createClient } from '@/utils/supabase/client';
import {
  InvestmentHolding,
  InvestmentTransaction,
  CreateHoldingInput,
  CreateTransactionInput,
  AddInvestmentInput,
} from '@/types/investments';

export const InvestmentService = {
  // =========================================================================
  // HOLDINGS
  // =========================================================================

  async getHoldings(): Promise<InvestmentHolding[]> {
    const supabase = createClient();
    const { data, error } = await (supabase as any)
      .from('investment_holdings')
      .select('*')
      .gt('quantity', 0) // Only active holdings
      .order('symbol', { ascending: true });

    if (error) throw error;
    return data as InvestmentHolding[];
  },

  async getHolding(id: string): Promise<InvestmentHolding> {
    const supabase = createClient();
    const { data, error } = await (supabase as any)
      .from('investment_holdings')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;
    return data as InvestmentHolding;
  },

  async createHolding(input: CreateHoldingInput): Promise<InvestmentHolding> {
    const supabase = createClient();
    const { data, error } = await (supabase as any)
      .from('investment_holdings')
      .insert({
        ...input,
        quantity: 0,
        avg_cost_basis: 0,
      })
      .select()
      .single();

    if (error) throw error;
    return data as InvestmentHolding;
  },

  async deleteHolding(id: string): Promise<void> {
    const supabase = createClient();
    const { error } = await (supabase as any)
      .from('investment_holdings')
      .delete()
      .eq('id', id);

    if (error) throw error;
  },

  // =========================================================================
  // TRANSACTIONS
  // =========================================================================

  async getTransactions(holdingId: string): Promise<InvestmentTransaction[]> {
    const supabase = createClient();
    const { data, error } = await (supabase as any)
      .from('investment_transactions')
      .select('*')
      .eq('holding_id', holdingId)
      .order('date', { ascending: false });

    if (error) throw error;
    return data as InvestmentTransaction[];
  },

  async createTransaction(input: CreateTransactionInput): Promise<InvestmentTransaction> {
    const supabase = createClient();
    const { data, error } = await (supabase as any)
      .from('investment_transactions')
      .insert(input)
      .select()
      .single();

    if (error) throw error;
    return data as InvestmentTransaction;
  },

  async deleteTransaction(id: string): Promise<void> {
    const supabase = createClient();
    const { error } = await (supabase as any)
      .from('investment_transactions')
      .delete()
      .eq('id', id);

    if (error) throw error;
  },

  // =========================================================================
  // ADD INVESTMENT (Combined: holding + transaction)
  // =========================================================================

  /**
   * Adds a new investment by:
   * 1. Finding or creating the holding
   * 2. Creating the transaction
   * The trigger will auto-update quantity and avg_cost_basis
   */
  async addInvestment(input: AddInvestmentInput): Promise<{
    holding: InvestmentHolding;
    transaction: InvestmentTransaction;
  }> {
    const supabase = createClient();

    // 1. Try to find existing holding for this symbol/broker
    const { data: existingHoldings } = await (supabase as any)
      .from('investment_holdings')
      .select('*')
      .eq('symbol', input.symbol.toUpperCase())
      .eq('broker_name', input.broker_name || null);

    let holding: InvestmentHolding;

    if (existingHoldings && existingHoldings.length > 0) {
      // Use existing holding
      holding = existingHoldings[0] as InvestmentHolding;
    } else {
      // Create new holding
      holding = await this.createHolding({
        symbol: input.symbol.toUpperCase(),
        asset_type: input.asset_type,
        broker_name: input.broker_name,
        currency: input.currency || 'USD',
      });
    }

    // 2. Create the transaction
    const transaction = await this.createTransaction({
      holding_id: holding.id,
      type: input.transaction_type,
      quantity: input.quantity,
      price: input.price,
      date: input.date,
      fees: input.fees || 0,
    });

    // 3. Fetch updated holding (trigger updates quantity and avg_cost_basis)
    const updatedHolding = await this.getHolding(holding.id);

    return {
      holding: updatedHolding,
      transaction,
    };
  },

  // =========================================================================
  // PORTFOLIO SUMMARY
  // =========================================================================

  async getPortfolioSymbols(): Promise<string[]> {
    const holdings = await this.getHoldings();
    return holdings.map(h => h.symbol);
  },
};
