import React from 'react';
import { Button } from '@/components/ui/button';
import { format } from 'date-fns';

interface SearchResultsTableProps {
  transactions: any[];
  loading: boolean;
  page: number;
  totalPages: number;
  onNextPage: () => void;
  onPrevPage: () => void;
}

export function SearchResultsTable({ 
  transactions, 
  loading, 
  page, 
  totalPages,
  onNextPage, 
  onPrevPage 
}: SearchResultsTableProps) {
  
  if (loading) {
    return <div className="p-8 text-center text-gray-500">Loading transactions...</div>;
  }

  if (transactions.length === 0) {
    return <div className="p-8 text-center text-gray-500">No transactions found.</div>;
  }

  return (
    <div className="rounded-md border bg-white overflow-hidden shadow">
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="text-xs text-gray-700 uppercase bg-gray-50">
            <tr>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Merchant</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Amount</th>
              <th className="px-4 py-3">Account</th>
              <th className="px-4 py-3 text-center">Auto</th>
            </tr>
          </thead>
          <tbody>
            {transactions.map((tx) => (
              <tr key={tx.id} className="border-b hover:bg-gray-50">
                <td className="px-4 py-3 font-medium">
                  {format(new Date(tx.date), 'MMM d, yyyy')}
                </td>
                <td className="px-4 py-3">
                  <div className="font-semibold text-gray-900">{tx.merchant_name || 'Unknown'}</div>
                  <div className="text-xs text-gray-500 truncate max-w-[200px]">{tx.description}</div>
                </td>
                <td className="px-4 py-3">
                  {tx.categories ? (
                    <span 
                        className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium"
                        style={{ backgroundColor: `${tx.categories.color}20`, color: tx.categories.color }}
                    >
                      {tx.categories.name}
                    </span>
                  ) : (
                    <span className="text-gray-400 italic">Uncategorized</span>
                  )}
                </td>
                <td className={`px-4 py-3 font-bold ${tx.type === 'INCOME' ? 'text-green-600' : 'text-red-600'}`}>
                  {tx.type === 'INCOME' ? '+' : '-'}${Math.abs(tx.amount).toFixed(2)}
                </td>
                <td className="px-4 py-3 text-gray-600">
                  {tx.accounts?.name}
                </td>
                <td className="px-4 py-3 text-center">
                  {tx.is_ai_categorized && (
                    <span title="Auto-categorized by AI" className="text-lg cursor-help">✨</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      
      {/* Pagination Footer */}
      <div className="flex items-center justify-between px-4 py-3 border-t bg-gray-50">
        <span className="text-sm text-gray-700">
          Page <span className="font-semibold">{page + 1}</span> of <span className="font-semibold">{totalPages || 1}</span>
        </span>
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={onPrevPage} 
            disabled={page === 0}
          >
            Previous
          </Button>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={onNextPage} 
            disabled={page >= totalPages - 1}
          >
            Next
          </Button>
        </div>
      </div>
    </div>
  );
}
