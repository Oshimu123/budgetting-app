import { SupabaseClient } from '@supabase/supabase-js';

export type TransactionType = 'income' | 'expense' | 'transfer';

export interface FilterConfig {
  textSearch?: string;
  dateFrom?: Date;
  dateTo?: Date;
  minAmount?: number;
  maxAmount?: number;
  categoryIds?: string[];
  accountIds?: string[];
  tags?: string[];
  hasReceipt?: boolean;
  isRecurring?: boolean;
  types?: TransactionType[];
}

export interface SavedFilter {
  id: string;
  user_id: string;
  name: string;
  criteria: FilterConfig;
}

/**
 * Helper to build the Supabase query based on FilterConfig.
 * This can be used by the hook or API service.
 */
export const buildTransactionQuery = (
  supabase: SupabaseClient,
  filters: FilterConfig
) => {
  let query = supabase
    .from('transactions')
    .select('*, categories(name, color, icon_key), accounts(name)', { count: 'exact' });

  // Text Search (Full-text search using the generated column)
  if (filters.textSearch && filters.textSearch.trim() !== '') {
    // websearch_to_tsquery is good for "natural" user queries
    query = query.textSearch('search_vector', filters.textSearch, {
      type: 'websearch',
      config: 'english'
    });
  }

  // Date Range
  if (filters.dateFrom) {
    query = query.gte('date', filters.dateFrom.toISOString());
  }
  if (filters.dateTo) {
    query = query.lte('date', filters.dateTo.toISOString());
  }

  // Amount Range
  if (filters.minAmount !== undefined) {
    query = query.gte('amount', filters.minAmount);
  }
  if (filters.maxAmount !== undefined) {
    query = query.lte('amount', filters.maxAmount);
  }

  // Arrays
  if (filters.categoryIds && filters.categoryIds.length > 0) {
    query = query.in('category_id', filters.categoryIds);
  }
  if (filters.accountIds && filters.accountIds.length > 0) {
    query = query.in('account_id', filters.accountIds);
  }
  if (filters.types && filters.types.length > 0) {
    query = query.in('type', filters.types);
  }

  // Tags (Assuming tags is a text[] column)
  if (filters.tags && filters.tags.length > 0) {
    query = query.contains('tags', filters.tags);
  }

  // Booleans
  if (filters.hasReceipt) {
    query = query.not('receipt_url', 'is', null);
  }
  if (filters.isRecurring) {
    query = query.eq('is_recurring', true);
  }

  return query;
};
