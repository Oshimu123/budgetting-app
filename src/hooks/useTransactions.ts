import { useState, useEffect, useCallback, useRef } from 'react';
import { createClient } from '@/utils/supabase/client';
import { FilterConfig, buildTransactionQuery } from '@/services/filterService';
// Define a local or imported interface for Transaction if available, otherwise any
// For now, I'll allow extensive type inference, but assume basic Transaction shape.

const PAGE_SIZE = 20;

export function useTransactions(initialFilters?: FilterConfig) {
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(0);
  
  // Use a ref to keep track of the latest filters to avoid stale closures in timeouts if we did custom debouncing
  // But here we rely on the effect dependency array.
  const [filters, setFilters] = useState<FilterConfig>(initialFilters || {});

  const supabase = createClient();
  const debounceTimer = useRef<NodeJS.Timeout | null>(null);

  const fetchTransactions = useCallback(async () => {
    // Clear any pending debounce
    if (debounceTimer.current) clearTimeout(debounceTimer.current);

    debounceTimer.current = setTimeout(async () => {
      setLoading(true);
      setError(null);

      try {
        let query = buildTransactionQuery(supabase, filters);

        // Pagination
        const from = page * PAGE_SIZE;
        const to = from + PAGE_SIZE - 1;
        
        query = query
          .range(from, to)
          .order('date', { ascending: false });

        const { data, error, count } = await query;

        if (error) throw error;

        setTransactions(data || []);
        if (count !== null) setTotalCount(count);
      } catch (err: any) {
        console.error('Error fetching transactions:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }, 300); // 300ms debounce
  }, [filters, page, supabase]);

  useEffect(() => {
    fetchTransactions();
    return () => {
      if (debounceTimer.current) clearTimeout(debounceTimer.current);
    };
  }, [fetchTransactions]);

  const updateFilters = (newFilters: Partial<FilterConfig>) => {
    // Reset to page 0 when filters change
    setFilters(prev => ({ ...prev, ...newFilters }));
    setPage(0);
  };

  const nextPage = () => {
    if ((page + 1) * PAGE_SIZE < totalCount) {
      setPage(p => p + 1);
    }
  };

  const prevPage = () => {
    if (page > 0) {
      setPage(p => p - 1);
    }
  };

  return {
    transactions,
    loading,
    error,
    totalCount,
    page,
    totalPages: Math.ceil(totalCount / PAGE_SIZE),
    filters,
    updateFilters,
    nextPage,
    prevPage,
    setPage,
    refresh: fetchTransactions
  };
}
