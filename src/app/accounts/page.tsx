'use client';

import { AccountsOverviewWidget } from '@/components/widgets/AccountsOverviewWidget';
import { mockAccounts } from '@/lib/mockData';

export default function AccountsPage() {
  return (
    <div className="p-6 space-y-6">
       <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Accounts</h1>
      </div>
      <AccountsOverviewWidget 
        accounts={mockAccounts} 
        onSync={(id) => console.log('Sync', id)}
      />
    </div>
  );
}
