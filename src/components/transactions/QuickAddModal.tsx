'use client';

import * as React from 'react';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { TransactionForm } from './TransactionForm';
import { Account } from '@/types/account';

interface Category {
  id: string;
  name: string;
  icon?: string;
}

interface QuickAddModalProps {
  accounts: Account[];
  categories: Category[];
  trigger?: React.ReactNode;
}

export function QuickAddModal({ accounts, categories, trigger }: QuickAddModalProps) {
  const [open, setOpen] = React.useState(false);

  const handleSuccess = () => {
    setOpen(false);
  };

  return (
    <>
      {trigger ? (
        <div onClick={() => setOpen(true)}>
          {trigger}
        </div>
      ) : (
        <Button
          onClick={() => setOpen(true)}
          size="sm"
          className="gap-2"
        >
          <Plus className="h-4 w-4" />
          <span className="hidden sm:inline">Quick Add</span>
        </Button>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogHeader>
          <DialogTitle>Add Transaction</DialogTitle>
          <DialogDescription>
            Record a new transaction manually or import from file.
          </DialogDescription>
        </DialogHeader>

        <div className="max-h-[70vh] overflow-y-auto px-1">
          <div className="flex justify-end mb-4 px-4">
             <Button variant="outline" asChild size="sm">
               <a href="/import">Import from CSV / Scan</a>
             </Button>
          </div>
          <TransactionForm
            accounts={accounts}
            categories={categories}
            onSuccess={handleSuccess}
            onCancel={() => setOpen(false)}
          />
        </div>
      </Dialog>
    </>
  );
}
