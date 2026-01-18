'use client';

import { useState, useEffect } from 'react';
import { TransactionsTable } from '@/components/transactions/TransactionsTable';
import { BulkActionBar } from '@/components/transactions/BulkActionBar';
import { useTransactions } from '@/hooks/useTransactions';
import { useTransactionSelection } from '@/hooks/useTransactionSelection';
import { Category } from '@/types/category';
import { categoryService } from '@/services/categoryService';

export default function TransactionsPage() {
  const { 
    transactions, 
    loading: isLoadingTransactions, 
    refresh: refreshTransactions 
  } = useTransactions();
  
  const {
    selectedIds,
    toggleSelection,
    selectAll,
    clearSelection,
  } = useTransactionSelection();

  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    // Fetch categories for the picker
    const fetchCategories = async () => {
      try {
        const data = await categoryService.getCategories();
        if (data) setCategories(data);
      } catch (error) {
        console.error('Failed to fetch categories', error);
      }
    };
    fetchCategories();
  }, []);

  return (
    <div className="p-6 space-y-6 pb-24">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Transactions</h1>
      </div>

      <TransactionsTable 
        transactions={transactions}
        selectedIds={selectedIds}
        onToggleSelection={toggleSelection}
        onSelectAll={selectAll}
        onTransactionClick={(id) => console.log('Clicked', id)}
      />

      <BulkActionBar 
        selectedIds={selectedIds}
        onClearSelection={clearSelection}
        categories={categories}
        onRefresh={refreshTransactions}
      />
    </div>
  );
}
