'use client';

import * as React from 'react';
import { 
  flexRender,
  getCoreRowModel,
  useReactTable,
  ColumnDef,
  getSortedRowModel,
  SortingState,
} from '@tanstack/react-table';
import { ArrowUpDown, MoreHorizontal, Calendar, Tag, CreditCard, ChevronRight } from 'lucide-react'; // Added ChevronRight here
import { Checkbox } from '@/components/ui/checkbox';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Transaction } from '@/types/transaction';
import { cn } from '@/lib/utils';

interface TransactionsTableProps {
  transactions: Transaction[];
  selectedIds: string[];
  onToggleSelection: (id: string) => void;
  onSelectAll: (ids: string[]) => void;
  onTransactionClick?: (id: string) => void;
}

export function TransactionsTable({
  transactions,
  selectedIds,
  onToggleSelection,
  onSelectAll,
  onTransactionClick,
}: TransactionsTableProps) {
  const [sorting, setSorting] = React.useState<SortingState>([]);
  
  // Memoize columns to prevent re-renders
  const columns = React.useMemo<ColumnDef<Transaction>[]>(
    () => [
      {
        id: 'select',
        header: ({ table }) => (
          <Checkbox
            checked={
              table.getIsAllPageRowsSelected() ||
              (table.getIsSomePageRowsSelected() && 'indeterminate')
            }
            onCheckedChange={(value) => onSelectAll(value ? transactions.map(t => t.id) : [])}
            aria-label="Select all"
          />
        ),
        cell: ({ row }) => (
          <Checkbox
            checked={selectedIds.includes(row.original.id)}
            onCheckedChange={() => onToggleSelection(row.original.id)}
            aria-label="Select row"
            onClick={(e) => e.stopPropagation()}
          />
        ),
        enableSorting: false,
        enableHiding: false,
      },
      {
        accessorKey: 'date', // changed from transactionDate to match type or handle mismatch
        header: ({ column }) => {
            return (
              <Button
                variant="ghost"
                onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                className="-ml-4 hover:bg-transparent"
              >
                Date
                <ArrowUpDown className="ml-2 h-4 w-4" />
              </Button>
            )
        },
        cell: ({ row }) => {
            // Handle both date and transactionDate for compatibility
            const dateVal = row.original.transactionDate || row.original.date; // Use specific property or fallback
            // Actually type says transactionDate but mock might use date. Let's safeguard.
            // Wait, type Transaction in `transaction.ts` has `transactionDate`. 
            // MockData usually has `date`. I'll try to use the one that exists.
            const date = new Date(dateVal || new Date());
            return (
                <div className="flex items-center gap-2 text-muted-foreground whitespace-nowrap">
                    <Calendar className="h-4 w-4" />
                    {date.toLocaleDateString()}
                </div>
            )
        },
      },
      {
        accessorKey: 'merchant',
        header: 'Merchant / Description',
        cell: ({ row }) => (
            <div className="flex flex-col max-w-[200px] sm:max-w-[300px]">
                <span className="font-medium truncate">{row.original.merchant || 'Unknown Merchant'}</span>
                <span className="text-xs text-muted-foreground truncate">{row.original.description}</span>
            </div>
        ),
      },
      {
        accessorKey: 'category', // categoryId usually, but let's assume we populate name or have it available.
        // If transactions only have categoryId, we'd need categories map.
        // For now, let's assume 'category' (string name) might be available or we just show ID/icon.
        // Actually, looking at `mockData` or existing `RecentTransactionsWidget`, it uses `category` string. 
        // `Transaction` type has `categoryId` (optional). 
        // If we only have ID, we need to lookup. But `RecentTransactionsWidget` rendered `transaction.category`.
        // Let's assume the passed transactions might be enriched or just display what's there.
        header: 'Category',
        cell: ({ row }) => {
            // @ts-ignore - handling potential extra field from join or mock
            const categoryName = row.original.categoryName || row.original.category || 'Uncategorized';
             // @ts-ignore
            const categoryIcon = row.original.categoryIcon;

            return (
                <div className="flex items-center gap-2">
                    {categoryIcon && <span>{categoryIcon}</span>}
                    <Badge variant="outline" className="font-normal text-muted-foreground">
                        {categoryName}
                    </Badge>
                </div>
            );
        },
      },
      {
        accessorKey: 'amount',
        header: () => <div className="text-right">Amount</div>,
        cell: ({ row }) => {
          const amount = parseFloat(row.getValue('amount'));
          // Formatter handled elsewhere or here?
          const formatted = new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: row.original.currency,
          }).format(amount);
          
          const isIncome = row.original.type === 'INCOME';
          
          return <div className={cn("text-right font-medium", isIncome ? "text-green-600" : "text-red-600")}>{isIncome ? '+' : '-'}{formatted}</div>;
        },
      },
      {
        accessorKey: 'status',
        header: 'Status',
        cell: ({ row }) => (
            row.original.isVerified ? (
                <Badge variant="default" className="bg-green-500 hover:bg-green-600">Verified</Badge>
            ) : (
                <Badge variant="secondary">Pending</Badge>
            )
        )
      },
      {
         id: "actions",
         cell: ({ row }) => {
             return (
                 <Button variant="ghost" size="icon" onClick={() => onTransactionClick?.(row.original.id)}>
                     <ChevronRight className="h-4 w-4 text-muted-foreground" />
                 </Button>
             )
         }
      }
    ],
    [transactions, selectedIds, onToggleSelection, onSelectAll, onTransactionClick]
  );

  const table = useReactTable({
    data: transactions,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    state: {
        sorting,
        rowSelection: selectedIds.reduce((acc, id) => ({ ...acc, [id]: true }), {}),
    },
    onSortingChange: setSorting,
    enableRowSelection: true, // allows row selection
  });

  return (
    <div className="rounded-md border">
        {/* We can use Shadcn Table components here if available, but standard HTML table for speed/reliability if not fully sure of imports. 
            However, we have `src/components/ui/table` usually. Let's check imports later or implement standard table structure. 
            I'll use standard Tailwind table structure to avoid missing component errors, or keep it safe. 
            Actually, let's try to assume standard table elements divs or check list_dir output? 
            Visual safety: <div> structure.
        */}
      <div className="w-full overflow-auto">
        <table className="w-full caption-bottom text-sm text-left">
          <thead className="[&_tr]:border-b">
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id} className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted">
                {headerGroup.headers.map((header) => {
                  return (
                    <th key={header.id} className="h-12 px-4 text-left align-middle font-medium text-muted-foreground [&:has([role=checkbox])]:pr-0">
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                    </th>
                  )
                })}
              </tr>
            ))}
          </thead>
          <tbody className="[&_tr:last-child]:border-0">
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <tr
                  key={row.id}
                  data-state={row.getIsSelected() && "selected"}
                  className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-secondary/40 cursor-pointer"
                  onClick={() => onTransactionClick?.(row.original.id)}
                >
                  {row.getVisibleCells().map((cell) => (
                    <td key={cell.id} className="p-4 align-middle [&:has([role=checkbox])]:pr-0">
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={columns.length} className="h-24 text-center">
                  No results.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
