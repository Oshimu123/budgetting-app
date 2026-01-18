import { useState, useEffect, useCallback } from 'react';
import {
  InvestmentHolding,
  InvestmentTransaction,
  AddInvestmentInput,
} from '@/types/investments';
import { InvestmentService } from '@/services/investmentService';

/**
 * Hook for managing investment holdings
 */
export function useInvestments() {
  const [holdings, setHoldings] = useState<InvestmentHolding[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchHoldings = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await InvestmentService.getHoldings();
      setHoldings(data);
    } catch (err) {
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchHoldings();
  }, [fetchHoldings]);

  const addInvestment = async (input: AddInvestmentInput) => {
    const result = await InvestmentService.addInvestment(input);
    // Refresh holdings to get updated data from trigger
    await fetchHoldings();
    return result;
  };

  const deleteHolding = async (id: string) => {
    await InvestmentService.deleteHolding(id);
    setHoldings(prev => prev.filter(h => h.id !== id));
  };

  return {
    holdings,
    loading,
    error,
    refresh: fetchHoldings,
    addInvestment,
    deleteHolding,
  };
}

/**
 * Hook for managing transactions for a specific holding
 */
export function useHoldingTransactions(holdingId: string) {
  const [transactions, setTransactions] = useState<InvestmentTransaction[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchTransactions = useCallback(async () => {
    if (!holdingId) return;
    try {
      setLoading(true);
      const data = await InvestmentService.getTransactions(holdingId);
      setTransactions(data);
    } catch (error) {
      console.error('Failed to fetch transactions:', error);
    } finally {
      setLoading(false);
    }
  }, [holdingId]);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  const deleteTransaction = async (id: string) => {
    await InvestmentService.deleteTransaction(id);
    setTransactions(prev => prev.filter(t => t.id !== id));
  };

  return {
    transactions,
    loading,
    refresh: fetchTransactions,
    deleteTransaction,
  };
}
